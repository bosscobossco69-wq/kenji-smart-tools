import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {createHash, randomUUID} from "node:crypto";
import {configuredTelegramPilot, safeTokenMatch, telegramMessage, postTelegramMessage, generateTelegramReply} from "../lib/telegram-pilot.js";
import {memberLinkEnabled, memberLinkAction, consumeMemberLink, memberBinding, bindingMatches, privateMemberChat} from "../lib/telegram-member-link.js";

// Actual API route; no Firebase, Stripe, Telegram or Groq calls leave this fixture.
function fixture(opts={}) {
  const env={VERCEL_ENV:opts.env||"production",TELEGRAM_BOT_TOKEN:"123456789:abcdefghijklmnopqrstuvwxyzABCDE",TELEGRAM_WEBHOOK_SECRET:"s".repeat(40),TELEGRAM_OWNER_UID:"owner",TELEGRAM_ALLOWED_CHAT_ID:"12345",GROQ_API_KEY:"mock",TELEGRAM_MEMBER_LINK_ENABLED:opts.members?"true":"false"};
  const billing="users/owner/billing_live/current";
  const records=new Map([[billing,{creditBalance:opts.balance??10}],["users/member/billing_live/current",{creditBalance:5}],["telegramMemberChats/23456",{uid:"member",active:true,linkedAtMs:1000}]]);
  let queue=Promise.resolve(), ai=0, sends=0, failComplete=opts.failComplete, failRefund=opts.failRefund;
  const ref=path=>({path,collection:name=>col(path+"/"+name),get:async()=>snap(path)});
  const col=path=>({doc:id=>ref(path+"/"+id)});
  const snap=path=>({exists:records.has(path),data:()=>structuredClone(records.get(path))});
  const db={collection:col,runTransaction(fn){
    const run=queue.then(async()=>{
      const writes=[];
      const result=await fn({get:async r=>snap(r.path),set:(r,data,options)=>writes.push({r,data,options}),delete:r=>writes.push({r,remove:true})});
      const isComplete=writes.some(w=>w.data?.status==="completed");
      const isRefund=writes.some(w=>w.data?.status==="refunded");
      if(isComplete&&failComplete==="before"){failComplete=null;throw Error("commit failed");}
      if(isRefund&&failRefund){failRefund=false;throw Error("refund failed");}
      for(const {r,data,options,remove} of writes){
        if(remove){records.delete(r.path);continue;}
        const next=options?.merge?{...records.get(r.path)}:{};
        for(const [k,v] of Object.entries(data)){
          if(v?.op==="delete")delete next[k];
          else if(v?.op==="increment")next[k]=(next[k]||0)+v.value;
          else next[k]=v;
        }
        records.set(r.path,next);
      }
      if(isComplete&&failComplete==="after"){failComplete=null;throw Error("commit acknowledgment lost");}
      return result;
    });
    queue=run.catch(()=>{});return run;
  }};
  const fetch=async (url)=>{
    if(url.includes("api.groq.com")){
      ai++;
      opts.onAI?.();
      if(opts.aiFailOnce&&ai===1)throw Error("AI failed");
      if(opts.waitForAI)await opts.waitForAI;
      return {ok:true,json:async()=>({choices:[{message:{content:"Hello!"}}]})};
    }
    assert.match(url,/\/sendMessage$/);
    sends++;
    if(opts.sendFail)throw Error("delivery uncertain");
    return {ok:true,json:async()=>({ok:true})};
  };
  const ctx=vm.createContext({Buffer,Date,URL,AbortSignal,console,createHash,randomUUID,process:{env},fetch,
    configuredTelegramPilot:()=>configuredTelegramPilot(env),safeTokenMatch,telegramMessage,
    memberLinkEnabled:()=>memberLinkEnabled(env),memberLinkAction,consumeMemberLink,memberBinding,bindingMatches,privateMemberChat,
    postTelegramMessage:(token,chatId,reply)=>postTelegramMessage(token,chatId,reply,fetch),
    generateTelegramReply:(key,message,_fetch,model)=>generateTelegramReply(key,message,fetch,model),
    billingCollection:()=> "billing_live",assertLegacyReviewed:async()=>{},
    FieldValue:{increment:value=>({op:"increment",value}),delete:()=>({op:"delete"}),serverTimestamp:()=>new Date()},
    mockServices:{db,auth:{getUser:async()=>({email:"owner@example.com",emailVerified:true})}}});
  const trialCredits=fs.readFileSync(new URL('../lib/subscription-trial-credits.mjs',import.meta.url),'utf8').replace(/^export /gm,'');
  vm.runInContext(trialCredits,ctx);
  const source=fs.readFileSync(new URL("../api/generate-reply.js",import.meta.url),"utf8")
    .replace(/^import .*;\n/gm,"").replace("export default async function","async function");
  vm.runInContext(source,ctx);
  vm.runInContext("servicesPromise=Promise.resolve(mockServices)",ctx);
  const body={update_id:123,message:{message_id:456,chat:{type:"private",id:12345},from:{id:12345,is_bot:false},text:"Hello"}};
  const requestId=telegramMessage(body,"12345").requestId;
  const ledger="users/owner/creditLedger/"+requestId;
  async function run({secret=env.TELEGRAM_WEBHOOK_SECRET,update=body}={}){
    const res={setHeader(){},status(code){this.code=code;return this;},json(data){this.body=data;return this;}};
    await ctx.handler({method:"POST",query:{channel:"telegram"},headers:{"x-telegram-bot-api-secret-token":secret},body:update},res);
    return res.code;
  }
  return {run,body,memberBalance:()=>records.get("users/member/billing_live/current").creditBalance, pauseMember:()=>records.get("telegramMemberChats/23456").active=false,read:()=>({balance:records.get(billing).creditBalance,ledger:records.get(ledger),ai,sends}),
    expire(){records.get(ledger).leaseExpiresAtMs=0;}};
}

