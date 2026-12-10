import test from "node:test";
import assert from "node:assert/strict";
import {reminderEligible,reminderDetails} from "../lib/trial-reminder.mjs";
import {sendTrialReminder} from "../lib/trial-reminder-email.mjs";
const now=1700000000000;
const sub={id:"sub_test",customer:"cus_test",status:"trialing",trial_end:now/1000+36*3600,livemode:false};
const invoice={customer:"cus_test",subscription:"sub_test",currency:"usd",amount_due:1200,livemode:false};
test("only second-day window and uncancelled trial",()=>{
 assert.equal(reminderEligible(sub,now),true);
 for(const hours of [12,24,49,72]) assert.equal(reminderEligible({...sub,trial_end:now/1000+hours*3600},now),false);
 assert.equal(reminderEligible({...sub,cancel_at_period_end:true},now),false);
 assert.equal(reminderEligible({...sub,status:"active"},now),false);
});
test("invoice must match subscription and customer",()=>{
 assert.equal(reminderDetails(sub,invoice,now).amountDue,1200);
 for(const change of [{customer:"other"},{subscription:"other"},{amount_due:0},{currency:"eur"}]) assert.equal(reminderDetails(sub,{...invoice,...change},now),null);
});
test("email restricted to preview and designated recipient",async()=>{
 const env={VERCEL_ENV:"preview",VERCEL_URL:"kenji-smart-tools-test.vercel.app",STRIPE_TRIAL_REMINDER_ENABLED:"true",STRIPE_TRIAL_REMINDER_TEST_EMAIL:"test@example.com",RESEND_API_KEY:"fake",RESEND_FROM_EMAIL:"sender@example.com"};
 let calls=0;
 const fetcher=async(url,options)=>{calls++;assert.equal(options.headers["Idempotency-Key"],"trial-reminder-sub_test");assert.match(JSON.parse(options.body).text,/\$12\.00/);assert.ok(JSON.parse(options.body).text.includes("https://kenji-smart-tools-test.vercel.app/workspace/account.html"));return {ok:true,json:async()=>({id:"fake_message"})}};
 const args={subscription:sub,invoice,email:"test@example.com",now,env,fetcher};
 assert.equal((await sendTrialReminder({...args,env:{...env,VERCEL_ENV:"production"}})).status,"disabled");
 assert.equal((await sendTrialReminder({...args,email:"other@example.com"})).status,"skipped");
 assert.equal((await sendTrialReminder({...args,invoice:{...invoice,livemode:true}})).status,"skipped");
 assert.equal((await sendTrialReminder({...args,env:{...env,VERCEL_URL:"kenjismarttools.com"}})).status,"skipped");
 assert.equal(calls,0);
 assert.equal((await sendTrialReminder(args)).status,"sent");
 assert.equal(calls,1);
});

test("test clock must be ready and scoped before customer lookup",async()=>{
 const {runTrialReminders}=await import("../lib/trial-reminder-job.mjs");
 const env={VERCEL_ENV:"preview",VERCEL_URL:"kenji-smart-tools-test.vercel.app",STRIPE_TRIAL_REMINDER_ENABLED:"true",STRIPE_TRIAL_REMINDER_TEST_EMAIL:"test@example.com",RESEND_API_KEY:"fake",RESEND_FROM_EMAIL:"sender@example.com",STRIPE_TRIAL_REMINDER_TEST_CLOCK:"clock_test"};
 let queries=0;
 const stripe={testHelpers:{testClocks:{retrieve:async id=>{assert.equal(id,"clock_test");return {livemode:false,status:"advancing",frozen_time:now/1000}}}},customers:{list:async args=>{queries++;assert.equal(args.test_clock,"clock_test");assert.equal(args.email,"test@example.com");return {data:[]}}}};
 assert.equal((await runTrialReminders({stripe,db:{},env})).error,"test_clock_not_ready");
 assert.equal(queries,0);
 stripe.testHelpers.testClocks.retrieve=async()=>({livemode:false,status:"ready",frozen_time:now/1000});
 assert.equal((await runTrialReminders({stripe,db:{},env})).sent,0);
 assert.equal(queries,1);
});
