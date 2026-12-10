import {welcomeAmounts} from "./paid-welcome-pricing.mjs";

// Sandbox-only checkout contract. Not connected to the public route.
const MONTHLY_CENTS = Object.freeze({lite:1000,pro:2000,pro_plus:6000,ultra:20000});

export function buildWelcomeCheckout({price, planId, interval, customerId, orderId, uid, successUrl, cancelUrl, coupon, env={}}) {
 if(env.VERCEL_ENV!=="preview" || price?.livemode!==false || coupon?.livemode!==false) throw new Error("Sandbox required");
 if (!["monthly", "halfyear", "yearly"].includes(interval)) throw new RangeError("Invalid welcome interval");
 const monthly=Object.hasOwn(MONTHLY_CENTS,planId)?MONTHLY_CENTS[planId]:null;
 const expected=monthly===null?null:monthly*(interval==="monthly"?1:interval==="halfyear"?5.5:10);
 if(expected===null || price.unit_amount!==expected) throw new Error("Price does not match welcome plan");
 const amounts=welcomeAmounts(price.unit_amount,interval);
 const expectedDiscount=amounts.renewalCents-amounts.remainingCents;
 if(price.currency!=="usd" || !price.active || price.type!=="recurring" || price.recurring?.interval!==(interval==="yearly"?"year":"month") || price.recurring?.interval_count!==(interval==="halfyear"?6:1)) throw new Error("Invalid recurring price");
 if(!coupon.valid || coupon.duration!=="once" || coupon.currency!=="usd" || coupon.amount_off!==expectedDiscount || coupon.applies_to?.products?.length!==1 || coupon.applies_to.products[0]!==price.product) throw new Error("Invalid first period coupon");
 for(const value of [customerId,orderId,uid,successUrl,cancelUrl,price.id,coupon.id]) if(typeof value!=="string" || !value) throw new Error("Missing checkout field");
 const metadata={firebaseUID:uid,orderId,planId,interval,offer:"paid_welcome_v1"};
 return {mode:"subscription",customer:customerId,client_reference_id:uid,payment_method_collection:"always",line_items:[{price:price.id,quantity:1},{price_data:{currency:"usd",unit_amount:300,product_data:{name:"72-hour paid experience"}},quantity:1}],discounts:[{coupon:coupon.id}],subscription_data:{trial_period_days:3,trial_settings:{end_behavior:{missing_payment_method:"cancel"}},metadata},metadata,success_url:successUrl,cancel_url:cancelUrl};
}
