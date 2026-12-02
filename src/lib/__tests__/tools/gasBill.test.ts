// Gas Bill Calculator — unit tests.
// Every expected value below is hand-computed from the BERC June 2022 rates.
import { describe, it, expect } from 'vitest';
import {
  DEFAULT_GAS_RATES,
  DOUBLE_BURNER_MONTHLY_BDT,
  METERED_RATE_PER_M3_BDT,
  SINGLE_BURNER_MONTHLY_BDT,
  breakEvenM3,
  compareGasBill,
  fixedBill,
  meteredBill,
  prepaidDailyCost,
  prepaidDaysRemaining,
} from '../../tools/gasBill';

describe('default BERC rates', () => {
  it('double ৳1,080, single ৳990, metered ৳18 per m³', () => {
    expect(DOUBLE_BURNER_MONTHLY_BDT).toBe(1080);
    expect(SINGLE_BURNER_MONTHLY_BDT).toBe(990);
    expect(METERED_RATE_PER_M3_BDT).toBe(18);
    expect(DEFAULT_GAS_RATES).toEqual({
      doubleBurnerMonthly: 1080,
      singleBurnerMonthly: 990,
      meteredRatePerM3: 18,
    });
  });
});

describe('fixedBill', () => {
  it('double burner is ৳1,080 and single burner is ৳990', () => {
    expect(fixedBill('double')).toBe(1080);
    expect(fixedBill('single')).toBe(990);
  });

  it('uses edited rates when given', () => {
    expect(fixedBill('double', { ...DEFAULT_GAS_RATES, doubleBurnerMonthly: 1200 })).toBe(1200);
  });
});

describe('meteredBill', () => {
  it('70 m³ at ৳18 is ৳1,260', () => {
    expect(meteredBill(70)).toBe(1260);
  });

  it('zero use costs zero', () => {
    expect(meteredBill(0)).toBe(0);
  });

  it('rejects negative use', () => {
    expect(() => meteredBill(-1)).toThrow(/cubicMetres/);
  });
});

describe('breakEvenM3', () => {
  it('double burner breaks even at 60 m³, single at 55 m³', () => {
    // 1,080 ÷ 18 = 60; 990 ÷ 18 = 55.
    expect(breakEvenM3('double')).toBe(60);
    expect(breakEvenM3('single')).toBe(55);
  });
});

describe('compareGasBill', () => {
  it('at 70 m³ a double-burner fixed bill is cheaper than metered', () => {
    // Fixed 1,080 vs metered 1,260.
    const c = compareGasBill('double', 70);
    expect(c.fixed).toBe(1080);
    expect(c.metered).toBe(1260);
    expect(c.cheaper).toBe('fixed');
    expect(c.breakEvenM3).toBe(60);
  });

  it('at 30 m³ metered is cheaper than the fixed bill', () => {
    // Fixed 1,080 vs metered 540.
    const c = compareGasBill('double', 30);
    expect(c.metered).toBe(540);
    expect(c.cheaper).toBe('metered');
  });

  it('at exactly the break-even use both cost the same', () => {
    expect(compareGasBill('double', 60).cheaper).toBe('same');
  });
});

describe('prepaid meter', () => {
  it('৳900 top-up at 2 m³/day lasts 25 days', () => {
    // Daily cost 2 × 18 = ৳36; 900 ÷ 36 = 25.
    expect(prepaidDaysRemaining(900, 2)).toBe(25);
    expect(prepaidDailyCost(2)).toBe(36);
  });

  it('৳500 top-up at 1 m³/day lasts about 27.8 days', () => {
    // 500 ÷ 18 = 27.777... -> 27.8.
    expect(prepaidDaysRemaining(500, 1)).toBe(27.8);
  });

  it('rejects zero daily use', () => {
    expect(() => prepaidDaysRemaining(500, 0)).toThrow(/dailyM3/);
  });
});
