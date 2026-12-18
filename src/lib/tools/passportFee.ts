// Eduvelto — E-Passport Fee Calculator logic (2 Dec 2026).
//
// Fee lookup for Bangladeshi e-passports, plus multi-applicant totals
// and the 18+ rule for 10-year validity.
//
// Verified facts baked in here (Department of Immigration & Passports,
// epassport.gov.bd — in-country fees including 15% VAT):
// - 48 pages / 5 years: Regular ৳4,025, Express ৳6,325, Super Express ৳8,625.
// - 48 pages / 10 years: Regular ৳5,750, Express ৳8,050, Super Express ৳10,350.
// - 64 pages / 5 years: Regular ৳6,325, Express ৳8,625, Super Express ৳12,075.
// - 64 pages / 10 years: Regular ৳8,050, Express ৳10,350, Super Express ৳13,800.
// - Delivery: Regular within 15 working days / 21 days; Express 7 / 10
//   days; Super Express 2 working days.
// - 10-year validity only for applicants aged 18 and above.
// - Source note (shown on the page): in-country fees only — missions
//   abroad charge different fees; confirm on epassport.gov.bd before paying.
// Fees re-verified unchanged 18 Dec 2026 against the official
// epassport.gov.bd passport-fees page — dated government rates;
// re-confirm there before any future change. Do not edit the
// table from memory.
// Pure logic: no React, no network, no storage.

export type PassportPages = 48 | 64;
export type PassportValidityYears = 5 | 10;
export type PassportDelivery = 'regular' | 'express' | 'superExpress';

/** Minimum age for a 10-year passport. */
export const TEN_YEAR_MIN_AGE = 18;

export const PASSPORT_DELIVERY_LABELS: Record<PassportDelivery, { bn: string; en: string }> = {
  regular: { bn: 'রেগুলার', en: 'Regular' },
  express: { bn: 'এক্সপ্রেস', en: 'Express' },
  superExpress: { bn: 'সুপার এক্সপ্রেস', en: 'Super Express' },
};

/** Delivery time as printed by DIP (working days / days). */
export const PASSPORT_DELIVERY_TIMES: Record<PassportDelivery, { bn: string; en: string }> = {
  regular: { bn: '১৫ কর্মদিবসের মধ্যে / ২১ দিন', en: 'Within 15 working days / 21 days' },
  express: { bn: '৭ / ১০ দিন', en: '7 / 10 days' },
  superExpress: { bn: '২ কর্মদিবস', en: '2 working days' },
};

/** Fee table in BDT: pages → validity years → delivery → fee. */
export const PASSPORT_FEES: Record<PassportPages, Record<PassportValidityYears, Record<PassportDelivery, number>>> = {
  48: {
    5: { regular: 4025, express: 6325, superExpress: 8625 },
    10: { regular: 5750, express: 8050, superExpress: 10350 },
  },
  64: {
    5: { regular: 6325, express: 8625, superExpress: 12075 },
    10: { regular: 8050, express: 10350, superExpress: 13800 },
  },
};

/** True when the applicant's age allows a 10-year passport. */
export function isTenYearAllowed(ageYears: number): boolean {
  if (!Number.isFinite(ageYears) || ageYears < 0) {
    throw new Error('ageYears must be a number of 0 or more');
  }
  return ageYears >= TEN_YEAR_MIN_AGE;
}

export interface PassportFeeInput {
  pages: PassportPages;
  validityYears: PassportValidityYears;
  delivery: PassportDelivery;
  /** Applicant's age in years — when given, 10-year validity under 18 is rejected. */
  ageYears?: number;
}

/**
 * Fee for one applicant. Hand-check: 48 pages / 10 years / Express → ৳8,050.
 */
export function lookupPassportFee(input: PassportFeeInput): number {
  const { pages, validityYears, delivery } = input;
  if (pages !== 48 && pages !== 64) {
    throw new Error('pages must be 48 or 64');
  }
  if (validityYears !== 5 && validityYears !== 10) {
    throw new Error('validityYears must be 5 or 10');
  }
  // Allowlist, not a table lookup: a prototype-chain value such as
  // 'constructor' must never resolve to a function as the "fee".
  if (delivery !== 'regular' && delivery !== 'express' && delivery !== 'superExpress') {
    throw new Error('delivery must be regular, express or superExpress');
  }
  if (input.ageYears !== undefined && validityYears === 10 && !isTenYearAllowed(input.ageYears)) {
    throw new Error('10-year validity is only for applicants aged 18 and above');
  }
  return PASSPORT_FEES[pages][validityYears][delivery];
}

/**
 * Total fee for several applicants at the same fee.
 * Hand-check: ৳8,050 × 3 applicants = ৳24,150.
 */
export function totalPassportFee(feePerPerson: number, applicants: number): number {
  if (!Number.isFinite(feePerPerson) || feePerPerson < 0) {
    throw new Error('feePerPerson must be a number of 0 or more');
  }
  if (!Number.isFinite(applicants) || !Number.isInteger(applicants) || applicants < 1) {
    throw new Error('applicants must be a whole number of 1 or more');
  }
  const total = feePerPerson * applicants;
  if (!Number.isFinite(total)) {
    throw new Error('total fee is too large to calculate');
  }
  return total;
}
