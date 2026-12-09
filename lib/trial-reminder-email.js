import { createHash } from "node:crypto";
export async function sendTrialReminder({subscription,user,stripe,env=process.env,send=fetch,now=Date.now()}) {
  if(env.STRIPE_TRIAL_REMINDER_ENABLED!=="true") return "disabled";
  const s=subscription;
  if(!user?.emailVerified||user.disabled||!/^\S+@[^\s@]+\.[^\s@]+$/.test(user.email||"")||
     s.status!=="trialing"||s.cancel_at_period_end||s.cancel_at||
     !(s.default_payment_method||s.default_source)) return "ineligible";
  const remaining=s.trial_end*1000-now;
  if(!Number.isFinite(remaining)||remaining>73*3600000||remaining<0) return "outside_window";
  if(!env.RESEND_API_KEY||!/^[^\s@<>]+@kenjismarttools\.com$/i.test(env.RESEND_FROM_EMAIL||"")) throw Error("Reminder sender not configured");
  const invoice=await stripe.invoices.createPreview({subscription:s.id});
  if(invoice.livemode!==s.livemode||invoice.currency!=="usd"||!Number.isSafeInteger(invoice.amount_due)||invoice.amount_due<=0) throw Error("Cannot confirm upcoming amount");
  const amount="US$"+(invoice.amount_due/100).toFixed(2);
  const end=new Date(s.trial_end*1000).toISOString();
  const key=createHash("sha256").update("trial-reminder-v1:"+s.id).digest("hex");
  const response=await send("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":key},body:JSON.stringify({from:"KENJI Smart Tools <"+env.RESEND_FROM_EMAIL+">",to:[user.email],subject:"Reminder: Your KENJI free trial is ending",text:"Your free trial ends at "+end+" (UTC). Your estimated upcoming payment is "+amount+". Your subscription renews automatically unless cancelled before the trial ends. Manage your subscription: https://kenjismarttools.com/workspace/account.html"}),signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw Error("Reminder delivery failed");
  return "sent";
}
