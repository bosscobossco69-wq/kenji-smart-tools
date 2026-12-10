import test from "node:test";
import assert from "node:assert/strict";
import {buildWelcomeCheckout} from "../lib/paid-welcome-checkout.mjs";
import {welcomeAmounts} from "../lib/paid-welcome-pricing.mjs";
const fixture=(interval,amount)=>({interval,price:{id:"price_test",livemode:false,active:true,type:"recurring",currency:"usd",unit_amount:amount,product:"prod_test",recurring:{interval:interval==="yearly"?"year":"month",interval_count:interval==="halfyear"?6:1}},coupon:{id:"coupon_test",livemode:false,valid:true,duration:"once",currency:"usd",amount_off:amount-welcomeAmounts(amount,interval).remainingCents,applies_to:{products:["prod_test"]}},customerId:"cus_test",orderId:"order_test",uid:"uid_test",successUrl:"https://example.com/success",cancelUrl:"https://example.com/cancel",env:{VERCEL_ENV:"preview"}});
for(const [interval,prices] of Object.entries({monthly:[1000,2000,6000,20000],halfyear:[5500,11000,33000,110000],yearly:[10000,20000,60000,200000]})){
 for(const amount of prices)test(interval+" "+amount+" checkout contract",()=>{const f=fixture(interval,amount),p=buildWelcomeCheckout(f);assert.equal(p.line_items[1].price_data.unit_amount,300);assert.equal(p.subscription_data.trial_period_days,3);assert.equal(p.discounts[0].coupon,f.coupon.id);assert.equal(p.subscription_data.metadata.offer,"paid_welcome_v1");});
}
test("reject live and incorrectly scoped coupons",()=>{const f=fixture("monthly",1000);for(const change of [{env:{VERCEL_ENV:"production"}},{price:{...f.price,livemode:true}},{coupon:{...f.coupon,livemode:true}},{coupon:{...f.coupon,amount_off:299}},{coupon:{...f.coupon,applies_to:{products:["other"]}}}])assert.throws(()=>buildWelcomeCheckout({...f,...change}));});
