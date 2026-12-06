export const TRIAL_CREDITS = 300;
function amount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}
export function availableTrial(state, now) {
  return Number.isFinite(now) && Number.isFinite(state?.trialCreditExpiresAtMs) &&
    now < state.trialCreditExpiresAtMs && typeof state.trialCreditGrantId === "string"
    && state.trialCreditGrantId.length > 0 ? Math.min(TRIAL_CREDITS, amount(state.trialCreditBalance)) : 0;
}
export function allocateDebit(state, cost, now) {
  if (!Number.isSafeInteger(cost) || cost < 1) throw new Error("Invalid credit cost");
  const trial = availableTrial(state, now);
  const paid = amount(state?.creditBalance);
  if (paid + trial < cost) return null;
  const trialDebit = Math.min(trial, cost);
  return { trialDebit, paidDebit: cost - trialDebit, trialGrantId: trialDebit ? state.trialCreditGrantId : null };
}
export function allocateRefund(state, debit, now) {
  const paid = amount(debit?.paidDebit);
  const trial = debit?.trialGrantId && debit.trialGrantId === state?.trialCreditGrantId &&
    Number.isFinite(now) && now < state.trialCreditExpiresAtMs
    ? Math.min(amount(debit.trialDebit), TRIAL_CREDITS - availableTrial(state, now)) : 0;
  return { paid, trial };
}
