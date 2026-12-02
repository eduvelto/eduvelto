// Freelancer Hourly Rate Calculator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  FIVERR_FEE_PERCENT,
  PLATFORM_PRESETS,
  STANDARD_DAY_HOURS,
  UPWORK_FEE_MAX_PERCENT,
  UPWORK_FEE_MIN_PERCENT,
  UPWORK_TYPICAL_FEE_PERCENT,
  calculateRate,
  convertCurrency,
} from '../../tools/freelancerRate';

describe('calculateRate — worked example from the spec', () => {
  it('$50,000 take-home, $3,000 costs, 25% tax, 10% fee, 1,150 hrs -> $67.31/hr', () => {
    // (50000 ÷ 0.75 + 3000) ÷ 0.9 ÷ 1150
    // = (66,666.67 + 3,000) ÷ 0.9 ÷ 1150
    // = 69,666.67 ÷ 0.9 ÷ 1150 = 77,407.41 ÷ 1150 = 67.31.
    const r = calculateRate({
      annualGoal: 50000,
      taxRate: 25,
      annualCosts: 3000,
      platformFee: 10,
      billableHoursPerYear: 1150,
      currency: 'USD',
    });
    expect(r.hourlyRate).toBe(67.31);
    // Day rate = 67.31 × 8 = 538.48.
    expect(r.dayRate).toBe(538.48);
    // Gross annual billing before the fee = 69,666.67 ÷ 0.9 = 77,407.41.
    expect(r.annualGrossNeeded).toBe(77407.41);
    expect(r.currency).toBe('USD');
  });

  it('comparison table: Direct 0% vs Upwork 10% vs Fiverr 20% for the same take-home', () => {
    // Pre-tax base is the same 69,666.67 in every row.
    // Direct: 69,666.67 ÷ 1.00 ÷ 1150 = 60.58.
    // Upwork: 69,666.67 ÷ 0.90 ÷ 1150 = 67.31.
    // Fiverr: 69,666.67 ÷ 0.80 ÷ 1150 = 75.72.
    const r = calculateRate({
      annualGoal: 50000,
      taxRate: 25,
      annualCosts: 3000,
      platformFee: 10,
      billableHoursPerYear: 1150,
      currency: 'USD',
    });
    expect(r.comparison).toHaveLength(3);
    expect(r.comparison[0]).toEqual({ platformId: 'direct', feePercent: 0, hourlyRate: 60.58, dayRate: 484.64 });
    expect(r.comparison[1]).toEqual({ platformId: 'upwork', feePercent: 10, hourlyRate: 67.31, dayRate: 538.48 });
    expect(r.comparison[2]).toEqual({ platformId: 'fiverr', feePercent: 20, hourlyRate: 75.72, dayRate: 605.76 });
  });

  it('BDT example: ৳12,00,000 take-home, ৳60,000 costs, 10% tax, 20% Fiverr fee, 1,000 hrs', () => {
    // (12,00,000 ÷ 0.9 + 60,000) ÷ 0.8 ÷ 1000
    // = (13,33,333.33 + 60,000) ÷ 0.8 ÷ 1000
    // = 13,93,333.33 ÷ 0.8 ÷ 1000 = 17,41,666.67 ÷ 1000 = 1,741.67/hr.
    // Day rate = 1,741.67 × 8 = 13,933.36.
    const r = calculateRate({
      annualGoal: 1200000,
      taxRate: 10,
      annualCosts: 60000,
      platformFee: 20,
      billableHoursPerYear: 1000,
      currency: 'BDT',
    });
    expect(r.hourlyRate).toBe(1741.67);
    expect(r.dayRate).toBe(13933.36);
    expect(r.annualGrossNeeded).toBe(1741666.67);
  });

  it('zero fee quotes the pre-tax base directly', () => {
    // (50000 ÷ 0.75 + 3000) ÷ 1.0 ÷ 1150 = 69,666.67 ÷ 1150 = 60.58.
    const r = calculateRate({
      annualGoal: 50000,
      taxRate: 25,
      annualCosts: 3000,
      platformFee: 0,
      billableHoursPerYear: 1150,
      currency: 'USD',
    });
    expect(r.hourlyRate).toBe(60.58);
  });

  it('zero goal and zero costs quote zero', () => {
    const r = calculateRate({
      annualGoal: 0,
      taxRate: 25,
      annualCosts: 0,
      platformFee: 10,
      billableHoursPerYear: 1150,
      currency: 'USD',
    });
    expect(r.hourlyRate).toBe(0);
    expect(r.dayRate).toBe(0);
    expect(r.annualGrossNeeded).toBe(0);
  });

  it('annual withdrawal charges are added to the costs', () => {
    // Same as the worked example but with $500/year withdrawal charges:
    // (50000 ÷ 0.75 + 3000 + 500) ÷ 0.9 ÷ 1150
    // = 70,166.67 ÷ 0.9 ÷ 1150 = 77,962.96 ÷ 1150 = 67.79.
    const r = calculateRate({
      annualGoal: 50000,
      taxRate: 25,
      annualCosts: 3000,
      platformFee: 10,
      billableHoursPerYear: 1150,
      currency: 'USD',
      withdrawalFee: 500,
    });
    expect(r.hourlyRate).toBe(67.79);
  });

  it('fewer billable hours means a higher rate', () => {
    // Same inputs as the worked example but 575 hrs (half): 67.31 × 2 = 134.62.
    // (69,666.67 ÷ 0.9) ÷ 575 = 77,407.41 ÷ 575 = 134.62.
    const r = calculateRate({
      annualGoal: 50000,
      taxRate: 25,
      annualCosts: 3000,
      platformFee: 10,
      billableHoursPerYear: 575,
      currency: 'USD',
    });
    expect(r.hourlyRate).toBe(134.62);
  });
});

