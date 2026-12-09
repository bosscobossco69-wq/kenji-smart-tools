// Pure pricing contract for the proposed paid welcome offer. No Stripe mutations.
export function welcomeAmounts(regularCents, interval = 'yearly') {
 if (!Number.isSafeInteger(regularCents) || regularCents < 500 || regularCents % 5 !== 0) throw new RangeError("Invalid welcome price");
 if (!['monthly','halfyear','yearly'].includes(interval)) throw new RangeError('Invalid welcome interval');
 const firstPeriodCents = interval === 'monthly' ? regularCents : regularCents / 5 * 3;
 return {currency:"usd",experienceCents:300,experienceCredits:300,experienceSeconds:259200,firstPeriodCents,remainingCents:firstPeriodCents-300,renewalCents:regularCents};
}
