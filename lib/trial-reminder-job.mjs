import {reminderEligible, reminderDetails} from "./trial-reminder.mjs";
import {sendTrialReminder} from "./trial-reminder-email.mjs";
export async function runTrialReminders({stripe,db,env=process.env,now=Date.now()}) {
 if(env.VERCEL_ENV!=="preview"||env.STRIPE_TRIAL_REMINDER_ENABLED!=="true") return {enabled:false,sent:0};
 if(!env.STRIPE_TRIAL_REMINDER_TEST_EMAIL) return {enabled:true,sent:0,error:"missing_test_recipient"};
 if(!env.RESEND_API_KEY||!env.RESEND_FROM_EMAIL) return {enabled:true,sent:0,error:"missing_email_configuration"};
 if(typeof env.VERCEL_URL!=="string"||!/^kenji-smart-tools-[a-z0-9-]+\.vercel\.app$/.test(env.VERCEL_URL)) return {enabled:true,sent:0,error:"invalid_preview_host"};
 let sent=0,failed=0;
 const clockId=env.STRIPE_TRIAL_REMINDER_TEST_CLOCK;
 if(clockId){
  if(!/^clock_[A-Za-z0-9]+$/.test(clockId))return {enabled:true,sent:0,error:"invalid_test_clock"};
  const clock=await stripe.testHelpers.testClocks.retrieve(clockId);
  if(clock.livemode!==false||clock.status!=="ready"||!Number.isSafeInteger(clock.frozen_time))return {enabled:true,sent:0,error:"test_clock_not_ready"};
  now=clock.frozen_time*1000;
 }
 const customers=await stripe.customers.list({email:env.STRIPE_TRIAL_REMINDER_TEST_EMAIL,limit:20,...(clockId?{test_clock:clockId}:{})});
 for(const customer of customers.data){
  if(customer.livemode!==false||customer.email?.toLowerCase()!==env.STRIPE_TRIAL_REMINDER_TEST_EMAIL.toLowerCase())continue;
  if(clockId && customer.test_clock!==clockId)continue;
  if(!clockId && customer.test_clock)continue;
  const subscriptions=await stripe.subscriptions.list({customer:customer.id,status:"trialing",limit:20});
  for(const sub of subscriptions.data){
   if(!reminderEligible(sub,now)||sub.livemode!==false)continue;
   if(clockId && sub.test_clock!==clockId)continue;
   if(!(sub.default_payment_method||sub.default_source||customer.invoice_settings?.default_payment_method||customer.default_source))continue;
   const ref=db.collection("trialReminderSends").doc(sub.id);
   try{
    const invoice=await stripe.invoices.createPreview({customer:customer.id,subscription:sub.id});
    if(invoice.livemode!==false||!reminderDetails(sub,invoice,now))continue;
    const claimed=await db.runTransaction(async tx=>{
     const snap=await tx.get(ref);
     if(snap.exists)return false;
     tx.create(ref,{status:"claimed",createdAtMs:now});
     return true;
    });
    if(!claimed)continue;
    try{
     const result=await sendTrialReminder({subscription:sub,invoice,email:customer.email,env,now});
     await ref.set({status:result.status,messageId:result.messageId??null,finishedAtMs:Date.now()},{merge:true});
     if(result.status==="sent")sent++;
    }catch{
     await ref.set({status:"needs_review"},{merge:true});
     failed++;
    }
   }catch{failed++;}
  }
 }
 return {enabled:true,sent,failed};
}
