import { createHash, randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";

const DAY=86400000, RETRY=20*3600000, LEASE=120000;
const hash=s=>createHash("sha256").update(s).digest("hex");
const domain="kenjismarttools.com";

export async function sendSignupCreditEmail({db,user,uid,grantLedgerRef,now=Date.now(),send=fetch,env=process.env}){
  if(env.VERCEL_ENV!=="production")return {status:"disabled"};
  if(!user||user.uid!==uid||user.disabled||user.emailVerified!==true||
      typeof user.email!=="string"||!/^\S+@[^\s@]+\.[^\s@]+$/.test(user.email))return {status:"ineligible"};
  if(!env.RESEND_API_KEY||!/^[^\s@<>]+@kenjismarttools\.com$/i.test(env.RESEND_FROM_EMAIL||""))return {status:"not_configured"};
  const id=hash("signup-credit-receipt-v1:"+uid),ref=db.collection("signupCreditEmails").doc(id);
  const quota=db.collection("signupCreditEmailDaily").doc(new Date(now).toISOString().slice(0,10)),lease=randomUUID();
  let payload=null,reason="pending";
  await db.runTransaction(async tx=>{
    payload=null;reason="pending";
    const [grant,prior,q]=await Promise.all([tx.get(grantLedgerRef),tx.get(ref),tx.get(quota)]);
    const g=grant.data()||{},p=prior.data()||{},total=q.data()?.attempts??0;
    if(!grant.exists||g.type!=="signup_trial_grant"||g.source!=="verified_account_trial"||
       !Number.isSafeInteger(g.credits)||g.credits<1||g.credits>100||
       !Number.isFinite(g.notificationCreatedAtMs)||now<g.notificationCreatedAtMs||now-g.notificationCreatedAtMs>7*DAY){reason="ineligible";return;}
    if(p.status==="sent"){reason="sent";return;}
    const subject="Your "+g.credits+" free AI Credits are ready | KENJI Smart Tools";
    const body={from:"KENJI Smart Tools <"+env.RESEND_FROM_EMAIL+">",to:[user.email.toLowerCase()],
      reply_to:"support@"+domain,subject,
      text:"Your account has received a one-time grant of "+g.credits+" free AI Credits. No payment or subscription is required.\n\nView your account: https://kenjismarttools.com/workspace/account.html\n\nKENJI Smart Tools Team\nThis is an account credit confirmation, not a marketing subscription.",
      html:'<div style="background:#102830;color:#fff;padding:24px;font-family:Arial,sans-serif"><p style="color:#d9ba84">KENJI SMART TOOLS</p><h1>Your '+g.credits+' free AI Credits are ready</h1><p>A one-time grant has been added to your account. No payment or subscription is required.</p><p><a style="color:#b6ebca" href="https://kenjismarttools.com/workspace/account.html">View my account</a></p><p>KENJI Smart Tools Team</p><small>This is an account credit confirmation, not a marketing subscription.</small></div>'};
    const digest=hash(JSON.stringify(body));
    if(prior.exists&&(p.payloadHash!==digest||!Number.isFinite(p.firstAttemptAt)||now-p.firstAttemptAt>=RETRY||Number(p.attempts||0)>=3)){reason="review";return;}
    if(p.status==="sending"&&Number(p.leaseUntil||0)>now)return;
    if(!Number.isSafeInteger(total)||total<0||total>=30){reason="daily_limit";return;}
    tx.set(ref,{status:"sending",payloadHash:digest,firstAttemptAt:p.firstAttemptAt??now,attempts:(p.attempts||0)+1,lease,leaseUntil:now+LEASE,updatedAt:FieldValue.serverTimestamp()},{merge:true});
    tx.set(quota,{attempts:total+1,expiresAt:new Date(now+3*DAY)},{merge:true});payload=body;
  });
  if(!payload)return {status:reason};
  let messageId=null;
  try{
    const response=await send("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"kenji-trial-"+id},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error("provider rejected");
    const result=await response.json();if(typeof result.id==="string"&&result.id)messageId=result.id;
  }catch{}
  await db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(snap.data()?.lease!==lease)return;
    tx.set(ref,{status:messageId?"sent":"pending",...(messageId?{messageId,sentAt:FieldValue.serverTimestamp()}:{}),lease:null,leaseUntil:0,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  });
  return {status:messageId?"sent":"pending"};
}
