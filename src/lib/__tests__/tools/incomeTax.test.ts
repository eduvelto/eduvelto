// Income tax calculator — unit tests. Every expected value is
// hand-computed against the default slabs in src/lib/tools/incomeTax.ts.
// The slabs are editable data; these tests pin the DEFAULTS only.
import { describe, it, expect } from 'vitest';
import { calculateIncomeTax, DEFAULT_BD_TAX_SLABS_2026_27 } from '../../tools/incomeTax';

describe('calculateIncomeTax (default slabs)', () => {
  it('600,000 income -> tax 22,500 (AY 2026-27 slabs)', () => {
    // 375,000 at 0% = 0; remaining 225,000 at 10% = 22,500.
    const r = calculateIncomeTax({ annualIncome: 600000, slabs: DEFAULT_BD_TAX_SLABS_2026_27 });
    expect(r.tax).toBe(22500);
    expect(r.monthlyTax).toBe(1875);
    expect(r.effectiveRatePercent).toBe(3.75);
    expect(r.taxableIncome).toBe(225000);
    expect(r.breakdown[0]).toEqual({ upTo: 375000, ratePercent: 0, taxableInSlab: 375000, taxInSlab: 0 });
    expect(r.breakdown[1]).toEqual({ upTo: 675000, ratePercent: 10, taxableInSlab: 225000, taxInSlab: 22500 });
    expect(r.breakdown[2]).toEqual({ upTo: 1075000, ratePercent: 15, taxableInSlab: 0, taxInSlab: 0 });
  });

  it('300,000 income -> no tax (inside the tax-free slab)', () => {
    const r = calculateIncomeTax({ annualIncome: 300000, slabs: DEFAULT_BD_TAX_SLABS_2026_27 });
    expect(r.tax).toBe(0);
    expect(r.effectiveRatePercent).toBe(0);
    expect(r.taxableIncome).toBe(0);
  });

  it('2,000,000 income -> tax 296,250', () => {
    // 0 + 30,000 + 60,000 + 100,000 + 106,250 (425,000 at 25%
    // above 1,575,000) = 296,250.
    const r = calculateIncomeTax({ annualIncome: 2000000, slabs: DEFAULT_BD_TAX_SLABS_2026_27 });
    expect(r.tax).toBe(296250);
    expect(r.monthlyTax).toBe(24687.5);
    expect(r.effectiveRatePercent).toBe(14.81);
  });

  it('custom slabs are honoured (editable data)', () => {
    const r = calculateIncomeTax({
      annualIncome: 500000,
      slabs: [
        { upTo: 400000, ratePercent: 0 },
        { upTo: null, ratePercent: 10 },
      ],
    });
    expect(r.tax).toBe(10000);
  });

  it('rejects unsorted slabs and rates above 100', () => {
    expect(() =>
      calculateIncomeTax({
        annualIncome: 500000,
        slabs: [
          { upTo: 450000, ratePercent: 5 },
          { upTo: 350000, ratePercent: 0 },
        ],
      }),
    ).toThrow(/upTo/);
    expect(() =>
      calculateIncomeTax({ annualIncome: 500000, slabs: [{ upTo: null, ratePercent: 101 }] }),
    ).toThrow(/ratePercent/);
  });
});
