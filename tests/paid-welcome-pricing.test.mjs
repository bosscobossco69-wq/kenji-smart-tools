import test from "node:test";
import assert from "node:assert/strict";
import {welcomeAmounts} from "../lib/paid-welcome-pricing.mjs";
test("all twelve membership options match the approved period-specific amounts",()=>{
 for(const [monthly,halfyear,yearly] of [[1000,5500,10000],[2000,11000,20000],[6000,33000,60000],[20000,110000,200000]]){
 for(const [interval,price] of Object.entries({monthly,halfyear,yearly})){
 const q=welcomeAmounts(price,interval);
 assert.equal(q.experienceCents,300);
 assert.equal(q.firstPeriodCents,interval==="monthly"?price:price*0.6);
 assert.equal(q.experienceCents+q.remainingCents,q.firstPeriodCents);
 assert.equal(q.renewalCents,price);
 assert.equal(q.experienceCredits,300);
 assert.equal(q.experienceSeconds,72*3600);
 }
 }
});
test("invalid prices fail closed",()=>{for(const p of [0,-1,499,1001,NaN,Infinity,"2000"])assert.throws(()=>welcomeAmounts(p));});

test("monthly experience is included in regular first period",()=>{for(const price of [1000,2000,6000,20000]){const q=welcomeAmounts(price,"monthly");assert.equal(q.experienceCents,300);assert.equal(q.remainingCents,price-300);assert.equal(q.firstPeriodCents,price);assert.equal(q.renewalCents,price);}});
test("unsupported intervals are rejected",()=>assert.throws(()=>welcomeAmounts(1000,"quarterly")));
