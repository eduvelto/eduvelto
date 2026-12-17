// Depth-6 slice C (health/life/finance): edge cases for BMR/TDEE,
// body fat, water intake, heart-rate zones, mortgage, inflation and
// the unit converters. Every case below previously returned a
// confident wrong result (Infinity, a mislabelled category, a
// silent blank) instead of an error.
import { describe, expect, it } from 'vitest';
import {
  bmiCategory,
  bodyFatCategory,
  calculateBmr,
  calculateBodyFat,
  calculateBodyFatWithWeight,
  calculateHeartRateZones,
  calculateMacros,
  calculateTdee,
  calculateWaterIntake,
} from '../../tools/bodyMetrics';
import { affordableHomePrice, calculateMortgage } from '../../tools/mortgage';
import { calculateInflation } from '../../tools/financeHealthTools';
import { convertAll, convertLinear, convertTemperature, tableForFamily } from '../../tools/unitConverter';
import { convertPressure } from '../../tools/converterTools';
import { parseLocalizedNumber } from '../../tools/banglaDigits';

describe('BMR / TDEE bounds', () => {
  it('normal hand-check still works', () => {
    expect(calculateBmr({ sex: 'male', weightKg: 70, heightCm: 175, ageYears: 30 })).toBe(1649);
    expect(calculateTdee({ sex: 'male', weightKg: 70, heightCm: 175, ageYears: 30, activity: 'moderate' }).tdee).toBe(2556);
  });
  it('rejects overflow and mm-for-cm typos instead of Infinity kcal', () => {
    expect(() => calculateBmr({ sex: 'male', weightKg: 1e308, heightCm: 175, ageYears: 30 })).toThrow(/weightKg/);
    expect(() => calculateBmr({ sex: 'male', weightKg: 70, heightCm: 1750, ageYears: 30 })).toThrow(/heightCm/);
    expect(() => calculateBmr({ sex: 'female', weightKg: 501, heightCm: 165, ageYears: 30 })).toThrow(/weightKg/);
    expect(() => calculateBmr({ sex: 'male', weightKg: Number.NaN, heightCm: 175, ageYears: 30 })).toThrow();
    expect(() => calculateBmr({ sex: 'male', weightKg: -70, heightCm: 175, ageYears: 30 })).toThrow();
  });
  it('macros reject absurd calorie totals', () => {
    expect(calculateMacros(2000, 'maintain').proteinG).toBe(150);
    expect(() => calculateMacros(1e308, 'maintain')).toThrow(/tdeeKcal/);
  });
});

describe('body fat bounds and categories', () => {
  it('normal hand-check still works', () => {
    expect(calculateBodyFat({ sex: 'male', heightCm: 175, neckCm: 38, waistCm: 85 }).bodyFatPercent).toBe(16.9);
  });
  it('rejects impossible measurements and weights', () => {
    expect(() => calculateBodyFat({ sex: 'male', heightCm: 1750, neckCm: 38, waistCm: 85 })).toThrow(/heightCm/);
    expect(() => calculateBodyFat({ sex: 'male', heightCm: 175, neckCm: 38, waistCm: 1000 })).toThrow(/waistCm/);
    expect(() => calculateBodyFat({ sex: 'female', heightCm: 165, neckCm: 33, waistCm: 75, hipCm: 1000 })).toThrow(/hipCm/);
    expect(() =>
      calculateBodyFatWithWeight({ sex: 'male', heightCm: 175, neckCm: 38, waistCm: 85, weightKg: 1e308 }),
    ).toThrow(/weightKg/);
  });
  it('NaN is never labelled obese', () => {
    expect(() => bodyFatCategory('male', Number.NaN)).toThrow();
    expect(() => bodyFatCategory('female', 100)).toThrow();
    expect(() => bodyFatCategory('other' as never, 20)).toThrow();
    expect(() => bmiCategory(Number.NaN)).toThrow();
    expect(bodyFatCategory('male', 16.9)).toBe('fitness');
  });
});

describe('water intake bounds', () => {
  it('normal hand-check still works (12 ml per exercise minute)', () => {
    expect(calculateWaterIntake({ weightKg: 70, exerciseMinutes: 30, hotClimate: true }).recommendedMl).toBe(3310);
  });
  it('rejects overflow weights and more exercise than a day holds', () => {
    expect(() => calculateWaterIntake({ weightKg: 1e308 })).toThrow(/weightKg/);
    expect(() => calculateWaterIntake({ weightKg: 70, exerciseMinutes: 2000 })).toThrow(/exerciseMinutes/);
    expect(() => calculateWaterIntake({ weightKg: 70, exerciseMinutes: Number.NaN })).toThrow();
  });
});

