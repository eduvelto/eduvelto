// Eduvelto — Study Abroad Cost Estimator logic (2 Dec 2026).
//
// Per-year total = tuition + living per month × 12, in the destination
// currency; converted to BDT at a USER-ENTERED exchange rate. One-off
// costs (visa fee, air ticket, insurance) are added once, in BDT.
// Four-year total = one-off costs + 4 × yearly total.
//
// Verified facts baked in here (typical ranges, 2026, from published
// guides — confirm with the university):
// - UK: tuition £15,000–38,000/yr; living £1,171–1,529/month.
//   UKVI proof-of-funds from 30 Nov 2026: £1,529 London,
//   £1,171 outside London.
// - USA: tuition $25,000–60,000/yr; living $15,000–25,000/yr.
// - Canada: tuition CAD 20,000–45,000/yr; living CAD 12,000–18,000/yr.
// - Australia: tuition AUD 25,000–50,000/yr; living AUD 20,000–27,000/yr.
// - Germany: tuition €0 + semester fee €150–400; living €10,000–12,000/yr.
// - Malaysia: tuition $3,000–8,000/yr; living $5,000–9,000/yr.
// Exchange-rate defaults are APPROXIMATE Dec 2026 values, user-editable,
// never "live": USD 122, GBP 163, CAD 88, AUD 80, EUR 141, MYR 29 BDT.
// Pure logic: no React, no network, no storage.

export type StudyCountryId = 'uk' | 'usa' | 'canada' | 'australia' | 'germany' | 'malaysia';

export type StudyCurrency = 'GBP' | 'USD' | 'CAD' | 'AUD' | 'EUR' | 'MYR';

export interface StudyCountry {
  id: StudyCountryId;
  /** Currency code of the destination. */
  currency: StudyCurrency;
  /** Currency symbol shown beside foreign-currency figures. */
  symbol: string;
  /** Typical yearly tuition range, in the destination currency. */
  tuitionMin: number;
  tuitionMax: number;
  /** Typical monthly living-cost range, in the destination currency. */
  livingMonthlyMin: number;
  livingMonthlyMax: number;
  /** Approximate Dec 2026 BDT per 1 unit — user-editable, never "live". */
  defaultRateBdt: number;
  /** Short note about what the range covers. */
  rangeNote: string;
}

export const STUDY_COUNTRIES: StudyCountry[] = [
  {
    id: 'uk', currency: 'GBP', symbol: '£',
    tuitionMin: 15000, tuitionMax: 38000,
    livingMonthlyMin: 1171, livingMonthlyMax: 1529,
    defaultRateBdt: 163,
    rangeNote: 'UKVI proof-of-funds from 30 Nov 2026: £1,529 London, £1,171 outside London.',
  },
  {
    id: 'usa', currency: 'USD', symbol: '$',
    tuitionMin: 25000, tuitionMax: 60000,
    livingMonthlyMin: 1250, livingMonthlyMax: 2083,
    defaultRateBdt: 122,
    rangeNote: 'Living $15,000–25,000 per year.',
  },
  {
    id: 'canada', currency: 'CAD', symbol: 'C$',
    tuitionMin: 20000, tuitionMax: 45000,
    livingMonthlyMin: 1000, livingMonthlyMax: 1500,
    defaultRateBdt: 88,
    rangeNote: 'Living CAD 12,000–18,000 per year.',
  },
  {
    id: 'australia', currency: 'AUD', symbol: 'A$',
    tuitionMin: 25000, tuitionMax: 50000,
    livingMonthlyMin: 1667, livingMonthlyMax: 2250,
    defaultRateBdt: 80,
    rangeNote: 'Living AUD 20,000–27,000 per year.',
  },
  {
    id: 'germany', currency: 'EUR', symbol: '€',
    tuitionMin: 0, tuitionMax: 0,
    livingMonthlyMin: 833, livingMonthlyMax: 1000,
    defaultRateBdt: 141,
    rangeNote: 'Tuition €0 + semester fee €150–400; living €10,000–12,000 per year.',
  },
  {
    id: 'malaysia', currency: 'USD', symbol: '$',
    tuitionMin: 3000, tuitionMax: 8000,
    livingMonthlyMin: 417, livingMonthlyMax: 750,
    defaultRateBdt: 122,
    rangeNote: 'Tuition and living quoted in USD; living $5,000–9,000 per year.',
  },
];

/** Years covered by the long-term total. */
export const STUDY_YEARS = 4;

/** Months in a year, for the living-cost figure. */
export const MONTHS_PER_YEAR = 12;

export interface StudyAbroadInput {
  countryId: StudyCountryId;
  /** Yearly tuition in the destination currency. Must be >= 0. */
  tuitionPerYear: number;
  /** Monthly living cost in the destination currency. Must be >= 0. */
  livingPerMonth: number;
  /** BDT per 1 unit of the destination currency (user-entered). Must be > 0. */
  exchangeRateBdt: number;
  /** One-off visa fee, in BDT. Optional, default 0. */
  visaFeeBdt?: number;
  /** One-off air ticket, in BDT. Optional, default 0. */
  airTicketBdt?: number;
  /** One-off insurance, in BDT. Optional, default 0. */
  insuranceBdt?: number;
  /** Semester fee per year (Germany), in the destination currency. Optional, default 0. */
  semesterFeePerYear?: number;
}