test("preview cannot receive even a correctly authenticated Telegram update",async()=>{
  const f=fixture({env:"preview"});
  assert.equal(await f.run(),404);
  assert.deepEqual(f.read(),{balance:10,ledger:undefined,ai:0,sends:0});
});
test("invalid secret and unapproved chat cannot spend Credits",async()=>{
  const f=fixture();
  assert.equal(await f.run({secret:"wrong"}),403);
  assert.equal(await f.run({update:{...f.body,message:{...f.body.message,chat:{type:"private",id:999}}}}),200);
  assert.equal(f.read().balance,10);assert.equal(f.read().sends,0);
});
test("success and repeated update debit and deliver only once",async()=>{
  const f=fixture();
  assert.equal(await f.run(),200);assert.equal(await f.run(),200);
  const r=f.read();assert.equal(r.balance,9);assert.equal(r.ai,1);assert.equal(r.sends,1);
  assert.equal(r.ledger.status,"completed");assert.equal(r.ledger.telegramDeliveryAttempted,true);
});
test("concurrent duplicates do not double debit or deliver",{timeout:3000},async()=>{
  let release, entered;
  const waitForAI=new Promise(r=>{release=r;});
  const aiEntered=new Promise(r=>{entered=r;});
  const f=fixture({waitForAI,onAI:entered});
  const first=f.run();
  try {
    await Promise.race([aiEntered,first.then(code=>{throw Error("First request exited before AI: "+code);})]);
    assert.equal(await f.run(),503);
  } finally {release();}
  assert.equal(await first,200);
  assert.equal(await f.run(),200);assert.equal(f.read().balance,9);assert.equal(f.read().sends,1);
});
test("AI failure before sending refunds and permits safe retry",async()=>{
  const f=fixture({aiFailOnce:true});
  assert.equal(await f.run(),503);assert.equal(f.read().balance,10);assert.equal(f.read().sends,0);
  assert.equal(await f.run(),200);assert.equal(f.read().balance,9);assert.equal(f.read().sends,1);
});
for(const opts of [{sendFail:true},{failComplete:"before"}]){
  test("ambiguous delivery or failed completion is refunded and never resent: "+JSON.stringify(opts),async()=>{
    const f=fixture(opts);
    assert.equal(await f.run(),503);assert.equal(await f.run(),200);
    const r=f.read();assert.equal(r.sends,1);assert.equal(r.ai,1);assert.equal(r.balance,10);
    assert.equal(r.ledger.status,"refunded");assert.equal(r.ledger.telegramDeliveryAttempted,true);
  });
}
test("lost successful completion acknowledgment cannot refund or resend a completed request",async()=>{
  const f=fixture({failComplete:"after"});
  assert.equal(await f.run(),503);assert.equal(await f.run(),200);
  assert.equal(f.read().balance,9);assert.equal(f.read().ledger.status,"completed");assert.equal(f.read().sends,1);
});
test("failed refund retries wait for the lease, then return exactly the original debit once",async()=>{
  const f=fixture({sendFail:true,failRefund:true});
  assert.equal(await f.run(),503);assert.equal(f.read().balance,9);
  assert.equal(await f.run(),503);assert.equal(f.read().sends,1);
  f.expire();
  assert.equal(await f.run(),200);assert.equal(await f.run(),200);
  assert.equal(f.read().balance,10);assert.equal(f.read().sends,1);
  assert.equal(f.read().ledger.refundReason,"telegram_delivery_unconfirmed_expired");
});
test("insufficient Credits notice is fenced without a debit, even on a send timeout",async()=>{
  const f=fixture({balance:0,sendFail:true});
  assert.equal(await f.run(),200);assert.equal(await f.run(),200);
  assert.deepEqual(f.read(),{balance:0,ledger:undefined,ai:0,sends:1});
});

test("enabled member route debits only the linked member, never pilot owner",async()=>{
  const f=fixture({members:true});
  const update={...f.body,message:{...f.body.message,date:2000,chat:{id:23456,type:"private"},from:{id:23456,is_bot:false}}};
  assert.equal(await f.run({update}),200);
  assert.equal(await f.run({update}),200);
  assert.equal(f.memberBalance(),4);
  assert.equal(f.read().balance,10);
  assert.equal(f.read().sends,1);
  f.pauseMember();
  assert.equal(await f.run({update:{...update,update_id:124}}),200);
  assert.equal(f.memberBalance(),4);
  assert.equal(f.read().sends,1);
});
test("member gate off and unknown chats cannot debit anyone",async()=>{
  const updateFor=(f,id)=>({...f.body,message:{...f.body.message,date:2000,chat:{id,type:"private"},from:{id,is_bot:false}}});
  const disabled=fixture();
  assert.equal(await disabled.run({update:updateFor(disabled,23456)}),200);
  assert.equal(disabled.memberBalance(),5);assert.equal(disabled.read().sends,0);
  const enabled=fixture({members:true});
  assert.equal(await enabled.run({update:updateFor(enabled,999)}),200);
  assert.equal(enabled.memberBalance(),5);assert.equal(enabled.read().balance,10);assert.equal(enabled.read().sends,0);
});
