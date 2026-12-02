// Study Abroad Cost Estimator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  STUDY_COUNTRIES,
  estimateStudyAbroadCost,
  getStudyCountry,
} from '../../tools/studyAbroad';

describe('estimateStudyAbroadCost — worked example from the spec', () => {
  it('UK mid-range: £26,500 tuition + £1,350×12 living at ৳163 -> ৳69,60,100/yr', () => {
    // Yearly foreign = 26,500 + 1,350 × 12 = 26,500 + 16,200 = £42,700.
    // Yearly BDT = 42,700 × 163 = ৳69,60,100.
    // Monthly living BDT = 1,350 × 163 = ৳2,20,050.
    const r = estimateStudyAbroadCost({
      countryId: 'uk',
      tuitionPerYear: 26500,
      livingPerMonth: 1350,
      exchangeRateBdt: 163,
    });
    expect(r.yearlyTotalForeign).toBe(42700);
    expect(r.yearlyTotalBdt).toBe(6960100);
    expect(r.yearlyLivingForeign).toBe(16200);
    expect(r.monthlyLivingBdt).toBe(220050);
    expect(r.currency).toBe('GBP');
    expect(r.symbol).toBe('£');
    // No one-off costs: 4-year total = 4 × 6,960,100 = ৳2,78,40,400.
    expect(r.oneOffTotalBdt).toBe(0);
    expect(r.fourYearTotalBdt).toBe(27840400);
    expect(r.fourYearTotalForeign).toBe(170800);
  });

  it('one-off costs are added once to the 4-year total', () => {
    // Same UK year as above, plus visa ৳15,000 + air ৳80,000 + insurance ৳20,000
    // = ৳1,15,000 one-off. 4-year = 115,000 + 4 × 6,960,100 = ৳2,79,55,400.
    const r = estimateStudyAbroadCost({
      countryId: 'uk',
      tuitionPerYear: 26500,
      livingPerMonth: 1350,
      exchangeRateBdt: 163,
      visaFeeBdt: 15000,
      airTicketBdt: 80000,
      insuranceBdt: 20000,
    });
    expect(r.oneOffTotalBdt).toBe(115000);
    expect(r.fourYearTotalBdt).toBe(27955400);
  });

  it('Germany: zero tuition plus a semester fee, living €900/month at ৳141', () => {
    // Yearly foreign = 0 + 300 + 900 × 12 = 11,100. BDT = 11,100 × 141 = ৳15,65,100.
    const r = estimateStudyAbroadCost({
      countryId: 'germany',
      tuitionPerYear: 0,
      livingPerMonth: 900,
      exchangeRateBdt: 141,
      semesterFeePerYear: 300,
    });
    expect(r.yearlyTotalForeign).toBe(11100);
    expect(r.yearlyTotalBdt).toBe(1565100);
    expect(r.monthlyLivingBdt).toBe(126900);
  });
});

describe('study country table', () => {
  it('covers six countries with the 2026 ranges from the brief', () => {
    expect(STUDY_COUNTRIES).toHaveLength(6);
    const uk = getStudyCountry('uk');
    expect(uk.tuitionMin).toBe(15000);
    expect(uk.tuitionMax).toBe(38000);
    expect(uk.livingMonthlyMin).toBe(1171);
    expect(uk.livingMonthlyMax).toBe(1529);
    expect(uk.defaultRateBdt).toBe(163);
    const germany = getStudyCountry('germany');
    expect(germany.tuitionMin).toBe(0);
    expect(germany.tuitionMax).toBe(0);
    expect(germany.defaultRateBdt).toBe(141);
    expect(() => getStudyCountry('france' as never)).toThrow(/unknown country/);
  });
});

describe('estimateStudyAbroadCost validation', () => {
  it('rejects negative tuition or living, and a zero exchange rate', () => {
    const base = { countryId: 'uk' as const, tuitionPerYear: 26500, livingPerMonth: 1350, exchangeRateBdt: 163 };
    expect(() => estimateStudyAbroadCost({ ...base, tuitionPerYear: -1 })).toThrow(/tuitionPerYear/);
    expect(() => estimateStudyAbroadCost({ ...base, livingPerMonth: -1 })).toThrow(/livingPerMonth/);
    expect(() => estimateStudyAbroadCost({ ...base, exchangeRateBdt: 0 })).toThrow(/exchangeRateBdt/);
    expect(() => estimateStudyAbroadCost({ ...base, visaFeeBdt: -100 })).toThrow(/visaFeeBdt/);
  });
});