describe('heart-rate zone bounds', () => {
  it('normal hand-check still works', () => {
    const r = calculateHeartRateZones(30, 60);
    expect(r.maxHr).toBe(190);
    expect(r.zones[1]).toMatchObject({ lowBpm: 138, highBpm: 151 });
  });
  it('rejects ages and resting rates outside the estimate range', () => {
    expect(() => calculateHeartRateZones(200, 60)).toThrow(/ageYears/);
    expect(() => calculateHeartRateZones(30.5, 60)).toThrow(/ageYears/);
    expect(() => calculateHeartRateZones(20, 190)).toThrow(/restingBpm/);
    expect(() => calculateHeartRateZones(30, 10)).toThrow(/restingBpm/);
    expect(() => calculateHeartRateZones(Number.NaN, 60)).toThrow();
  });
});

describe('mortgage bounds', () => {
  const base = { homePrice: 5000000, downPayment: 1000000, annualRatePercent: 9, years: 20 };
  it('normal hand-check still works; full down payment means no loan', () => {
    expect(calculateMortgage(base).emi).toBe(35989.04);
    expect(calculateMortgage({ ...base, downPayment: 5000000 }).emi).toBe(0);
  });
  it('rejects zero price, absurd rate and term', () => {
    expect(() => calculateMortgage({ ...base, homePrice: 0, downPayment: 0 })).toThrow(/homePrice/);
    expect(() => calculateMortgage({ ...base, annualRatePercent: 1e308 })).toThrow(/annualRatePercent/);
    expect(() => calculateMortgage({ ...base, years: 100 })).toThrow(/years/);
    expect(() => calculateMortgage({ ...base, homePrice: Number.NaN })).toThrow();
  });
  it('reverse mode rejects overflow instead of an Infinity home price', () => {
    expect(affordableHomePrice({ monthlyBudget: 35989.04, downPayment: 1000000, annualRatePercent: 9, years: 20 }).maxHomePrice)
      .toBeCloseTo(5000000, 0);
    expect(() =>
      affordableHomePrice({ monthlyBudget: 1e308, downPayment: 1e308, annualRatePercent: 0, years: 20 }),
    ).toThrow();
    expect(() =>
      affordableHomePrice({ monthlyBudget: 36000, downPayment: 0, annualRatePercent: 9, years: 51 }),
    ).toThrow(/years/);
  });
});

describe('inflation overflow', () => {
  it('normal hand-checks still work', () => {
    expect(calculateInflation(10000, 6, 5, 'future')).toEqual({ result: 13382.26, changePercent: 33.82 });
    expect(calculateInflation(10000, 6, 5, 'past')).toEqual({ result: 7472.58, changePercent: -25.27 });
  });
  it('past direction no longer returns 0 / -100% on factor overflow', () => {
    expect(calculateInflation(1000, 100, 10000, 'past')).toBeNull();
    expect(calculateInflation(1000, 100, 201, 'future')).toBeNull();
    expect(calculateInflation(1000, Number.NaN, 5, 'future')).toBeNull();
  });
  it('change percent uses the unrounded result for tiny amounts', () => {
    // 0.001 at 100% for 1 year doubles to 0.002 (displays 0.00):
    // the change is +100%, not the -100% the rounded result gave.
    expect(calculateInflation(0.001, 100, 1, 'future')).toEqual({ result: 0, changePercent: 100 });
  });
});

describe('unit converters', () => {
  it('normal conversions still work', () => {
    expect(convertLinear(1, 'km', 'm', tableForFamily('length'))).toBe(1000);
    expect(convertLinear(1, 'maund', 'kg', tableForFamily('weight'))).toBe(37.3242);
    expect(convertTemperature(100, 'celsius', 'fahrenheit')).toBe(212);
    expect(convertPressure(1, 'atmosphere', 'pascal')).toBe(101325);
  });
  it('negative magnitudes are refused, not converted', () => {
    expect(() => convertLinear(-5, 'km', 'm', tableForFamily('length'))).toThrow(/0 or above/);
    expect(() => convertLinear(-1, 'kg', 'g', tableForFamily('weight'))).toThrow(/0 or above/);
    expect(() => convertAll(-1, 'km', 'length')).toThrow();
    expect(convertPressure(-1, 'atmosphere', 'psi')).toBeNull();
    // Temperature negatives remain valid above absolute zero.
    expect(convertTemperature(-40, 'celsius', 'fahrenheit')).toBe(-40);
  });
  it('overflow results are refused, not Infinity', () => {
    expect(() => convertLinear(1e308, 'km', 'mm', tableForFamily('length'))).toThrow(/too large/);
    expect(() => convertTemperature(1e308, 'celsius', 'fahrenheit')).toThrow(/too large/);
    expect(convertPressure(1e308, 'atmosphere', 'pascal')).toBeNull();
    expect(() => convertLinear(Number.NaN, 'km', 'm', tableForFamily('length'))).toThrow();
  });
  it('Bangla digits parse for every converter input', () => {
    expect(parseLocalizedNumber('২.৫')).toBe(2.5);
    expect(parseLocalizedNumber('৫,০০০')).toBe(5000);
    expect(parseLocalizedNumber('0x10')).toBeNull();
  });
});
