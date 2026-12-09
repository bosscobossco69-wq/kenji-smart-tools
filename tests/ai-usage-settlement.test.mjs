import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {settleReservedCredits} from "../lib/ai-usage-pricing.mjs";
import {allocateRefund} from "../lib/subscription-trial-credits.mjs";
const source=readFileSync(new URL("../api/generate-reply.js",import.meta.url),"utf8");
const body=source.slice(source.indexOf("async function completeCredits("),source.indexOf("async function markTelegramDeliveryAttempt("));
const FieldValue={increment:n=>({increment:n}),serverTimestamp:()=>0,delete:()=>({deleted:true})};
const complete=new Function("settleReservedCredits","allocateRefund","FieldValue","billingCollection","AI_REPLY_CACHE_TTL_MS",body+"\nreturn completeCredits;")(settleReservedCredits,allocateRefund,FieldValue,()=>"billing",60000);
function fixture(){
 const records=new Map([["users/u/billing/current",{creditBalance:80,trialCreditBalance:0,trialCreditGrantId:"g",trialCreditExpiresAtMs:Date.now()+60000}],["users/u/creditLedger/r",{status:"processing",leaseToken:"lease",credits:-30,creditAllocation:{trialDebit:10,paidDebit:20,trialGrantId:"g"}}]]);
 const ref=p=>({path:p,collection:n=>ref(p+"/"+n),doc:n=>ref(p+"/"+n)});
 const db={collection:n=>ref(n),runTransaction:async fn=>{
  const writes=[];const result=await fn({get:async r=>({exists:records.has(r.path),data:()=>records.get(r.path)}),set:(r,v,o)=>writes.push([r.path,v,o])});
  for(const [p,v,o] of writes){const next=o?.merge?{...records.get(p)}:{};for(const [k,x] of Object.entries(v)){if(x?.deleted)delete next[k];else if(x?.increment!==undefined)next[k]=(next[k]||0)+x.increment;else next[k]=x;}records.set(p,next);}return result;
 }};
 return {db,records};
}
test("actual completion refunds difference atomically and rejects duplicate",async()=>{
 const {db,records}=fixture();
 assert.equal(await complete(db,"u","r","hash","reply","lease","code",null,12),12);
 assert.equal(records.get("users/u/billing/current").creditBalance,98);
 assert.equal(records.get("users/u/creditLedger/r").credits,-12);
 assert.equal(records.get("users/u/aiReplyCache/r").reply,"reply");
 await assert.rejects(complete(db,"u","r","hash","reply","lease","code",null,12));
 assert.equal(records.get("users/u/billing/current").creditBalance,98);
});
test("overcharge and stale lease leave balances unchanged",async()=>{
 const {db,records}=fixture();
 await assert.rejects(complete(db,"u","r","hash","reply","lease","code",null,31));
 await assert.rejects(complete(db,"u","r","hash","reply","wrong","code",null,12));
 assert.equal(records.get("users/u/billing/current").creditBalance,80);
 assert.equal(records.get("users/u/creditLedger/r").status,"processing");
});
test("partial trial refund restores matching active grant",async()=>{
 const {db,records}=fixture();
 await complete(db,"u","r","hash","reply","lease","code",null,4);
 assert.equal(records.get("users/u/billing/current").creditBalance,100);
 assert.equal(records.get("users/u/billing/current").trialCreditBalance,6);
});
