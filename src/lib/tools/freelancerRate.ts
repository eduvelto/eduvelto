// Eduvelto — Freelancer Hourly Rate Calculator logic (2 Dec 2026).
//
// Formula: rate = ((goal ÷ (1 − tax) + costs) ÷ (1 − platform fee))
//                  ÷ billable hours per year.
// The goal is the take-home pay wanted AFTER tax; costs are the year's
// business costs (software, internet, equipment); the platform fee is
// grossed up because the platform takes its cut from the quoted rate.
// Day rate = hourly rate × 8.
//
// Verified facts baked in here:
// - Fiverr keeps 20% of every order (seller keeps 80%), including tips.
// - Upwork's freelancer fee is 0–15% per contract, shown before
//   acceptance — the comparison table uses 10% as the mid-range example.
// Pure logic: no React, no network, no storage. Currency conversion
// uses a USER-ENTERED exchange rate only — the tool fetches no rates
// and never calls a rate "live".

/** Fiverr's cut of every order (seller keeps 80%), including tips. */
export const FIVERR_FEE_PERCENT = 20;

/** Upwork's freelancer fee range per contract (shown before acceptance). */
export const UPWORK_FEE_MIN_PERCENT = 0;
export const UPWORK_FEE_MAX_PERCENT = 15;
/** Mid-range Upwork fee used in the comparison table (0–15% range). */
export const UPWORK_TYPICAL_FEE_PERCENT = 10;

/** Hours in a standard working day, for the day-rate figure. */
export const STANDARD_DAY_HOURS = 8;

export type FreelancerCurrency = 'BDT' | 'USD';

export type PlatformId = 'direct' | 'upwork' | 'fiverr';

export interface PlatformPreset {
  id: PlatformId;
  /** Display name (proper noun — same in both languages). */
  name: string;
  /** Platform fee in percent of the quoted rate. */
  feePercent: number;
}

export const PLATFORM_PRESETS: PlatformPreset[] = [
  { id: 'direct', name: 'Direct (no platform)', feePercent: 0 },
  { id: 'upwork', name: 'Upwork', feePercent: UPWORK_TYPICAL_FEE_PERCENT },
  { id: 'fiverr', name: 'Fiverr', feePercent: FIVERR_FEE_PERCENT },
];

export interface FreelancerRateInput {
  /** Take-home pay wanted for the year, AFTER tax. Must be >= 0. */
  annualGoal: number;
  /** Tax rate in percent (0–99). The user enters their own rate. */
  taxRate: number;
  /** Business costs for the year (software, internet, equipment). >= 0. */
  annualCosts: number;
  /** Platform fee in percent of the quoted rate (0–99). */
  platformFee: number;
  /** Billable hours in the year. Must be > 0. */
  billableHoursPerYear: number;
  /** Currency the figures are entered in. */
  currency: FreelancerCurrency;
  /** Annual withdrawal / bank charges, same currency. Optional, default 0. */
  withdrawalFee?: number;
}

export interface PlatformComparisonRow {
  platformId: PlatformId;
  feePercent: number;
  /** Hourly rate to quote on this platform for the same take-home. */
  hourlyRate: number;
  /** Day rate (hourly × 8) on this platform. */
  dayRate: number;
}

export interface FreelancerRateResult {
  /** Hourly rate to quote on the chosen platform. */
  hourlyRate: number;
  /** Day rate (hourly × 8). */
  dayRate: number;
  /** Gross annual billing needed before the platform fee. */
  annualGrossNeeded: number;
  /** Quote for the same take-home: Direct 0% vs Upwork 10% vs Fiverr 20%. */
  comparison: PlatformComparisonRow[];
  currency: FreelancerCurrency;
}