describe('platform constants and presets', () => {
  it('Fiverr keeps 20%, Upwork charges 0–15% (10% used as the typical example)', () => {
    expect(FIVERR_FEE_PERCENT).toBe(20);
    expect(UPWORK_FEE_MIN_PERCENT).toBe(0);
    expect(UPWORK_FEE_MAX_PERCENT).toBe(15);
    expect(UPWORK_TYPICAL_FEE_PERCENT).toBe(10);
    expect(STANDARD_DAY_HOURS).toBe(8);
  });

  it('presets cover Direct 0%, Upwork 10%, Fiverr 20%', () => {
    expect(PLATFORM_PRESETS).toEqual([
      { id: 'direct', name: 'Direct (no platform)', feePercent: 0 },
      { id: 'upwork', name: 'Upwork', feePercent: 10 },
      { id: 'fiverr', name: 'Fiverr', feePercent: 20 },
    ]);
  });
});

describe('convertCurrency (user-entered rate only)', () => {
  it('$67.31 at 121.50 BDT per USD -> ৳8,178.17', () => {
    // 67.31 × 121.50 = 8,178.165 -> 8,178.17.
    expect(convertCurrency(67.31, 121.5, 'USD_TO_BDT')).toBe(8178.17);
  });

  it('৳8,178.17 at 121.50 BDT per USD -> $67.31', () => {
    // 8,178.17 ÷ 121.50 = 67.3096... -> 67.31.
    expect(convertCurrency(8178.17, 121.5, 'BDT_TO_USD')).toBe(67.31);
  });

  it('rejects a rate of 0 or below and a negative amount', () => {
    expect(() => convertCurrency(100, 0, 'USD_TO_BDT')).toThrow(/exchangeRate/);
    expect(() => convertCurrency(100, -5, 'USD_TO_BDT')).toThrow(/exchangeRate/);
    expect(() => convertCurrency(-1, 121.5, 'USD_TO_BDT')).toThrow(/amount/);
  });
});

describe('calculateRate validation', () => {
  const base = {
    annualGoal: 50000,
    taxRate: 25,
    annualCosts: 3000,
    platformFee: 10,
    billableHoursPerYear: 1150,
    currency: 'USD' as const,
  };

  it('rejects a 100% tax rate (division by zero) and a 100% platform fee', () => {
    expect(() => calculateRate({ ...base, taxRate: 100 })).toThrow(/taxRate/);
    expect(() => calculateRate({ ...base, platformFee: 100 })).toThrow(/platformFee/);
  });

  it('rejects negative goal, costs, fee or withdrawal fee, and zero billable hours', () => {
    expect(() => calculateRate({ ...base, annualGoal: -1 })).toThrow(/annualGoal/);
    expect(() => calculateRate({ ...base, annualCosts: -1 })).toThrow(/annualCosts/);
    expect(() => calculateRate({ ...base, taxRate: -1 })).toThrow(/taxRate/);
    expect(() => calculateRate({ ...base, platformFee: -1 })).toThrow(/platformFee/);
    expect(() => calculateRate({ ...base, billableHoursPerYear: 0 })).toThrow(/billableHoursPerYear/);
    expect(() => calculateRate({ ...base, withdrawalFee: -10 })).toThrow(/withdrawalFee/);
  });
});
