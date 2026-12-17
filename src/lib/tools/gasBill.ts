// Eduvelto — Gas Bill Calculator logic (2 Dec 2026).
//
// Monthly gas-bill estimate on Titas rates. The rates are EDITABLE on
// the page (the user can update them if BERC changes them) — the
// constants below are only the defaults.
//
// Verified facts baked in here (defaults):
// - BERC tariff order, June 2022 — still the rate in force per Nov 2026
//   checks: double burner ৳1,080/month fixed, single burner ৳990/month
//   fixed, metered / prepaid ৳18 per cubic metre.
// - Break-even use: double burner 1,080 ÷ 18 = 60 m³, single burner
//   990 ÷ 18 = 55 m³ — below that, the fixed bill is cheaper than
//   metered; above it, metered costs more.
// - Source note (shown on the page): estimate, not an official Titas
//   bill — rates per BERC June 2022, confirm with your gas company.
// Pure logic: no React, no network, no storage.

/** Default fixed monthly bill, double burner (BERC June 2022). */
export const DOUBLE_BURNER_MONTHLY_BDT = 1080;
/** Default fixed monthly bill, single burner (BERC June 2022). */
export const SINGLE_BURNER_MONTHLY_BDT = 990;
/** Default metered / prepaid rate per cubic metre (BERC June 2022). */
export const METERED_RATE_PER_M3_BDT = 18;

export type BurnerType = 'double' | 'single';

export interface GasRates {
  /** Fixed monthly bill, double burner. */
  doubleBurnerMonthly: number;
  /** Fixed monthly bill, single burner. */
  singleBurnerMonthly: number;
  /** Metered / prepaid rate per cubic metre. */
  meteredRatePerM3: number;
}

export const DEFAULT_GAS_RATES: GasRates = {
  doubleBurnerMonthly: DOUBLE_BURNER_MONTHLY_BDT,
  singleBurnerMonthly: SINGLE_BURNER_MONTHLY_BDT,
  meteredRatePerM3: METERED_RATE_PER_M3_BDT,
};

function validateBurner(burner: BurnerType): void {
  if (burner !== 'double' && burner !== 'single') {
    throw new Error('burner must be double or single');
  }
}

function finiteResult(value: number): number {
  if (!Number.isFinite(value)) throw new Error('result is too large to show exactly');
  return value;
}

function validateRates(rates: GasRates): void {
  if (!Number.isFinite(rates.doubleBurnerMonthly) || rates.doubleBurnerMonthly < 0) {
    throw new Error('doubleBurnerMonthly must be a number of 0 or more');
  }
  if (!Number.isFinite(rates.singleBurnerMonthly) || rates.singleBurnerMonthly < 0) {
    throw new Error('singleBurnerMonthly must be a number of 0 or more');
  }
  if (!Number.isFinite(rates.meteredRatePerM3) || rates.meteredRatePerM3 <= 0) {
    throw new Error('meteredRatePerM3 must be a number greater than 0');
  }
}

/** Fixed monthly bill for a burner type. Hand-check: double → ৳1,080. */
export function fixedBill(burner: BurnerType, rates: GasRates = DEFAULT_GAS_RATES): number {
  validateBurner(burner);
  validateRates(rates);
  return burner === 'double' ? rates.doubleBurnerMonthly : rates.singleBurnerMonthly;
}

/** Metered bill for a month's use. Hand-check: 70 m³ × ৳18 = ৳1,260. */
export function meteredBill(cubicMetres: number, rates: GasRates = DEFAULT_GAS_RATES): number {
  validateRates(rates);
  if (!Number.isFinite(cubicMetres) || cubicMetres < 0) {
    throw new Error('cubicMetres must be a number of 0 or more');
  }
  return finiteResult(Math.round((cubicMetres * rates.meteredRatePerM3 + Number.EPSILON) * 100) / 100);
}

/**
 * Break-even use in m³ — the monthly use at which the metered bill
 * equals the fixed bill. Hand-check: double 1,080 ÷ 18 = 60 m³;
 * single 990 ÷ 18 = 55 m³.
 */
export function breakEvenM3(burner: BurnerType, rates: GasRates = DEFAULT_GAS_RATES): number {
  validateRates(rates);
  const fixed = fixedBill(burner, rates);
  return finiteResult(Math.round((fixed / rates.meteredRatePerM3 + Number.EPSILON) * 100) / 100);
}

export interface GasComparison {
  burner: BurnerType;
  fixed: number;
  metered: number;
  /** Which way of billing costs less at this use. */
  cheaper: 'fixed' | 'metered' | 'same';
  breakEvenM3: number;
}

/** Fixed vs metered bill side by side for a month's use. */
export function compareGasBill(
  burner: BurnerType,
  cubicMetres: number,
  rates: GasRates = DEFAULT_GAS_RATES,
): GasComparison {
  const fixed = fixedBill(burner, rates);
  const metered = meteredBill(cubicMetres, rates);
  const cheaper: GasComparison['cheaper'] = fixed < metered ? 'fixed' : metered < fixed ? 'metered' : 'same';
  return { burner, fixed, metered, cheaper, breakEvenM3: breakEvenM3(burner, rates) };
}

/**
 * Prepaid meter: how many days a top-up lasts at a daily use.
 * Hand-check: ৳900 top-up at 2 m³/day × ৳18 = ৳36/day → 25 days.
 */
export function prepaidDaysRemaining(topUpBdt: number, dailyM3: number, rates: GasRates = DEFAULT_GAS_RATES): number {
  validateRates(rates);
  if (!Number.isFinite(topUpBdt) || topUpBdt < 0) {
    throw new Error('topUpBdt must be a number of 0 or more');
  }
  if (!Number.isFinite(dailyM3) || dailyM3 <= 0) {
    throw new Error('dailyM3 must be a number greater than 0');
  }
  const dailyCost = dailyM3 * rates.meteredRatePerM3;
  return finiteResult(Math.round((topUpBdt / dailyCost + Number.EPSILON) * 10) / 10);
}

/** Daily prepaid cost at a daily use. Hand-check: 2 m³/day → ৳36/day. */
export function prepaidDailyCost(dailyM3: number, rates: GasRates = DEFAULT_GAS_RATES): number {
  validateRates(rates);
  if (!Number.isFinite(dailyM3) || dailyM3 < 0) {
    throw new Error('dailyM3 must be a number of 0 or more');
  }
  return finiteResult(Math.round((dailyM3 * rates.meteredRatePerM3 + Number.EPSILON) * 100) / 100);
}
