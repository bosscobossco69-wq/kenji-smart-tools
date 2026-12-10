import test from "node:test";
import assert from "node:assert/strict";
import {sendTrialReminder} from "../lib/trial-reminder-email.js";
const now=Date.UTC(2026,11,7);
const env={STRIPE_TRIAL_REMINDER_ENABLED:"true",RESEND_API_KEY:"test-only",RESEND_FROM_EMAIL:"support@kenjismarttools.com"};
const subscription={id:"sub_test",status:"trialing",default_payment_method:"pm_test",trial_end:now/1000+48*3600,livemode:false};
const user={emailVerified:true,email:"test@example.com"};
function fixture(overrides={}){let calls=[];return {calls,args:{subscription,user,env,now,stripe:{invoices:{createPreview:async()=>({livemode:false,currency:"usd",amount_due:1200})}},send:async(url,options)=>{calls.push(JSON.parse(options.body));return {ok:true}},...overrides}}}
test("valid trial reminder uses upcoming amount",async()=>{const f=fixture();assert.equal(await sendTrialReminder(f.args),"sent");assert.equal(f.calls.length,1);assert.match(f.calls[0].text,/US\$12\.00/)});
for(const [name,overrides,status] of [
["disabled",{env:{}},"disabled"],
["missing payment method",{subscription:{...subscription,default_payment_method:null}},"ineligible"],
["cancelled",{subscription:{...subscription,cancel_at_period_end:true}},"ineligible"],
["unverified",{user:{...user,emailVerified:false}},"ineligible"],
["too early",{subscription:{...subscription,trial_end:now/1000+72*3600}},"outside_window"]
])test(name,async()=>{const f=fixture(overrides);assert.equal(await sendTrialReminder(f.args),status);assert.equal(f.calls.length,0)});
test("provider failure rejects for retry",async()=>{const f=fixture({send:async()=>({ok:false})});await assert.rejects(sendTrialReminder(f.args),/delivery failed/)});
