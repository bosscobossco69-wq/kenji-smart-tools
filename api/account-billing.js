import { availableTrial } from "../lib/subscription-trial-credits.mjs";
import { billingMode, billingCollection, billingDb, assertLegacyReviewed } from "../lib/billing-environment.js";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { preferenceRef, updateMarketingPreference } from "../lib/marketing-consent.js";
import { sendWelcomeEmail } from "../lib/welcome-email.js";
import { sendSignupCreditEmail } from "../lib/signup-credit-email.js";
import { handleSecurityEmail, securityMailEnabled } from "../lib/security-emails.js";

let servicesPromise;
function getServices() {
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const rawAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (!projectId || !rawAccount) throw new Error("Account service is not configured.");
      let account;
      try { account = JSON.parse(rawAccount); } catch { throw new Error("Firebase service account is invalid."); }
      if (account.project_id !== projectId) throw new Error("Firebase project mismatch.");
      const app = getApps()[0] || initializeApp({ credential: cert(account), projectId });
      return { auth: getAuth(app), db: billingDb(getFirestore(app)) };
    })();
  }
  return servicesPromise;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("Vary", "Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const securityKind = req.method === "POST" && ["password_reset","email_verification"].includes(req.query?.action) ? req.query.action : null;
  if (securityKind) {
    if (req.headers.host !== "kenjismarttools.com" || req.headers.origin !== "https://kenjismarttools.com") return res.status(403).json({error:"Invalid request origin."});
    if (!securityMailEnabled()) return res.status(200).json({status:"firebase_fallback"});
    try { const {auth,db}=await getServices(); const result=await handleSecurityEmail({req,auth,db,kind:securityKind}); return res.status(result.status).json(result.body); }
    catch { return res.status(503).json({error:"Email service unavailable."}); }
  }
  const marketingUpdate = req.method === "POST" && req.query?.action === "marketing_preference";
  const welcome = req.method === "POST" && req.query?.action === "welcome_email";
  if (welcome && (req.headers["content-type"]?.split(";")[0] !== "application/json" || !req.body || Object.keys(req.body).length !== 0)) return res.status(400).json({error:"Invalid request."});
  if (req.method !== "GET" && !marketingUpdate && !welcome) {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  if (marketingUpdate && (typeof req.body?.marketingConsent !== "boolean" ||
      Object.keys(req.body||{}).length !== 1 ||
      req.headers["content-type"]?.split(";")[0] !== "application/json")) {
    return res.status(400).json({error:"A true or false marketing choice is required."});
  }

  try {
    const authorization = req.headers.authorization;
    if (typeof authorization !== "string" || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Sign in is required." });
    }
    const token = authorization.slice(7);
    if (!token || token.length > 8192) {
      return res.status(401).json({ error: "Invalid authentication token." });
    }

    const { auth, db } = await getServices();
    const identity = await auth.verifyIdToken(token, true);
    if (welcome) {
      if (process.env.VERCEL_ENV !== "production") return res.status(200).json({status:"disabled"});
      if (identity.email_verified !== true || typeof identity.email !== "string") return res.status(403).json({error:"Verified email required."});
      const person = await auth.getUser(identity.uid);
      if (person.disabled || !person.emailVerified || !person.email || person.email.toLowerCase() !== identity.email.toLowerCase()) return res.status(403).json({error:"Verified email required."});
      try { return res.status(200).json(await sendWelcomeEmail({db,user:person})); }
      catch { return res.status(503).json({status:"pending"}); }
    }
    if (marketingUpdate) {
      const userRecord = await auth.getUser(identity.uid);
      if (userRecord.disabled || !userRecord.email) return res.status(403).json({error:"Account unavailable."});
      const result = await updateMarketingPreference(db,userRecord,req.body.marketingConsent,"account");
      return res.status(200).json({ok:true,...result});
    }
    const user = identity;
    if (!user.email || user.email_verified !== true) {
      return res.status(403).json({ error: "A verified email address is required." });
    }

    await assertLegacyReviewed(db, user.uid);
    if (req.method === "GET" && req.query?.action === "work_insights") {
      const now = Date.now(), day = 86400000;
      const start = Math.floor(now / day) * day - 29 * day;
      const days = Array.from({length:30}, (_,i)=>({date:new Date(start+i*day).toISOString().slice(0,10),tasks:0,credits:0,outputWords:0,wordCountedTasks:0,categories:{customer_reply:0,copywriting:0,code:0,auto:0,telegram:0,unknown:0}}));
      const snapshot = await db.collection("users").doc(user.uid).collection("creditLedger")
        .where("createdAt", ">=", new Date(start)).orderBy("createdAt","desc").limit(1001).get();
      if (snapshot.size > 1000) return res.status(200).json({state:"limit_exceeded"});
      for (const doc of snapshot.docs) {
        const entry = doc.data();
        if (entry.type !== "ai_reply_usage" || entry.status !== "completed" || !Number.isSafeInteger(entry.credits) || entry.credits >= 0) continue;
        const ms = entry.createdAt?.toMillis?.();
        const index = Math.floor((ms-start)/day);
        if (index >= 0 && index < days.length) {days[index].tasks++; const category=entry.usageCategory;days[index].categories[typeof category==="string"&&Object.hasOwn(days[index].categories,category)?category:"unknown"]++;days[index].credits -= entry.credits; if(Number.isSafeInteger(entry.outputWordCount)&&entry.outputWordCount>=0){days[index].outputWords+=entry.outputWordCount;days[index].wordCountedTasks++;}}
      }
      return res.status(200).json({state:"ok",timezone:"UTC",days});
    }

    // Verify the *specific* paid Credits order for the signed-in user without adding
    // a new Serverless Function (Vercel Hobby limit). Balance alone is not a receipt.
    if (!marketingUpdate && req.query?.session_id !== undefined) {
      const sessionId = req.query.session_id;
      const modePrefix = billingMode() === "live" ? "cs_live_" : "cs_test_";
      if (typeof sessionId !== "string" || !/^cs_(live|test)_[A-Za-z0-9_]{10,250}$/.test(sessionId) ||
          !sessionId.startsWith(modePrefix)) {
        return res.status(400).json({ error: "Invalid checkout reference." });
      }
      const orders = await db.collection("billingOrders")
        .where("stripeCheckoutSessionId", "==", sessionId).limit(2).get();
      if (orders.empty) return res.status(200).json({ state: "pending" });
      if (orders.size !== 1) return res.status(409).json({ error: "Billing order needs support review." });
      const doc = orders.docs[0], order = doc.data();
      if (order.uid !== user.uid) return res.status(403).json({ error: "Checkout does not belong to this account." });
      if (order.type !== "credit_pack" || order.currency !== "usd") {
        return res.status(400).json({ error: "Not a Credits purchase." });
      }
      if (order.status !== "paid") return res.status(200).json({ state: "pending" });
      const ledger = await db.collection("users").doc(user.uid).collection("creditLedger")
        .doc("stripe_pack_" + doc.id).get();
      const entry = ledger.exists ? ledger.data() : null;
      if (!entry || entry.type !== "credit_pack_purchase" ||
          entry.orderId !== doc.id || entry.stripeCheckoutSessionId !== sessionId ||
          entry.credits !== order.credits || entry.amount !== order.amount || entry.currency !== order.currency) {
        return res.status(200).json({ state: "pending" });
      }
      return res.status(200).json({ state: "paid", creditsGranted: order.credits,
        amount: order.amount, currency: "usd" });
    }
    // Award eligible verified accounts, including older accounts, a one-time trial grant.
    // Default to 20 trial credits in preview; production remains controlled by explicit configuration.
    // No browser inputs control eligibility or amount. Keep legacy billing audits intact.
    const configuredGrant = Number(process.env.FREE_SIGNUP_CREDITS ?? (process.env.VERCEL_ENV === "preview" ? 20 : 0));
    const signupGrant = Number.isSafeInteger(configuredGrant) && configuredGrant >= 1 && configuredGrant <= 100 ? configuredGrant : 0;
    let signupCreditStatus = "not_configured";
    if (signupGrant > 0) {
      const firebaseUser = await auth.getUser(user.uid);
      const signupDate = Date.parse(firebaseUser.metadata?.creationTime || "");
      const verified = !firebaseUser.disabled && firebaseUser.emailVerified === true &&
        typeof firebaseUser.email === "string" && firebaseUser.email.toLowerCase() === user.email.toLowerCase();
      signupCreditStatus = !verified ? "account_unavailable" : "date_unavailable";
      if (verified && Number.isFinite(signupDate) && signupDate <= Date.now()) {
        const accountRef = db.collection("users").doc(user.uid);
        const signupBillingRef = accountRef.collection(billingCollection()).doc("current");
        const creditLedger = accountRef.collection("creditLedger");
        const grantLedgerRef = creditLedger.doc("signup_trial_v1");
        const legacyRef = billingMode() === "live" ? db.legacyDb.collection("users").doc(user.uid) : null;
        signupCreditStatus = await db.runTransaction(async tx => {
          const [grantSnapshot, balanceSnapshot] = await Promise.all([
            tx.get(grantLedgerRef), tx.get(signupBillingRef)
          ]);
          if (grantSnapshot.exists) return "already_granted";
          const current = balanceSnapshot.exists ? balanceSnapshot.data() : {};
          const balance = Number(current.creditBalance ?? 0);
          // Do not grant to existing paid, pending-checkout, debt or previously used accounts.
          if (!Number.isSafeInteger(balance) || balance !== 0 ||
              (current.status && current.status !== "inactive") ||
              current.stripeCustomerId || current.stripeSubscriptionId || current.lastPaidInvoiceId ||
              current.pendingSubscriptionCheckout || current.legacyReviewComplete) return "existing_billing";
          const history = await tx.get(creditLedger.limit(1));
          if (!history.empty) return "existing_billing";
          if (legacyRef) {
            const [legacyBilling, legacyHistory] = await Promise.all([
              tx.get(legacyRef.collection("billing").doc("current")),
              tx.get(legacyRef.collection("creditLedger").limit(1))
            ]);
            if (legacyBilling.exists || !legacyHistory.empty) return "existing_billing";
          }
          tx.set(signupBillingRef, {
            creditBalance: signupGrant, updatedAt: FieldValue.serverTimestamp()
          }, { merge: true });
          tx.create(grantLedgerRef, {
            type: "signup_trial_grant", credits: signupGrant,
            createdAt: FieldValue.serverTimestamp(), source: "verified_account_trial",
            notificationCreatedAtMs: Date.now()
          });
          return "granted";
        });
        if (signupCreditStatus === "granted" || signupCreditStatus === "already_granted") {
          // The credit transaction has committed. A provider failure never rolls it back.
          try { await sendSignupCreditEmail({db,user:firebaseUser,uid:user.uid,grantLedgerRef}); } catch {}
        }
      }
    }
    const billingRef = db.collection("users").doc(user.uid).collection(billingCollection()).doc("current");
    const [snapshot, marketingSnapshot] = await Promise.all([billingRef.get(),preferenceRef(db,user.uid).get()]);
    const billing = snapshot.exists ? snapshot.data() : {};
    const balance = Number(billing.creditBalance ?? 0);
    const subscriptionStatus = typeof billing.status === "string" ? billing.status : "inactive";

    return res.status(200).json({
      creditDebt: Number.isSafeInteger(balance) && balance < 0 ? -balance : 0,
      billingEnvironment: billingMode(),
      billingCapabilities: {
        quarterlyConfigured: ["production", "preview"].includes(process.env.VERCEL_ENV) &&
          process.env.STRIPE_QUARTERLY_ENABLED === "true" &&
          ["LITE", "PRO", "PRO_PLUS", "ULTRA"].every(plan => /^price_[A-Za-z0-9]+$/.test(process.env["STRIPE_PRICE_" + plan + "_QUARTERLY"] || "")),
        firstPeriodDiscountConfigured: Boolean(process.env.STRIPE_FIRST_PERIOD_COUPON) &&
          (process.env.VERCEL_ENV === "preview" || (process.env.VERCEL_ENV === "production" && process.env.STRIPE_FIRST_PERIOD_COUPON_ENABLED === "true")),
        trialConfigured: process.env.STRIPE_SUBSCRIPTION_TRIAL_ENABLED === "true"
      },
      welcomeOfferEligibility: "checkout_confirmation_required",
      signupCreditStatus,
      creditBalance: Number.isFinite(balance) && balance >= 0 ? Math.floor(balance) : 0,
      trialCreditBalance: availableTrial(billing, Date.now()),
      trialCreditExpiresAtMs: availableTrial(billing, Date.now()) > 0 ? billing.trialCreditExpiresAtMs : null,
      totalAvailableCredits: (Number.isFinite(balance) && balance >= 0 ? Math.floor(balance) : 0) + availableTrial(billing, Date.now()),
      subscriptionStatus,
      planActive: ["active", "trialing"].includes(subscriptionStatus),
      marketingConsent: marketingSnapshot.exists && marketingSnapshot.data()?.marketingConsent === true
    });
  } catch (error) {
    if (error?.code === "billing_legacy_review_required") return res.status(409).json({ error: error.message });
    const message = error?.message || "";
    const unavailable = message.includes("not configured") || message.includes("Legacy billing review") || message.includes("project mismatch");
    return res.status(unavailable ? 503 : 500).json({
      error: unavailable ? "Account billing service is not configured." : "Could not load account billing details."
    });
  }
}