export interface StudyAbroadResult {
  countryId: StudyCountryId;
  currency: StudyCurrency;
  symbol: string;
  /** Tuition + semester fee + living × 12, in the destination currency. */
  yearlyTotalForeign: number;
  /** Yearly total converted to BDT. */
  yearlyTotalBdt: number;
  /** Yearly living cost in the destination currency. */
  yearlyLivingForeign: number;
  /** Monthly living cost in BDT. */
  monthlyLivingBdt: number;
  /** One-off costs added together, in BDT. */
  oneOffTotalBdt: number;
  /** One-off costs + 4 × yearly total, in BDT. */
  fourYearTotalBdt: number;
  /** One-off costs + 4 × yearly total, in the destination currency. */
  fourYearTotalForeign: number;
  exchangeRateBdt: number;
}

/** Round money to two decimals (half away from zero via Math.round). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getStudyCountry(id: StudyCountryId): StudyCountry {
  const country = STUDY_COUNTRIES.find((c) => c.id === id);
  if (!country) throw new Error(`unknown country: ${id}`);
  return country;
}

/**
 * Estimate a year's total cost of studying abroad.
 *
 * Hand-check (UK mid-range): tuition £26,500 + living £1,350 × 12
 * = 26,500 + 16,200 = £42,700/yr; at ৳163/£ that is
 * 42,700 × 163 = ৳69,60,100 per year; monthly living
 * 1,350 × 163 = ৳2,20,050.
 */
export function estimateStudyAbroadCost(input: StudyAbroadInput): StudyAbroadResult {
  const country = getStudyCountry(input.countryId);
  const visaFeeBdt = input.visaFeeBdt ?? 0;
  const airTicketBdt = input.airTicketBdt ?? 0;
  const insuranceBdt = input.insuranceBdt ?? 0;
  const semesterFeePerYear = input.semesterFeePerYear ?? 0;
  if (!Number.isFinite(input.tuitionPerYear) || input.tuitionPerYear < 0) {
    throw new Error('tuitionPerYear must be a number of 0 or more');
  }
  if (!Number.isFinite(input.livingPerMonth) || input.livingPerMonth < 0) {
    throw new Error('livingPerMonth must be a number of 0 or more');
  }
  if (!Number.isFinite(input.exchangeRateBdt) || input.exchangeRateBdt <= 0) {
    throw new Error('exchangeRateBdt must be a number greater than 0');
  }
  for (const [name, value] of [
    ['visaFeeBdt', visaFeeBdt],
    ['airTicketBdt', airTicketBdt],
    ['insuranceBdt', insuranceBdt],
    ['semesterFeePerYear', semesterFeePerYear],
  ] as const) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`${name} must be a number of 0 or more`);
    }
  }
  const yearlyLivingForeign = input.livingPerMonth * MONTHS_PER_YEAR;
  const yearlyTotalForeign = input.tuitionPerYear + semesterFeePerYear + yearlyLivingForeign;
  const yearlyTotalBdt = yearlyTotalForeign * input.exchangeRateBdt;
  const oneOffTotalBdt = visaFeeBdt + airTicketBdt + insuranceBdt;
  // All-zero costs showed a fake ৳0 headline; huge inputs overflowed
  // to Infinity totals. Both are errors, not estimates.
  if (yearlyTotalForeign <= 0 && oneOffTotalBdt <= 0) {
    throw new Error('enter a tuition, living cost or one-off cost above 0');
  }
  const figures = [
    yearlyLivingForeign, yearlyTotalForeign, yearlyTotalBdt, oneOffTotalBdt,
    input.livingPerMonth * input.exchangeRateBdt,
    oneOffTotalBdt + STUDY_YEARS * yearlyTotalBdt,
    oneOffTotalBdt / input.exchangeRateBdt + yearlyTotalForeign * STUDY_YEARS,
  ];
  if (figures.some((f) => !Number.isFinite(roundMoney(f)))) {
    throw new Error('those figures are too large to estimate — check the numbers');
  }
  return {
    countryId: input.countryId,
    currency: country.currency,
    symbol: country.symbol,
    yearlyTotalForeign: roundMoney(yearlyTotalForeign),
    yearlyTotalBdt: roundMoney(yearlyTotalBdt),
    yearlyLivingForeign: roundMoney(yearlyLivingForeign),
    monthlyLivingBdt: roundMoney(input.livingPerMonth * input.exchangeRateBdt),
    oneOffTotalBdt: roundMoney(oneOffTotalBdt),
    fourYearTotalBdt: roundMoney(oneOffTotalBdt + STUDY_YEARS * yearlyTotalBdt),
    // One-off costs are entered in BDT; convert them so the foreign
    // 4-year total matches the BDT one (it used to omit them).
    fourYearTotalForeign: roundMoney(oneOffTotalBdt / input.exchangeRateBdt + yearlyTotalForeign * STUDY_YEARS),
    exchangeRateBdt: input.exchangeRateBdt,
  };
}
