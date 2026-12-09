// Pure pricing calculation; no database writes or live billing activation.
// Rates are integer micro-USD per million tokens, configured per provider/model.
// Credit value is integer micro-USD; multiplier is basis points.
export function quoteUsageCredits(usage, rate, policy) {
  const nonnegative = n => Number.isSafeInteger(n) && n >= 0;
  const positive = n => Number.isSafeInteger(n) && n > 0;
  if (!usage || !nonnegative(usage.inputTokens) || !nonnegative(usage.outputTokens)) return null;
  if (!rate || !nonnegative(rate.inputMicroUsdPerMillion) || !nonnegative(rate.outputMicroUsdPerMillion) ||
      !positive(policy?.creditMicroUsd) || !positive(policy?.multiplierBps) ||
      !positive(policy?.minimumCredits)) return null;
  const cost = BigInt(usage.inputTokens) * BigInt(rate.inputMicroUsdPerMillion) +
    BigInt(usage.outputTokens) * BigInt(rate.outputMicroUsdPerMillion);
  const numerator = cost * BigInt(policy.multiplierBps);
  const denominator = 1000000n * 10000n * BigInt(policy.creditMicroUsd);
  const rounded = (numerator + denominator - 1n) / denominator;
  const credits = rounded > BigInt(policy.minimumCredits) ? rounded : BigInt(policy.minimumCredits);
  if (credits > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(credits);
}

// Split an existing reservation into the final charge and unused credits.
// Trial credits are consumed first, matching allocateDebit.
export function settleReservedCredits(allocation, actualCost) {
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  if (!allocation || !valid(allocation.trialDebit) || !valid(allocation.paidDebit) ||
      !valid(actualCost) || actualCost < 1) return null;
  const reserved = allocation.trialDebit + allocation.paidDebit;
  if (!valid(reserved) || actualCost > reserved ||
      (allocation.trialDebit > 0 && (typeof allocation.trialGrantId !== "string" || !allocation.trialGrantId))) return null;
  const trialDebit = Math.min(allocation.trialDebit, actualCost);
  const paidDebit = actualCost - trialDebit;
  return {
    charge: {trialDebit, paidDebit, trialGrantId: trialDebit ? allocation.trialGrantId : null},
    refund: {trialDebit: allocation.trialDebit - trialDebit, paidDebit: allocation.paidDebit - paidDebit,
      trialGrantId: allocation.trialGrantId || null},
    actualCost, reserved
  };
}

// Compute the largest output allowance within a credit budget, using a
// conservative input-token estimate supplied by the caller.
export function affordableOutputTokens(inputTokens, maximum, budget, rate, policy) {
  if (![inputTokens,maximum,budget].every(Number.isSafeInteger) || inputTokens < 0 || maximum < 1 || budget < 1) return 0;
  const fits = outputTokens => {
    const quote = quoteUsageCredits({inputTokens,outputTokens},rate,policy);
    return quote !== null && quote <= budget;
  };
  if (!fits(0)) return 0;
  let low=0, high=maximum;
  while(low<high){
    const mid=low+Math.ceil((high-low)/2);
    if(fits(mid)) low=mid; else high=mid-1;
  }
  return low;
}
