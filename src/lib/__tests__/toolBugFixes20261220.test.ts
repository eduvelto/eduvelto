// Regression tests for queued tool bugs found by engine batches 7/10/11
// (19-20 Dec 2026): prototype-key lookups returning inherited
// Object.prototype members instead of rejecting, a >100 mark silently
// swallowed into a student name, and Bangla-digit inputs rejected by
// the dividend-yield spec.
import { describe, expect, it } from 'vitest';
import { parseStudentRows } from '../tools/gradeEngine';
import { calculateMacros, calculateTdee } from '../tools/bodyMetrics';
import { clothingSizeRow, convertCooking } from '../tools/converterTools';
import { decodeHtmlEntities } from '../tools/mainTablesTools';
import { decodeHtmlEntity } from '../tools/stripHtmlTags';
import { convertEnglishTestScore } from '../tools/englishTestScore';
import { simulatePixel } from '../tools/colorBlindness';
import { houseRentAllowanceCalculatorSpec } from '../tools/specs/houseRentAllowanceCalculator';
import { paperSizeConverterSpec } from '../tools/specs/paperSizeConverter';
import { screenSizeCalculatorSpec } from '../tools/specs/screenSizeCalculator';
import { dailyProteinCalculatorSpec } from '../tools/specs/dailyProteinCalculator';
import { busFareCalculatorSpec } from '../tools/specs/busFareCalculator';
import { restingHeartRateCheckerSpec } from '../tools/specs/restingHeartRateChecker';
import { dividendYieldCalculatorSpec } from '../tools/specs/dividendYieldCalculator';
import { percentageToGpaCalculatorSpec } from '../tools/specs/percentageToGpaCalculator';

const PROTO_KEYS = ['constructor', 'toString', '__proto__', 'hasOwnProperty'];

describe('pass-fail mark parser (batch 10 bug)', () => {
  it('rejects a >100 mark before valid marks instead of swallowing it into the name', () => {
    expect(() => parseStudentRows('Rahim, 105, 70')).toThrow(/Could not read this line/);
    expect(() => parseStudentRows('Rahim, 70, 105')).toThrow(/Could not read this line/);
  });
  it('still parses normal and two-word-name rows', () => {
    expect(parseStudentRows('Rahim Uddin, 85, 72')).toEqual([{ name: 'Rahim Uddin', marks: [85, 72] }]);
    expect(parseStudentRows('Fatema, ৯০, ৮০')).toEqual([{ name: 'Fatema', marks: [90, 80] }]);
  });
});

describe('prototype-key lookups reject cleanly (batch 7/10 sweep)', () => {
  it('bodyMetrics macros/tdee throw, valid keys unchanged', () => {
    for (const k of PROTO_KEYS) {
      expect(() => calculateMacros(2000, k as never)).toThrow(/goal must be/);
      expect(() =>
        calculateTdee({ sex: 'male', weightKg: 70, heightCm: 175, ageYears: 30, activity: k as never }),
      ).toThrow(/activity must be/);
    }
    expect(calculateMacros(2000, 'maintain').proteinG).toBe(150);
  });
  it('cooking converter returns null for prototype ingredient/unit', () => {
    for (const k of PROTO_KEYS) {
      expect(convertCooking(1, 'cup', 'gram', k)).toBeNull();
      expect(convertCooking(1, k, 'gram', 'water')).toBeNull();
    }
    expect(convertCooking(1, 'cup', 'gram', 'water')).toBeCloseTo(236.588, 2);
  });
  it('html entity decoders pass prototype entities through unchanged', () => {
    for (const k of PROTO_KEYS) {
      expect(decodeHtmlEntities(`&${k};`)).toBe(`&${k};`);
      expect(decodeHtmlEntity(k)).toBe(`&${k};`);
    }
    expect(decodeHtmlEntities('&amp;')).toBe('&');
  });
  it('spec computes return ok:false for prototype keys, never NaN headlines', () => {
    for (const k of PROTO_KEYS) {
      expect(houseRentAllowanceCalculatorSpec.compute({ basicPay: 30000, area: k }).ok).toBe(false);
      expect(paperSizeConverterSpec.compute({ size: 'A4', unit: k }).ok).toBe(false);
      expect(screenSizeCalculatorSpec.compute({ diagonal: 27, aspect: k }).ok).toBe(false);
      expect(dailyProteinCalculatorSpec.compute({ weight: 70, activity: k }).ok).toBe(false);
      expect(busFareCalculatorSpec.compute({ routeType: k, distanceKm: 10 }).ok).toBe(false);
      expect(restingHeartRateCheckerSpec.compute({ ageGroup: k, bpm: 72 }).ok).toBe(false);
    }
    expect(houseRentAllowanceCalculatorSpec.compute({ basicPay: 30000, area: 'dhaka' }).ok).toBe(true);
    expect(paperSizeConverterSpec.compute({ size: 'A4', unit: 'cm' }).ok).toBe(true);
  });
  it('english test / colour blindness / clothing throw or null cleanly', () => {
    for (const k of PROTO_KEYS) {
      expect(() => convertEnglishTestScore(k as never, 50)).toThrow(/unknown English test/);
      expect(() => simulatePixel(255, 0, 0, k as never)).toThrow(/unknown blindness type/);
      expect(clothingSizeRow('M', k as never, 'men')).toBeNull();
    }
    expect(clothingSizeRow('M', 'label', 'men')?.us).toBe('38');
  });
});

describe('dividend yield Bangla digits (batch 11 finding)', () => {
  it('accepts Bangla-digit strings like sibling specs', () => {
    const r = dividendYieldCalculatorSpec.compute({ dividend: '৩.৫', price: '৮৭.৫', shares: '২৫০' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toContain('4');
  });
  it('blank input is invalid, never 0', () => {
    expect(dividendYieldCalculatorSpec.compute({ dividend: '', price: 50, shares: 100 }).ok).toBe(false);
  });
});

describe('percentage-to-GPA Bangla digits + blank (batch 12 failures)', () => {
  it('accepts Bangla-digit percentage', () => {
    const r = percentageToGpaCalculatorSpec.compute({ percentage: '৭৩' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('3.65');
  });
  it('blank input is invalid, never 0.00', () => {
    expect(percentageToGpaCalculatorSpec.compute({ percentage: '' }).ok).toBe(false);
  });
  it('normal numeric input unchanged', () => {
    const r = percentageToGpaCalculatorSpec.compute({ percentage: 85 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('4.25');
  });
});
