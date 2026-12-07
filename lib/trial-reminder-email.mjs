import { reminderDetails } from "./trial-reminder.mjs";
export async function sendTrialReminder({subscription, invoice, email, now = Date.now(), env = process.env, fetcher = fetch}) {
  if (env.VERCEL_ENV !== "preview" || env.STRIPE_TRIAL_REMINDER_ENABLED !== "true") return {status:"disabled"};
  const details = reminderDetails(subscription, invoice, now);
  if (!details || subscription.livemode !== false || invoice.livemode !== false) return {status:"skipped"};
  const recipient = env.STRIPE_TRIAL_REMINDER_TEST_EMAIL;
  if (!recipient || typeof email !== "string" || email.toLowerCase() !== recipient.toLowerCase() ||
      !env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return {status:"skipped"};
  const host = env.VERCEL_URL;
  if (typeof host !== "string" || !/^kenji-smart-tools-[a-z0-9-]+\.vercel\.app$/.test(host)) return {status:"skipped"};
  const accountUrl = "https://"+host+"/workspace/account.html";
  const amount = new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(details.amountDue/100);
  const date = new Date(details.trialEndMs).toISOString().replace("T"," ").slice(0,16)+" UTC";
  const response = await fetcher("https://api.resend.com/emails",{
    method:"POST", headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json",
      "Idempotency-Key":details.reminderId},
    body:JSON.stringify({from:env.RESEND_FROM_EMAIL,to:[recipient],subject:"KENJI — Your membership trial is ending",
      text:"Your KENJI membership trial is scheduled to end on "+date+". Your estimated first charge is "+amount+
      ". The final amount may change if your subscription or billing details change. Manage or cancel your subscription before the trial ends in your account: "+accountUrl}),
    signal:AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error("Trial reminder delivery failed");
  const result = await response.json();
  if (typeof result.id !== "string" || !result.id) throw new Error("Missing reminder delivery ID");
  return {status:"sent",messageId:result.id};
}