/** Round money to two decimals (half away from zero via Math.round). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateRateInput(input: FreelancerRateInput): void {
  if (!Number.isFinite(input.annualGoal) || input.annualGoal < 0) {
    throw new Error('annualGoal must be a number of 0 or more');
  }
  if (!Number.isFinite(input.taxRate) || input.taxRate < 0 || input.taxRate >= 100) {
    throw new Error('taxRate must be a number from 0 to below 100');
  }
  if (!Number.isFinite(input.annualCosts) || input.annualCosts < 0) {
    throw new Error('annualCosts must be a number of 0 or more');
  }
  if (!Number.isFinite(input.platformFee) || input.platformFee < 0 || input.platformFee >= 100) {
    throw new Error('platformFee must be a number from 0 to below 100');
  }
  if (!Number.isFinite(input.billableHoursPerYear) || input.billableHoursPerYear <= 0) {
    throw new Error('billableHoursPerYear must be a number greater than 0');
  }
  const withdrawalFee = input.withdrawalFee ?? 0;
  if (!Number.isFinite(withdrawalFee) || withdrawalFee < 0) {
    throw new Error('withdrawalFee must be a number of 0 or more');
  }
  if (input.currency !== 'BDT' && input.currency !== 'USD') {
    throw new Error('currency must be BDT or USD');
  }
}

/** Unrounded hourly rate at a given platform fee, from the pre-tax base. */
function hourlyRawAtFee(preTaxBase: number, feePercent: number, billableHours: number): number {
  return preTaxBase / (1 - feePercent / 100) / billableHours;
}

export function calculateRate(input: FreelancerRateInput): FreelancerRateResult {
  validateRateInput(input);
  const withdrawalFee = input.withdrawalFee ?? 0;
  // Gross up the goal for tax, then add the year's costs (incl. withdrawal
  // charges): this is the amount that must be billed before any fee.
  const preTaxBase = input.annualGoal / (1 - input.taxRate / 100) + input.annualCosts + withdrawalFee;
  // Finite inputs can still overflow (huge goal, tax/fee near 100%):
  // never headline an Infinity rate.
  if (!Number.isFinite(preTaxBase)) {
    throw new Error('the amounts are too large to calculate — check the goal, tax and fee');
  }
  const hourlyRaw = hourlyRawAtFee(preTaxBase, input.platformFee, input.billableHoursPerYear);
  const hourlyRate = roundMoney(hourlyRaw);
  const annualGrossNeeded = roundMoney(preTaxBase / (1 - input.platformFee / 100));
  if (!Number.isFinite(hourlyRate) || !Number.isFinite(annualGrossNeeded)) {
    throw new Error('the amounts are too large to calculate — check the goal, tax and fee');
  }
  function comparisonRow(platformId: PlatformId, feePercent: number): PlatformComparisonRow {
    const hourly = roundMoney(hourlyRawAtFee(preTaxBase, feePercent, input.billableHoursPerYear));
    // Day rate = displayed hourly x 8, so the two figures on screen
    // always agree with each other.
    return { platformId, feePercent, hourlyRate: hourly, dayRate: roundMoney(hourly * STANDARD_DAY_HOURS) };
  }
  const comparison: PlatformComparisonRow[] = [
    comparisonRow('direct', 0),
    comparisonRow('upwork', UPWORK_TYPICAL_FEE_PERCENT),
    comparisonRow('fiverr', FIVERR_FEE_PERCENT),
  ];
  return {
    hourlyRate,
    dayRate: roundMoney(hourlyRate * STANDARD_DAY_HOURS),
    annualGrossNeeded,
    comparison,
    currency: input.currency,
  };
}

/**
 * Convert an amount between USD and BDT at a USER-ENTERED rate.
 * `exchangeRate` is how many BDT 1 USD buys (entered by the user —
 * never fetched, never "live").
 */
export function convertCurrency(
  amount: number,
  exchangeRate: number,
  direction: 'USD_TO_BDT' | 'BDT_TO_USD',
): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('amount must be a number of 0 or more');
  }
  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    throw new Error('exchangeRate must be a number greater than 0');
  }
  if (direction !== 'USD_TO_BDT' && direction !== 'BDT_TO_USD') {
    throw new Error('direction must be USD_TO_BDT or BDT_TO_USD');
  }
  const converted = direction === 'USD_TO_BDT'
    ? roundMoney(amount * exchangeRate)
    : roundMoney(amount / exchangeRate);
  if (!Number.isFinite(converted)) {
    throw new Error('the converted amount is too large to calculate');
  }
  return converted;
}
