// Depth batch 4, Slice C — edge-case regressions for the Age, BMI,
// Compound/Simple Interest, Discount/VAT/Profit, Electricity Bill and
// Zakat calculators. Every case below was first reproduced by running
// the engine before the fix (Infinity/NaN results, rolled-over dates,
// a wrong guide example, margin shown as 0% at a 0 selling price...).
import { describe, it, expect } from 'vitest';
import { calculateAge } from '../../tools/ageEngine';
import { calculateSimpleInterest } from '../../lifeCalculators';
import { calculateBmi, weightForBmi, parseHeightInput } from '../../tools/bmi';
import { calculateCompoundInterest } from '../../tools/compoundInterest';
import { calculateDiscount, calculateVat, calculateProfit } from '../../tools/discountVatProfit';
import { calculateElectricityBill, DEFAULT_TARIFF } from '../../tools/electricityBill';
import { calculateZakat } from '../../tools/zakat';
import { parseLocalizedNumber } from '../../tools/banglaDigits';
import { TOOL_GUIDE_SECTIONS } from '../../toolsGuides';

describe('age engine edge cases', () => {
  it('rejects non-existent calendar dates instead of rolling them over', () => {
    // Date('2026-02-31') silently becomes 3 Mar; 2023 is not a leap year.
    expect(() => calculateAge('2026-02-31', new Date(2026, 11, 17))).toThrow(/Invalid/);
    expect(() => calculateAge('2023-02-29', new Date(2026, 11, 17))).toThrow(/Invalid/);
    expect(() => calculateAge('2026-04-31', new Date(2026, 11, 17))).toThrow(/Invalid/);
  });

  it('accepts a real leap day', () => {
    expect(calculateAge('2024-02-29', new Date(2026, 1, 28))).toEqual(
      expect.objectContaining({ years: 1, months: 11, days: 30 }),
    );
  });

  it('guide example matches the engine: 2000-01-01 at 2026-11-27', () => {
    const age = calculateAge('2000-01-01', new Date(2026, 10, 27));
    expect(age).toEqual({ years: 26, months: 10, days: 26, totalDays: 9827 });
    expect(age.years * 12 + age.months).toBe(322);
    const guide = TOOL_GUIDE_SECTIONS['age-calculator'];
    expect(guide.en.example).toContain('9,827');
    expect(guide.bn.example).toContain('৯,৮২৭');
  });
});

describe('BMI edge cases', () => {
  it('rejects implausible weight/height instead of a confident category', () => {
    expect(() => calculateBmi({ weightKg: 10000, heightCm: 175 })).toThrow(/weightKg/);
    expect(() => calculateBmi({ weightKg: 70, heightCm: 1750 })).toThrow(/heightCm/);
    expect(() => calculateBmi({ weightKg: 0, heightCm: 175 })).toThrow(/weightKg/);
    expect(() => calculateBmi({ weightKg: Number.NaN, heightCm: 175 })).toThrow();
  });

  it('reverse weight never returns Infinity', () => {
    expect(() => weightForBmi(1e308, 175)).toThrow(/too large/);
    expect(weightForBmi(22, 175)).toBe(67.4);
  });

  it('height input accepts Bangla digits and thousand separators', () => {
    expect(parseHeightInput('cm', '১৭৫', '', '')).toEqual({ heightCm: 175, invalid: false });
    expect(parseHeightInput('feet', '', '৫', '৯')).toEqual({ heightCm: 175.26, invalid: false });
    expect(parseHeightInput('cm', '-৫', '', '').invalid).toBe(true);
  });
});

describe('interest edge cases', () => {
  it('simple interest: fractional time, zero rate, invalid inputs', () => {
    expect(calculateSimpleInterest(10000, 10.5, 1.5)).toEqual({
      interest: 1575,
      maturityAmount: 11575,
    });
    expect(calculateSimpleInterest(10000, 0, 2)).toEqual({ interest: 0, maturityAmount: 10000 });
    expect(calculateSimpleInterest(10000, -1, 2)).toBeNull();
    expect(calculateSimpleInterest(0, 10, 2)).toBeNull();
    expect(calculateSimpleInterest(1e308, 100, 100)).toBeNull();
  });

  it('compound: guide example and fractional-year months', () => {
    // 100,000 at 8% for 10 years, monthly, no contribution.
    const r = calculateCompoundInterest({
      principal: 100000,
      monthlyContribution: 0,
      annualRatePercent: 8,
      years: 10,
    });
    expect(r.futureValue).toBe(221964.02);
    expect(r.months).toBe(120);
    // 10.04 years rounds to 120 monthly deposits, same future value.
    expect(
      calculateCompoundInterest({
        principal: 100000,
        monthlyContribution: 0,
        annualRatePercent: 8,
        years: 10.04,
      }).months,
    ).toBe(120);
    expect(() =>
      calculateCompoundInterest({
        principal: -1,
        monthlyContribution: 0,
        annualRatePercent: 8,
        years: 10,
      }),
    ).toThrow();
  });

  it('Bangla-digit amounts parse like Latin digits', () => {
    expect(parseLocalizedNumber('১,০০,০০০')).toBe(100000);
    expect(parseLocalizedNumber('১০.৫')).toBe(10.5);
    expect(parseLocalizedNumber('-৫')).toBe(-5);
    expect(parseLocalizedNumber('abc')).toBeNull();
  });
});

