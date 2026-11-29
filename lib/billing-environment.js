// The deployment decides the namespace. Never infer it from a caller's metadata.
export function billingMode() {
  return process.env.VERCEL_ENV === "production" ? "live" : "test";
}
export function billingCollection() { return "billing_" + billingMode(); }
export function assertStripeKey(key, checkout = false) {
  const mode = billingMode();
  // A Stripe restricted API key may be used when its dashboard permissions cover
  // the Checkout, customer, invoice, subscription and webhook reconciliation calls.
  // Never allow Test keys in Production, or Live keys in Preview.
  const permittedPrefixes = mode === "live" ? ["sk_live_", "rk_live_"] : ["sk_test_", "rk_test_"];
  if (typeof key !== "string" || !permittedPrefixes.some(prefix => key.startsWith(prefix))) {
    throw new Error(mode === "live" ? "Live Stripe service is not configured." : "Preview requires a Stripe Test Mode key.");
  }
  if (checkout && mode === "live" && process.env.STRIPE_LIVE_CHECKOUT_ENABLED !== "true") {
    throw new Error("Live Stripe checkout is disabled.");
  }
}
export function assertStripeObject(object) {
  if (typeof object?.livemode !== "boolean" || object.livemode !== (billingMode() === "live")) {
    throw new Error("Stripe object environment mismatch.");
  }
}
export function billingDb(db) {
  const prefix = "billing_" + billingMode() + "_";
  return {
    collection: name => db.collection(prefix + name),
    collectionGroup: name => db.collectionGroup(name === "billing" ? billingCollection() : prefix + name),
    runTransaction: callback => db.runTransaction(callback),
    legacyDb: db
  };
}
export async function assertLegacyReviewed(db, uid) {
  if (billingMode() !== "live") return;
  const [legacy, current] = await Promise.all([
    db.legacyDb.collection("users").doc(uid).collection("billing").doc("current").get(),
    db.collection("users").doc(uid).collection(billingCollection()).doc("current").get()
  ]);
  if (legacy.exists && current.data()?.legacyReviewComplete !== true) {
    const error = new Error("Legacy billing review required. Contact support@kenjismarttools.com; historical records are preserved.");
    error.code = "billing_legacy_review_required";
    throw error;
  }
}
