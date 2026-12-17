// Eduvelto — Freelance Platform Fee Calculator
// (slug: freelance-platform-fee-calculator).
//
// What a freelancer actually keeps from an order after the
// platform's cut and the withdrawal fee, in USD and in taka at a
// rate the user enters (rates change, so none is hardcoded), plus
// the price to charge when a target take-home amount is given.
// Preset fee percentages live in the UI and stay editable: Fiverr
// takes a flat 20% of every order; Upwork's freelancer service
// fee is set per contract (0–15% for new contracts since May
// 2025), so the user enters the rate shown on their own contract.
// Pure calculation, nothing stored.

export interface FreelanceFeeInput {
  /** Order / contract amount in USD. */
  grossUsd: number;
  /** Platform fee percentage (0–90). */
  feePercent: number;
  /** Withdrawal fee in USD (flat, per withdrawal). */
  withdrawalFeeUsd: number;
  /** Taka per 1 USD, entered by the user. */
  usdToBdt: number;
  /** Optional take-home target in USD (after fee + withdrawal). */
  targetNetUsd: number;
}

export interface FreelanceFeeResult {
  platformFeeUsd: number;
  netAfterFeeUsd: number;
  netUsd: number;
  netBdt: number;
  /** Share of the gross amount the freelancer finally keeps, %. */
  keepPercent: number;
  /** Price to charge to take home targetNetUsd; null if no target. */
  chargeForTargetUsd: number | null;
}

function check(name: string, value: number, max: number): void {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new Error(`${name} out of range`);
  }
}

export function calculateFreelanceFee(input: FreelanceFeeInput): FreelanceFeeResult {
  check('grossUsd', input.grossUsd, 10_000_000);
  check('feePercent', input.feePercent, 90);
  check('withdrawalFeeUsd', input.withdrawalFeeUsd, 100_000);
  check('targetNetUsd', input.targetNetUsd, 10_000_000);
  if (!Number.isFinite(input.usdToBdt) || input.usdToBdt <= 0 || input.usdToBdt > 100_000) {
    throw new Error('usdToBdt out of range');
  }
  if (input.grossUsd <= 0) throw new Error('grossUsd must be above zero');

  const round2 = (v: number): number => Math.round(v * 100) / 100;
  const platformFeeUsd = round2((input.grossUsd * input.feePercent) / 100);
  const netAfterFeeUsd = round2(input.grossUsd - platformFeeUsd);
  if (input.withdrawalFeeUsd > netAfterFeeUsd) {
    throw new Error('withdrawalFeeUsd exceeds the amount left after the platform fee');
  }
  const netUsd = round2(netAfterFeeUsd - input.withdrawalFeeUsd);
  const netBdt = round2(netUsd * input.usdToBdt);
  const keepPercent = round2((netUsd / input.grossUsd) * 100);
  // Round the charge UP to the cent: rounding to nearest can price it
  // a cent low, so the take-home would land just under the target.
  const chargeForTargetUsd =
    input.targetNetUsd > 0
      ? Math.ceil(((input.targetNetUsd + input.withdrawalFeeUsd) / (1 - input.feePercent / 100)) * 100) / 100
      : null;

  return {
    platformFeeUsd,
    netAfterFeeUsd,
    netUsd,
    netBdt,
    keepPercent,
    chargeForTargetUsd,
  };
}
