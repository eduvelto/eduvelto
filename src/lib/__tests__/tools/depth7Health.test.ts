import { describe, expect, it } from 'vitest';
import { planRetirement } from '../../tools/retirementSavings';
import { calculateDueDate, calculateOvulation, bedtimesForWake, parseClockTime } from '../../tools/healthDates';
import { idealWeight } from '../../tools/idealWeight';
import { calculateMacros, calculateTdee } from '../../tools/bodyMetrics';
import { convertCooking, convertShoeSize, clothingSizeRow } from '../../tools/converterTools';
import { parseLocalizedNumber } from '../../tools/banglaDigits';

describe('depth7 health slice', () => {
  it('retirement rejects fractional ages instead of fractional-year table', () => {
    expect(() => planRetirement({ currentAge: 30.5, retirementAge: 60, currentSavings: 0, monthlyContribution: 1000, annualRatePercent: 8 })).toThrow();
    expect(() => planRetirement({ currentAge: 30, retirementAge: 60.5, currentSavings: 0, monthlyContribution: 1000, annualRatePercent: 8 })).toThrow();
    const ok = planRetirement({ currentAge: 30, retirementAge: 60, currentSavings: 200000, monthlyContribution: 5000, annualRatePercent: 8 });
    expect(ok.yearsToRetirement).toBe(30);
    expect(ok.futureValue).toBeCloseTo(9638943.17, 2);
  });

  it('pregnancy/ovulation hand-checks unchanged', () => {
    expect(calculateDueDate('2026-01-01').dueDate).toBe('2026-10-08');
    const o = calculateOvulation('2026-01-01', 28);
    expect(o.ovulationDate).toBe('2026-01-15');
    expect(o.nextPeriodDate).toBe('2026-01-29');
  });

  it('sleep accepts single-digit hour', () => {
    expect(parseClockTime('6:00')).toBe(360);
    expect(bedtimesForWake('6:00').map((x) => x.time)).toEqual(['23:45', '22:15', '20:45']);
    expect(() => parseClockTime('24:00')).toThrow();
  });

  it('ideal weight caps current weight and validates sex', () => {
    expect(() => idealWeight({ heightCm: 175, sex: 'male', currentWeightKg: 10000 })).toThrow(/500/);
    // @ts-expect-error invalid sex at runtime
    expect(() => idealWeight({ heightCm: 175, sex: 'other' })).toThrow();
    expect(idealWeight({ heightCm: 170, sex: 'male' }).devineKg).toBeCloseTo(65.9, 1);
  });

  it('macro chain caps throw (UI now surfaces them, not silent blank)', () => {
    expect(() => calculateTdee({ sex: 'male', weightKg: 600, heightCm: 175, ageYears: 30, activity: 'moderate' })).toThrow(/500/);
    expect(calculateMacros(2000, 'maintain')).toMatchObject({ proteinG: 150, carbsG: 200, fatG: 66.7 });
  });

  it('cooking: negative and unknown-ingredient grams are null, density honest', () => {
    expect(convertCooking(-1, 'cup', 'gram', 'water')).toBeNull();
    expect(convertCooking(1, 'cup', 'gram', 'unknown-thing')).toBeNull();
    expect(convertCooking(1, 'cup', 'millilitre', 'unknown-thing')).toBeCloseTo(236.588, 3);
    expect(convertCooking(1, 'cup', 'gram', 'flour')).toBeCloseTo(125.39, 2);
    expect(convertCooking(1, 'cup', 'gram', 'water')).toBeCloseTo(236.588, 3);
  });

  it('shoe/clothing rows used for system-switch preservation exist', () => {
    expect(convertShoeSize(9, 'us', 'eu', 'men')).toBe(42.5);
    expect(clothingSizeRow('M', 'label', 'women')).toMatchObject({ us: '8–10', eu: '40' });
  });

  it('Bangla digits parse for the fixed numeric fields', () => {
    expect(parseLocalizedNumber('১৭৫')).toBe(175);
    expect(parseLocalizedNumber('২৮')).toBe(28);
  });
});
