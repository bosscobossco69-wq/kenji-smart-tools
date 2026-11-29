import {createHmac} from "node:crypto";
import {isIP} from "node:net";
const EMAIL=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const DOMAIN=/^[^\s@<>]+@kenjismarttools\.com$/i;
const CONTINUE="https://kenjismarttools.com/workspace/login.html";
const kinds={password_reset:{mode:"resetPassword",subject:"Reset your password securely | KENJI Smart Tools",title:"Reset your password securely",button:"Reset my password",description:"We received a request to reset your KENJI Smart Tools password. Use the secure button below to choose a new password."},email_verification:{mode:"verifyEmail",subject:"Verify your email | KENJI Smart Tools",title:"Verify your email address",button:"Verify my email",description:"Welcome to KENJI Smart Tools. Confirm your email address to activate your account."}};
const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export function securityMailEnabled(env=process.env){return env.VERCEL_ENV==="production"&&env.BRANDED_AUTH_EMAILS_ENABLED==="true"&&Boolean(env.RESEND_API_KEY)&&DOMAIN.test(env.RESEND_FROM_EMAIL||"")&&Boolean(env.CRON_SECRET&&env.CRON_SECRET.length>=16);}
export function buildSecurityMail(kind,link,env=process.env){
 const k=kinds[kind];if(!k||!Object.hasOwn(kinds,kind))throw Error("Invalid kind");
 const u=new URL(link);
 if(u.protocol!=="https:"||u.username||u.password||u.port||!["kenji-ai-workspace.firebaseapp.com","kenjismarttools.com"].includes(u.hostname)||u.pathname!=="/__/auth/action"||u.searchParams.get("mode")!==k.mode||!u.searchParams.get("oobCode")||u.searchParams.get("continueUrl")!==CONTINUE)throw Error("Invalid Firebase action link");
 const html=`<!doctype html><html lang="en"><body style="margin:0;background:#eef1ef;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#102830;color:#f4efe8;border-radius:18px"><tr><td align="center" style="padding:32px 24px"><p style="font-size:15px;color:#d9ba84;letter-spacing:2px;font-weight:bold">KENJI SMART TOOLS</p><p style="font-size:54px;margin:18px 0;color:#d9ba84">🔐</p><h1 style="font-size:28px;line-height:1.25;color:#fff;margin:16px 0">${k.title}</h1><p style="color:#9bdab8;font-size:15px">Secure account verification</p><p style="font-size:16px;line-height:1.65;color:#e1e9e7">${k.description}</p><p style="margin:30px 0"><a href="${escape(u.href)}" style="display:inline-block;padding:16px 26px;background:#17634e;color:#fff;border:2px solid #d9ba84;border-radius:12px;text-decoration:none;font-size:18px;font-weight:bold">${k.button} →</a></p><p style="font-size:13px;line-height:1.6;color:#c0cfcc">If you did not request this, you can ignore this email. Never share this link or your password.</p><hr style="border:0;border-top:1px solid #486367"><p style="font-size:13px;color:#c0cfcc">KENJI Smart Tools · support@kenjismarttools.com</p></td></tr></table></td></tr></table></body></html>`;
 return {from:"KENJI Smart Tools <"+env.RESEND_FROM_EMAIL+">",reply_to:"support@kenjismarttools.com",subject:k.subject,html,text:k.description+"\n\n"+k.button+": "+u.href+"\n\nIf you did not request this, ignore this email. Never share this link.\nKENJI Smart Tools"};
}
export async function handleSecurityEmail({req,auth,db,kind,env=process.env,send=fetch,now=Date.now()}){
 const result=(status,body)=>({status,body});
 if(!Object.hasOwn(kinds,kind))return result(400,{error:"Invalid request."});
 if(req.headers.host!=="kenjismarttools.com"||req.headers.origin!=="https://kenjismarttools.com"||req.headers["content-type"]?.split(";")[0]!=="application/json")return result(403,{error:"Invalid request origin."});
 if(!securityMailEnabled(env))return result(200,{status:"firebase_fallback"});
 const b=req.body;
 if(!b||typeof b!=="object"||Array.isArray(b)||JSON.stringify(b).length>600)return result(400,{error:"Invalid request."});
 let email;
 if(kind==="email_verification"){
   if(Object.keys(b).length!==0)return result(400,{error:"Invalid request."});
   const h=req.headers.authorization;
   if(typeof h!=="string"||!h.startsWith("Bearer ")||h.length>8200)return result(401,{error:"Sign in first."});
   try{const t=await auth.verifyIdToken(h.slice(7),true),u=await auth.getUser(t.uid);if(u.disabled||!u.email||u.email.toLowerCase()!==String(t.email||"").toLowerCase())return result(403,{error:"Account unavailable."});if(u.emailVerified)return result(200,{status:"accepted"});email=u.email;}catch{return result(401,{error:"Sign in first."});}
 }else{
   if(Object.keys(b).length!==1||typeof b.email!=="string"||b.email.length>254||!EMAIL.test(b.email.trim()))return result(400,{error:"Enter a valid email."});
   email=b.email.trim();
 }
 email=email.toLowerCase();
 if(email.length>254||!EMAIL.test(email))return result(400,{error:"Invalid email."});
 const ip=String(req.headers["x-vercel-forwarded-for"]||"").trim();if(!isIP(ip))return result(503,{error:"Email service unavailable."});
 const day=new Date(now).toISOString().slice(0,10),key=s=>createHmac("sha256",env.CRON_SECRET).update("auth-email:"+day+":"+s).digest("hex");
 const limits=db.collection("authEmailLimits");
 const refs=[limits.doc(day+"_"+key("ip:"+ip)),limits.doc(day+"_"+key(kind+":"+email)),limits.doc(day+"_global")];let allowed=false;
 try{await db.runTransaction(async tx=>{allowed=false;const docs=await Promise.all(refs.map(r=>tx.get(r))),counts=docs.map(d=>d.data()?.count??0),last=docs[1].data()?.lastAt??0;if(counts.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=[10,3,30][i])||now-last<60000)return;refs.forEach((r,i)=>tx.set(r,{count:counts[i]+1,lastAt:now,expiresAt:new Date(now+3*86400000)}));allowed=true;});}catch{return result(503,{error:"Email service unavailable."});}
 // A reset request always returns the same response for known and unknown addresses.
 if(!allowed)return result(200,{status:"accepted"});
 let link;
 try{
   if(kind==="password_reset"){
     const person=await auth.getUserByEmail(email);if(person.disabled)return result(200,{status:"accepted"});
     link=await auth.generatePasswordResetLink(person.email,{url:CONTINUE,handleCodeInApp:false});email=person.email;
   }else link=await auth.generateEmailVerificationLink(email,{url:CONTINUE,handleCodeInApp:false});
   const payload=buildSecurityMail(kind,link,env);
   const response=await send("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({...payload,to:[email]}),signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw Error("delivery unavailable");
 }catch{
   // Never log or persist email links, credentials or provider response bodies.
   // Reset responses must not reveal whether an account exists.
   if(kind==="email_verification")return result(503,{error:"Email service unavailable."});
 }
 return result(200,{status:"accepted"});
}
