// Depth13 slice B probe tests — each case failed before the fix.
import { describe, expect, it } from 'vitest';
import {
  calculateAdsenseRevenue,
  calculateAutoLoan,
  calculateStepsCalories,
} from '../../tools/financeHealthTools';
import { classifyBloodSugar } from '../../tools/healthVitals';
import { estimateStudyAbroadCost } from '../../tools/studyAbroad';
import {
  calculateInternationalGpa,
  convertGpaScale,
} from '../../tools/internationalGpa';
import { calculateApplicationFee } from '../../tools/applicationFee';
import {
  calculateAdmissionScore,
  parseGpaInput,
} from '../../tools/admissionScore';

describe('depth13B auto loan', () => {
  it('overflow inputs return null, never Infinity totals', () => {
    expect(calculateAutoLoan(1e308, 0, 10, 5)).toBeNull();
    expect(calculateAutoLoan(1000000, 0, 10, 1e9)).toBeNull();
    expect(calculateAutoLoan(1000000, 0, 1e308, 5)).toBeNull();
  });
  it('tiny zero-rate loan never shows negative interest', () => {
    const r = calculateAutoLoan(100, 0, 0, 10);
    expect(r).not.toBeNull();
    expect(r!.totalInterest).toBeGreaterThanOrEqual(0);
    expect(r!.totalPayment).toBeGreaterThanOrEqual(r!.loanAmount);
  });
  it('guide example unchanged: 800k/100k/9%/5y', () => {
    expect(calculateAutoLoan(800000, 100000, 9, 5)).toEqual({
      loanAmount: 700000,
      monthlyPayment: 14530.85,
      totalPayment: 871851,
      totalInterest: 171851,
    });
  });
});

describe('depth13B adsense revenue', () => {
  it('overflow and fractional pageviews return null', () => {
    expect(calculateAdsenseRevenue(1e308, 1e308)).toBeNull();
    expect(calculateAdsenseRevenue(100.5, 3)).toBeNull();
  });
});

describe('depth13B steps to calories', () => {
  it('fractional steps and overflow return null', () => {
    expect(calculateStepsCalories(100.5, 70)).toBeNull();
    expect(calculateStepsCalories(1e308, 70)).toBeNull();
  });
  it('calories use unrounded distance (1 step is not 0 kcal by rounding)', () => {
    // 100 steps x 0.762 m = 76.2 m = 0.0762 km; 0.0762 x 70 x 0.53 = 2.83.
    // Rounding km to 0.08 first gave 2.97.
    expect(calculateStepsCalories(100, 70)?.calories).toBe(2.83);
  });
});

describe('depth13B blood sugar', () => {
  it('zero is not a reading (blank field used to show "low sugar")', () => {
    expect(() => classifyBloodSugar('fasting', 0)).toThrow();
    expect(() => classifyBloodSugar('fasting', 0, 'mmolL')).toThrow();
  });
  it('implausible values and unknown test type throw', () => {
    expect(() => classifyBloodSugar('fasting', 100000)).toThrow();
    expect(() => classifyBloodSugar('random' as never, 110)).toThrow();
    expect(() => classifyBloodSugar('hba1c', 6.5, 'mmolL')).toThrow();
  });
});

describe('depth13B study abroad', () => {
  const base = {
    countryId: 'uk' as const,
    tuitionPerYear: 26500,
    livingPerMonth: 1350,
    exchangeRateBdt: 163,
  };
  it('overflow throws instead of Infinity totals', () => {
    expect(() => estimateStudyAbroadCost({ ...base, tuitionPerYear: 1e308 })).toThrow();
    expect(() => estimateStudyAbroadCost({ ...base, exchangeRateBdt: 1e308 })).toThrow();
  });
  it('all-zero costs throw instead of a fake ৳0 headline', () => {
    expect(() =>
      estimateStudyAbroadCost({ ...base, tuitionPerYear: 0, livingPerMonth: 0 }),
    ).toThrow();
  });
  it('guide example unchanged', () => {
    const r = estimateStudyAbroadCost(base);
    expect(r.yearlyTotalForeign).toBe(42700);
    expect(r.yearlyTotalBdt).toBe(6960100);
  });
});

describe('depth13B international GPA', () => {
  it('huge credits do not overflow to Infinity/NaN GPA', () => {
    expect(() =>
      calculateInternationalGpa([{ gradePoint: 4, credit: 1e308 }], '4.0'),
    ).toThrow();
  });
  it('total credits has no float dust', () => {
    const r = calculateInternationalGpa(
      [
        { gradePoint: 4, credit: 0.1 },
        { gradePoint: 3, credit: 0.2 },
      ],
      '4.0',
    );
    expect(r.totalCredits).toBe(0.3);
  });
  it('scale conversion validates its input', () => {
    expect(() => convertGpaScale(Number.NaN, '4.0', '5.0')).toThrow();
    expect(() => convertGpaScale(4.5, '4.0', '5.0')).toThrow();
    expect(() => convertGpaScale(-1, '4.0', '5.0')).toThrow();
    expect(convertGpaScale(3.55, '4.0', '5.0')).toBe(4.44);
  });
});

describe('depth13B application fee', () => {
  it('overflow throws; service charge is paisa-rounded in the result', () => {
    expect(() =>
      calculateApplicationFee({ feePerApplication: 1e308, copies: 2, vatRate: 15, serviceCharge: 0 }),
    ).toThrow();
    const r = calculateApplicationFee({
      feePerApplication: 500, copies: 2, vatRate: 15, serviceCharge: 50.005,
    });
    expect(r.serviceCharge).toBe(50.01);
    expect(r.grandTotal).toBe(1200.01);
  });
  it('zero fee with no charge throws instead of a fake ৳0 total', () => {
    expect(() =>
      calculateApplicationFee({ feePerApplication: 0, copies: 1, vatRate: 15, serviceCharge: 0 }),
    ).toThrow();
  });
});

describe('depth13B admission score', () => {
  it('merit score never goes below zero after medical penalties', () => {
    const r = calculateAdmissionScore({
      system: 'medical', sscGpa: 0, hscGpa: 0, testScore: 0,
      secondTimer: true, admittedLastSession: true,
    });
    expect(r.meritScore).toBe(0);
    expect(r.meritPercent).toBe(0);
    expect(r.penalty).toBe(8);
  });
  it('unknown system throws a clear error, not a TypeError crash', () => {
    expect(() =>
      calculateAdmissionScore({
        system: 'buet' as never, sscGpa: 5, hscGpa: 5, testScore: 75,
      }),
    ).toThrow(/system/);
  });
  it('GPA parser accepts .5 and Bangla digits, rejects 3+ decimals', () => {
    expect(parseGpaInput('.5')).toEqual({ value: 0.5, invalid: false });
    expect(parseGpaInput('৪.৫০')).toEqual({ value: 4.5, invalid: false });
    expect(parseGpaInput('4.999').invalid).toBe(true);
  });
});
