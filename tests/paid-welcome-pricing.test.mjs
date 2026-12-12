import test from "node:test";
import assert from "node:assert/strict";
import {buildWelcomeCheckout} from "../lib/paid-welcome-checkout.mjs";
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

test("sandbox checkout builds a three-day subscription and a separate USD 3 line", () => {
  for (const [interval, intervalCount, unit, amount, remaining] of [
    ["monthly", 1, "month", 2000, 1700],
    ["halfyear", 6, "month", 11000, 6300],
    ["yearly", 1, "year", 20000, 11700],
  ]) {
    const price = {
      id: "price_fixture", product: "prod_fixture", active: true, livemode: false,
      type: "recurring", currency: "usd", unit_amount: amount,
      recurring: {interval: unit, interval_count: intervalCount},
    };
    const coupon = {
      id: "coupon_fixture", livemode: false, valid: true, currency: "usd",
      duration: "once", amount_off: amount - remaining,
      applies_to: {products: [price.product]},
    };
    const input = {
      price, coupon, interval, planId: "pro", customerId: "cus_fixture", orderId: "order_fixture",
      uid: "user_fixture", env: {VERCEL_ENV: "preview"},
      successUrl: "https://example.test/success", cancelUrl: "https://example.test/cancel",
    };
    assert.throws(() => buildWelcomeCheckout({...input, interval: undefined}), /Invalid welcome interval/);
    assert.throws(() => buildWelcomeCheckout({...input, env: {VERCEL_ENV: "production"}}), /Sandbox required/);
    assert.throws(() => buildWelcomeCheckout({...input, price: {...price, livemode: true}}), /Sandbox required/);
    assert.throws(() => buildWelcomeCheckout({...input, coupon: {...coupon, livemode: true}}), /Sandbox required/);
    assert.throws(() => buildWelcomeCheckout({...input, coupon: {...coupon, applies_to: {products: []}}}), /Invalid first period coupon/);
    const checkout = buildWelcomeCheckout(input);
    assert.equal(checkout.subscription_data.trial_period_days, 3);
    assert.equal(checkout.subscription_data.trial_settings.end_behavior.missing_payment_method, "cancel");
    assert.deepEqual(checkout.discounts, [{coupon: coupon.id}]);
    assert.equal(checkout.line_items[0].price, price.id);
    assert.equal(checkout.line_items[1].price_data.unit_amount, 300);
    assert.equal(checkout.metadata.orderId, input.orderId);
    assert.equal(checkout.subscription_data.metadata.planId, "pro");
    assert.throws(() => buildWelcomeCheckout({...input, planId:"lite"}), /Price does not match welcome plan/);
  }
});
