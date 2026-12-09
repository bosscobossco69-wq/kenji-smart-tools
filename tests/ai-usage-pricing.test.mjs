import test from "node:test";
import assert from "node:assert/strict";
import {quoteUsageCredits} from "../lib/ai-usage-pricing.mjs";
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
