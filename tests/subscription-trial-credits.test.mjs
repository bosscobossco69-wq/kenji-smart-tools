import test from "node:test";
import assert from "node:assert/strict";
import {availableTrial,allocateDebit,allocateRefund} from "../lib/subscription-trial-credits.mjs";
const state={creditBalance:50,trialCreditBalance:300,trialCreditGrantId:"trial-a",trialCreditExpiresAtMs:1000};
test("trial credits expire at exact boundary without changing purchased balance",()=>{
 assert.equal(availableTrial(state,999),300);
 assert.equal(availableTrial(state,1000),0);
 assert.deepEqual(allocateDebit(state,1,1000),{trialDebit:0,paidDebit:1,trialGrantId:null});
});
test("trial first and split debit",()=>{
 assert.deepEqual(allocateDebit(state,301,1),{trialDebit:300,paidDebit:1,trialGrantId:"trial-a"});
 assert.equal(allocateDebit(state,351,1),null);
});
test("refund preserves source and does not revive expired trial",()=>{
 const debit=allocateDebit(state,301,1);
 const after={...state,trialCreditBalance:0,creditBalance:49};
 assert.deepEqual(allocateRefund(after,debit,2),{paid:1,trial:300});
 assert.deepEqual(allocateRefund(after,debit,1000),{paid:1,trial:0});
 assert.deepEqual(allocateRefund({...after,trialCreditGrantId:"trial-b"},debit,2),{paid:1,trial:0});
});
test("invalid balance and cost fail safely",()=>{
 assert.equal(availableTrial({...state,trialCreditBalance:-1},1),0);
 assert.throws(()=>allocateDebit(state,0,1));
});
