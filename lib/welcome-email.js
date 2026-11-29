import { createHash, randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
export const WELCOME_CUTOFF=Date.parse("2026-11-29T08:54:17.000Z");
const DAY=86400000, RETRY_WINDOW=20*3600000, LEASE=120000;
const domain="kenjismarttools.com", replyTo="support@"+domain;
const hash=s=>createHash("sha256").update(s).digest("hex");
const subject="Welcome to the AI World 🌏 | KENJI Smart Tools";
const text="Welcome to the AI World!\n\nYour KENJI Smart Tools account is verified and ready to use.\nExplore your AI workspace, browser tools and account settings. AI Customer Reply requires available Credits.\n\nOpen your workspace: https://kenjismarttools.com/workspace/account.html\n\nNeed help? Contact "+replyTo+".\nKENJI Smart Tools Team\nThis is a one-time account confirmation, not a marketing subscription.";
const html=`<!doctype html><html lang="en"><body style="margin:0;background:#eef1ef;font-family:Arial,sans-serif;color:#18323a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef1ef"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden"><tr><td align="center" bgcolor="#102830" style="padding:36px 20px;color:#fff;background:#102830"><p style="margin:0 0 18px;color:#d9ba84;font-size:12px;letter-spacing:2px;font-weight:bold">KENJI SMART TOOLS</p><div style="font-size:44px;line-height:1.3">🌏</div><h1 style="font-size:27px;line-height:1.2;margin:12px 0">Welcome to the AI World</h1><p style="color:#b6ebca;margin:10px 0 0">✓ Account successfully verified</p></td></tr><tr><td style="padding:30px 26px;font-size:16px;line-height:1.65"><h2 style="font-size:21px;margin:0 0 14px">Congratulations! Welcome aboard.</h2><p>Your KENJI Smart Tools account is verified and ready to use.</p><p>Discover your AI workspace, browser tools and account settings. AI Customer Reply requires available Credits.</p><p style="margin:28px 0;text-align:center"><a href="https://kenjismarttools.com/workspace/account.html" style="display:inline-block;background:#245c49;color:#fff;padding:14px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Explore my AI workspace →</a></p><p>Best regards,<br><strong>KENJI Smart Tools Team</strong></p><hr style="border:0;border-top:1px solid #dce3df"><p style="font-size:13px;color:#52666b">Need help? <a href="mailto:support@kenjismarttools.com" style="color:#245c49">support@kenjismarttools.com</a><br>KENJI Web &amp; Digital · <a href="https://kenjismarttools.com/privacy.html" style="color:#245c49">Privacy Policy</a><br>This is a one-time account confirmation, not a marketing subscription.</p></td></tr></table></td></tr></table></body></html>`;
export async function sendWelcomeEmail({db,user,now=Date.now(),send=fetch,env=process.env}){
 if(env.VERCEL_ENV!=="production")return {status:"disabled"};
 const born=Date.parse(user.metadata?.creationTime||"");
 if(user.disabled||!user.emailVerified||typeof user.email!=="string"||!/^\S+@[^\s@]+\.[^\s@]+$/.test(user.email)||!Number.isFinite(born)||born<WELCOME_CUTOFF||now<born||now-born>7*DAY)return {status:"ineligible"};
 if(!env.RESEND_API_KEY||!new RegExp("^[^\\s@<>]+@"+domain.replace(".","\\.")+"$","i").test(env.RESEND_FROM_EMAIL||""))return {status:"not_configured"};
 const email=user.email.toLowerCase(),id=hash("welcome-v1:"+user.uid),ref=db.collection("accountWelcomeEmails").doc(id),quota=db.collection("accountWelcomeDaily").doc(new Date(now).toISOString().slice(0,10)),lease=randomUUID();
 const payload={from:"KENJI Smart Tools <"+env.RESEND_FROM_EMAIL+">",to:[email],reply_to:replyTo,subject,text,html};
 const digest=hash(JSON.stringify(payload));
 let acquired=false,reason="pending";
 await db.runTransaction(async tx=>{
   acquired=false;reason="pending";
   const [prior,q]=await Promise.all([tx.get(ref),tx.get(quota)]),p=prior.data()||{},total=q.data()?.attempts??0;
   if(p.status==="sent"){reason="sent";return;}
   if(prior.exists&&(p.payloadHash!==digest||!Number.isFinite(p.firstAttemptAt)||now-p.firstAttemptAt>=RETRY_WINDOW||Number(p.attempts||0)>=3)){reason="review";return;}
   if(p.status==="sending"&&Number(p.leaseUntil||0)>now)return;
   if(!Number.isSafeInteger(total)||total<0||total>=30){reason="daily_limit";return;}
   tx.set(ref,{status:"sending",payloadHash:digest,firstAttemptAt:p.firstAttemptAt??now,attempts:(p.attempts||0)+1,lease,leaseUntil:now+LEASE,updatedAt:FieldValue.serverTimestamp()},{merge:true});
   tx.set(quota,{attempts:total+1,expiresAt:new Date(now+3*DAY)},{merge:true});
   acquired=true;
 });
 if(!acquired)return {status:reason};
 let messageId=null;
 try{
   const response=await send("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"kenji-welcome-"+id},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw Error("provider rejected");
   const result=await response.json();if(typeof result.id!=="string"||!result.id)throw Error("missing id");
   messageId=result.id;
 }catch{}
 await db.runTransaction(async tx=>{
   const snap=await tx.get(ref);
   if(snap.data()?.lease!==lease)return;
   tx.set(ref,{status:messageId?"sent":"pending",...(messageId?{messageId,sentAt:FieldValue.serverTimestamp()}:{}),lease:null,leaseUntil:0,updatedAt:FieldValue.serverTimestamp()},{merge:true});
 });
 return {status:messageId?"sent":"pending"};
}
