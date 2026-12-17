// Eduvelto — Recurring Deposit Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// RD maturity with quarterly compounding (the standard bank method):
// every monthly instalment compounds for its remaining tenure, so
// M = R × ((1 + i)^n − 1) / (1 − (1 + i)^(−1/3)), where R is the monthly
// deposit, i the quarterly rate (annual rate ÷ 4 ÷ 100) and n the number
// of quarters. This closed form is identical to summing each instalment
// as P × (1 + r/4)^(4 × remaining months / 12) — checked against the
// published worked examples on miniwebtool.com and calcmania.com.
// Deposits are assumed at the start of each month.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth21A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21A).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const recurringDepositCalculatorSpec: GeneratedToolSpec = {
  slug: 'recurring-deposit-calculator',
  category: 'finance',
  titleBn: 'রেকারিং ডিপোজিট ক্যালকুলেটর',
  titleEn: 'Recurring Deposit Calculator',
  descriptionBn: 'মাসিক জমা, সুদের হার ও মেয়াদ থেকে রেকারিং ডিপোজিটের মেয়াদপূর্তির টাকা হিসাব করুন।',
  descriptionEn: 'Work out the maturity value of a recurring deposit from your monthly instalment, rate and tenure.',
  crumbBn: 'রেকারিং ডিপোজিট',
  crumbEn: 'Recurring Deposit',
  relatedSlugs: ['savings-goal-calculator', 'bank-emi-dps-fdr-calculator', 'simple-interest-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'recurring deposit calculator', 'rd maturity calculator', 'monthly deposit interest',
    'রেকারিং ডিপোজিট ক্যালকুলেটর', 'ডিপিএস হিসাব', 'মাসিক জমা হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: ত্রৈমাসিক চক্রবৃদ্ধি হারে প্রতি কিস্তির মেয়াদপূর্তি মূল্যের যোগফল — ব্যাংকের প্রচলিত পদ্ধতি; হার আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the sum of each instalment’s maturity value at quarterly compounding — the usual bank method; the rate is yours (December 2026).',
  },
  fields: [
    {
      key: 'monthlyDeposit',
      kind: 'number',
      label: { bn: 'মাসিক জমা (টাকা)', en: 'Monthly deposit (BDT)' },
      min: 500,
      max: 1000000,
      step: 500,
      defaultValue: 5000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 20,
      step: 0.1,
      defaultValue: 7,
    },
    {
      key: 'tenureMonths',
      kind: 'number',
      label: { bn: 'মেয়াদ (মাস)', en: 'Tenure (months)' },
      min: 6,
      max: 120,
      step: 1,
      defaultValue: 12,
    },
  ],
  example: { inputs: { monthlyDeposit: 5000, annualRate: 7, tenureMonths: 12 }, headline: '৳62,310.66' },
  compute: (inputs) => {
    const monthly = num(inputs.monthlyDeposit);
    const rate = num(inputs.annualRate);
    const months = num(inputs.tenureMonths);
    if (!Number.isFinite(monthly) || !Number.isFinite(rate) || !Number.isFinite(months)) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক জমা, সুদের হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the monthly deposit, interest rate and tenure correctly.',
        },
      };
    }
    if (monthly < 500 || monthly > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক জমা ৫০০ থেকে ১০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The monthly deposit must be between ৳500 and ৳1,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 20) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০% থেকে ২০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0% and 20%.',
        },
      };
    }
    if (!Number.isInteger(months) || months < 6 || months > 120) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ৬ থেকে ১২০ মাসের মধ্যে হতে হবে।',
          en: 'The tenure must be between 6 and 120 months.',
        },
      };
    }
    const invested = monthly * months;
    let maturity: number;
    if (rate === 0) {
      maturity = invested;
    } else {
      // Quarterly compounding, deposits at the start of each month.
      const i = rate / 4 / 100;
      const quarters = months / 3;
      maturity = monthly * ((Math.pow(1 + i, quarters) - 1) / (1 - Math.pow(1 + i, -1 / 3)));
    }
    const interest = maturity - invested;
    if (!Number.isFinite(maturity) || !Number.isFinite(interest)) {
      return {
        ok: false,
        error: {
          bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
          en: 'The result is too large to show exactly — try smaller numbers.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(maturity)}`,
      headlineLabel: { bn: 'মেয়াদপূর্তির টাকা', en: 'Maturity value' },
      tiles: [
        { label: { bn: 'মোট জমা', en: 'Total deposited' }, value: `৳${fmt(invested)}` },
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(interest)}` },
        { label: { bn: 'কিস্তির সংখ্যা', en: 'Instalments' }, value: `${fmt(months)}` },
      ],
      note: {
        bn: 'প্রতি কিস্তি বাকি মেয়াদের জন্য সুদ পায়, তাই প্রথম দিকের কিস্তিগুলো বেশি সুদ দেয়। ব্যাংক সাধারণত ত্রৈমাসিক চক্রবৃদ্ধি করে; মাসিক চক্রবৃদ্ধি হলে ফল কিছুটা আলাদা হতে পারে।',
        en: 'Each instalment earns interest for its remaining tenure, so the earliest instalments earn the most. Banks usually compound quarterly; monthly compounding would give a slightly different figure.',
      },
      copyText: `Recurring deposit: ৳${fmt(monthly)}/month for ${fmt(months)} months at ${fmt(rate)}% → maturity ৳${fmt(maturity)} (deposited ৳${fmt(invested)}, interest ৳${fmt(interest)}).`,
    };
  },
};
