const DAY = 86400000;
export function reminderEligible(subscription, now = Date.now()) {
  if (!subscription || subscription.status !== "trialing" ||
      subscription.cancel_at_period_end || subscription.cancel_at || subscription.pause_collection ||
      !Number.isSafeInteger(subscription.trial_end) || !Number.isFinite(now)) return false;
  const remaining = subscription.trial_end * 1000 - now;
  return remaining > DAY && remaining <= 2 * DAY;
}
export function reminderDetails(subscription, invoice, now = Date.now()) {
  if (!reminderEligible(subscription, now) || !invoice ||
      invoice.currency !== "usd" || !Number.isSafeInteger(invoice.amount_due) ||
      invoice.amount_due <= 0) return null;
  const customer = typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id;
  const invoiceCustomer = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const invoiceSubscription = invoice.parent?.subscription_details?.subscription ?? invoice.subscription;
  if (!customer || customer !== invoiceCustomer ||
      (typeof invoiceSubscription === "string" ? invoiceSubscription : invoiceSubscription?.id) !== subscription.id) return null;
  return { amountDue: invoice.amount_due, currency: "usd", trialEndMs: subscription.trial_end * 1000,
    reminderId: "trial-reminder-" + subscription.id };
}