describe('discount / VAT / profit edge cases', () => {
  it('margin is null (undefined) at a 0 selling price, not 0%', () => {
    expect(calculateProfit({ costPrice: 800, sellingPrice: 0 })).toEqual({
      profit: -800,
      profitMarginPercent: null,
      markupPercent: -100,
    });
    expect(calculateProfit({ costPrice: 0, sellingPrice: 0 })).toEqual({
      profit: 0,
      profitMarginPercent: null,
      markupPercent: null,
    });
    expect(calculateProfit({ costPrice: 0, sellingPrice: 1000 }).profitMarginPercent).toBe(100);
  });

  it('huge inputs throw instead of returning Infinity', () => {
    expect(() => calculateDiscount({ originalPrice: 1e308, discountPercent: 100 })).toThrow(
      /too large/,
    );
    expect(() => calculateVat({ price: 1000, vatPercent: 1e308, vatIncluded: false })).toThrow(
      /too large/,
    );
    expect(() => calculateProfit({ costPrice: 1e308, sellingPrice: 0.01 })).toThrow(/too large/);
  });

  it('guide examples still hold', () => {
    expect(calculateDiscount({ originalPrice: 2000, discountPercent: 25 })).toEqual({
      discountAmount: 500,
      finalPrice: 1500,
    });
    expect(calculateVat({ price: 1150, vatPercent: 15, vatIncluded: true })).toEqual({
      vatAmount: 150,
      priceExVat: 1000,
      priceIncVat: 1150,
    });
  });
});

describe('electricity bill edge cases (rates unchanged)', () => {
  it('lifeline cliff: 50 units vs 51 units', () => {
    const at50 = calculateElectricityBill(50, 1, DEFAULT_TARIFF);
    expect(at50.lifelineApplied).toBe(true);
    expect(at50.energyCharge).toBe(231.5);
    expect(at50.total).toBe(287.18);
    const at51 = calculateElectricityBill(51, 1, DEFAULT_TARIFF);
    expect(at51.lifelineApplied).toBe(false);
    expect(at51.energyCharge).toBe(268.26);
    expect(at51.total).toBe(325.77);
  });

  it('zero units still charges demand + VAT, average 0', () => {
    const r = calculateElectricityBill(0, 1, DEFAULT_TARIFF);
    expect(r.energyCharge).toBe(0);
    expect(r.total).toBe(44.1);
    expect(r.averagePerUnit).toBe(0);
  });

  it('huge units throw instead of an Infinity bill', () => {
    expect(() => calculateElectricityBill(1e308, 1, DEFAULT_TARIFF)).toThrow(/too large/);
    expect(() => calculateElectricityBill(-1, 1, DEFAULT_TARIFF)).toThrow();
    expect(() =>
      calculateElectricityBill(200, 1, { ...DEFAULT_TARIFF, vatPercent: 101 }),
    ).toThrow(/vatPercent/);
  });

  it('guide example: 200 units, 1 kW -> ৳1,573.95', () => {
    expect(calculateElectricityBill(200, 1, DEFAULT_TARIFF).total).toBe(1573.95);
  });
});

describe('zakat edge cases (rulings unchanged)', () => {
  const cashOnly = {
    cash: 1000000,
    goldGrams: 0,
    silverGrams: 0,
    businessGoodsValue: 0,
    debts: 0,
    goldPricePerGram: 8000,
    silverPricePerGram: 0,
    nisabBasis: 'gold' as const,
  };

  it('cash-only wealth on the gold basis needs no silver price', () => {
    const r = calculateZakat(cashOnly);
    expect(r.nisab).toBe(680000);
    expect(r.zakat).toBe(25000);
    expect(r.due).toBe(true);
  });

  it('a needed price is still required and cannot be negative', () => {
    expect(() => calculateZakat({ ...cashOnly, goldPricePerGram: 0 })).toThrow(/goldPricePerGram/);
    expect(() => calculateZakat({ ...cashOnly, silverGrams: 10 })).toThrow(/silverPricePerGram/);
    expect(() => calculateZakat({ ...cashOnly, silverPricePerGram: -1 })).toThrow(
      /silverPricePerGram/,
    );
  });

  it('shortfall and metal values are reported', () => {
    const r = calculateZakat({
      cash: 100000,
      goldGrams: 10,
      silverGrams: 100,
      businessGoodsValue: 50000,
      debts: 20000,
      goldPricePerGram: 8000,
      silverPricePerGram: 120,
      nisabBasis: 'gold',
    });
    expect(r.goldValue).toBe(80000);
    expect(r.silverValue).toBe(12000);
    expect(r.shortfall).toBe(458000);
  });

  it('huge inputs throw instead of Infinity zakat', () => {
    expect(() =>
      calculateZakat({ ...cashOnly, cash: 1e308, goldGrams: 1e308 }),
    ).toThrow(/too large/);
  });
});
