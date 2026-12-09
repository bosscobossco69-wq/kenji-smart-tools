import test from "node:test";
import assert from "node:assert/strict";
import {quoteUsageCredits,settleReservedCredits,affordableOutputTokens} from "../lib/ai-usage-pricing.mjs";
const rate={inputMicroUsdPerMillion:1000000,outputMicroUsdPerMillion:4000000};
const policy={creditMicroUsd:1000,multiplierBps:10000,minimumCredits:1};
test("minimum and exact rounding",()=>{
 assert.equal(quoteUsageCredits({inputTokens:0,outputTokens:0},rate,policy),1);
 assert.equal(quoteUsageCredits({inputTokens:1000,outputTokens:0},rate,policy),1);
 assert.equal(quoteUsageCredits({inputTokens:1001,outputTokens:0},rate,policy),2);
});
test("output and input priced separately",()=>{
 assert.equal(quoteUsageCredits({inputTokens:1000,outputTokens:1000},rate,policy),5);
 assert.equal(quoteUsageCredits({inputTokens:1000,outputTokens:4000},rate,policy),17);
});
test("configured multiplier",()=>{
 assert.equal(quoteUsageCredits({inputTokens:1000,outputTokens:1000},rate,{...policy,multiplierBps:15000}),8);
});
test("invalid or missing usage and rates never produce a charge",()=>{
 for(const usage of [null,{inputTokens:-1,outputTokens:1},{inputTokens:1.5,outputTokens:1},{inputTokens:1,outputTokens:Infinity}]) assert.equal(quoteUsageCredits(usage,rate,policy),null);
 assert.equal(quoteUsageCredits({inputTokens:1,outputTokens:1},null,policy),null);
 assert.equal(quoteUsageCredits({inputTokens:1,outputTokens:1},rate,{...policy,creditMicroUsd:0}),null);
});
test("unsafe result rejected",()=>{
 assert.equal(quoteUsageCredits({inputTokens:Number.MAX_SAFE_INTEGER,outputTokens:0},{...rate,inputMicroUsdPerMillion:Number.MAX_SAFE_INTEGER},{...policy,creditMicroUsd:1}),null);
});

test("settlement refunds unused paid credits first",()=>{
 const result=settleReservedCredits({trialDebit:10,paidDebit:20,trialGrantId:"trial"},12);
 assert.deepEqual(result.charge,{trialDebit:10,paidDebit:2,trialGrantId:"trial"});
 assert.equal(result.refund.paidDebit,18);
 assert.equal(result.refund.trialDebit,0);
});
test("settlement preserves trial grant on partial trial refund",()=>{
 const result=settleReservedCredits({trialDebit:10,paidDebit:20,trialGrantId:"trial"},4);
 assert.deepEqual(result.refund,{trialDebit:6,paidDebit:20,trialGrantId:"trial"});
});
test("settlement rejects overcharge and malformed allocation",()=>{
 assert.equal(settleReservedCredits({trialDebit:0,paidDebit:3},4),null);
 assert.equal(settleReservedCredits({trialDebit:1,paidDebit:3},2),null);
 assert.equal(settleReservedCredits({trialDebit:0,paidDebit:3},0),null);
});

test("output budget limits generation without exceeding quoted credits",()=>{
 assert.equal(affordableOutputTokens(1000,4096,5,rate,policy),1000);
 assert.equal(affordableOutputTokens(1000,4096,1,rate,policy),0);
 assert.equal(affordableOutputTokens(2000,4096,1,rate,policy),0);
 assert.equal(affordableOutputTokens(0,100,10,rate,policy),100);
});
