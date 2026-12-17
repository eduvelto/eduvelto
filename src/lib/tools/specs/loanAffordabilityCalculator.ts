// Eduvelto — Loan Affordability Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Affordable EMI = monthly income × DTI%. Max loan is the present value
// of that EMI over the tenure: EMI × ((1+r)^n − 1) / (r(1+r)^n),
// with r = annual rate / 12 / 100 and n = years × 12.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const loanAffordabilityCalculatorSpec: GeneratedToolSpec = {
  slug: 'loan-affordability-calculator',
  category: 'finance',
  titleBn: 'ঋণ সামর্থ্য ক্যালকুলেটর',
  titleEn: 'Loan Affordability Calculator',
  descriptionBn: 'মাসিক আয়, ঋণ-আয় অনুপাত, সুদের হার ও মেয়াদ বসিয়ে কত টাকার ঋণ নেওয়া যায় তা হিসাব করুন।',
  descriptionEn: 'Enter your monthly income, debt-to-income ratio, interest rate and tenure to work out the largest loan you can afford.',
  crumbBn: 'ঋণ সামর্থ্য',
  crumbEn: 'Loan Affordability',
  relatedSlugs: ['loan-emi-calculator', 'loan-eligibility-calculator', 'debt-to-income-ratio-calculator'],
  icon: 'calculator',
  keywords: [
    'loan affordability calculator', 'how much loan can I afford', 'max loan from salary',
    'ঋণ সামর্থ্য ক্যালকুলেটর', 'কত টাকার ঋণ নেওয়া যায়', 'আয় অনুযায়ী ঋণ',
  ],
  sourceNote: {
    bn: 'আপনার দেওয়া সংখ্যা দিয়ে হিসাব; ৪০% ঋণ-আয় অনুপাত ব্যাংকগুলোর সাধারণ নির্দেশিকা, নিশ্চয়তা নয় (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from your figures; a 40% debt-to-income ratio is a common lender guideline, not a guarantee (December 2026).',
  },
  fields: [
    {
      key: 'monthlyIncome',
      kind: 'number',
      label: { bn: 'মাসিক আয় (৳)', en: 'Monthly income (৳)' },
      min: 0,
      max: 10000000,
      step: 1000,
      defaultValue: 60000,
    },
    {
      key: 'dtiPercent',
      kind: 'number',
      label: { bn: 'ঋণ-আয় অনুপাত (%)', en: 'Debt-to-income ratio (%)' },
      hint: { bn: 'আয়ের কত শতাংশ কিস্তিতে যাবে — ব্যাংকগুলো সাধারণত ৪০% ধরে।', en: 'Share of income going to EMI — lenders commonly use 40%.' },
      min: 10,
      max: 60,
      step: 1,
      defaultValue: 40,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 1,
      max: 25,
      step: 0.1,
      defaultValue: 10,
    },
    {
      key: 'tenureYears',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' },
      min: 1,
      max: 30,
      step: 1,
      defaultValue: 20,
    },
  ],
  example: { inputs: { monthlyIncome: 60000, dtiPercent: 40, annualRate: 10, tenureYears: 20 }, headline: '৳2,486,990.85' },
  compute: (inputs) => {
    const income = num(inputs.monthlyIncome);
    const dti = num(inputs.dtiPercent);
    const rate = num(inputs.annualRate);
    const years = num(inputs.tenureYears);
    if (!Number.isFinite(income) || !Number.isFinite(dti) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'আয়, ঋণ-আয় অনুপাত, সুদের হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the income, debt-to-income ratio, interest rate and tenure correctly.',
        },
      };
    }
    if (income <= 0 || income > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক আয় শূন্যের বেশি ও সর্বোচ্চ ১ কোটি টাকা হতে হবে।',
          en: 'Monthly income must be more than zero and at most ৳10,000,000.',
        },
      };
    }
    if (dti < 10 || dti > 60) {
      return {
        ok: false,
        error: {
          bn: 'ঋণ-আয় অনুপাত ১০% থেকে ৬০%-এর মধ্যে হতে হবে।',
          en: 'The debt-to-income ratio must be between 10% and 60%.',
        },
      };
    }
    if (rate < 1 || rate > 25) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক সুদের হার ১% থেকে ২৫%-এর মধ্যে হতে হবে।',
          en: 'The annual interest rate must be between 1% and 25%.',
        },
      };
    }
    if (years < 1 || years > 30 || !Number.isInteger(years)) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ১ থেকে ৩০ পুরো বছরের মধ্যে হতে হবে।',
          en: 'The tenure must be a whole number of years between 1 and 30.',
        },
      };
    }
    const emi = income * (dti / 100);
    const r = rate / 1200;
    const n = years * 12;
    // Present-value factor in the stable form (1 − (1+r)^−n) / r.
    const factor = -Math.expm1(-n * Math.log1p(r)) / r;
    const maxLoan = emi * factor;
    return {
      ok: true,
      headline: `৳${fmt(maxLoan)}`,
      headlineLabel: { bn: 'সর্বোচ্চ ঋণ', en: 'Maximum loan you can afford' },
      tiles: [
        { label: { bn: 'সামর্থ্য অনুযায়ী কিস্তি', en: 'Affordable EMI' }, value: `৳${fmt(emi)}` },
        { label: { bn: 'সুদের হার', en: 'Interest rate' }, value: `${fmt(rate)}%` },
        { label: { bn: 'মেয়াদ', en: 'Tenure' }, value: `${fmt(years)} বছর` },
      ],
      note: {
        bn: '৪০% ঋণ-আয় অনুপাত ব্যাংকগুলোর সাধারণ নির্দেশিকা মাত্র — আসল ঋণ ব্যাংকের নিজের যাচাই, আয় ও ক্রেডিট ইতিহাসের ওপর নির্ভর করে।',
        en: 'A 40% debt-to-income ratio is only a common lender guideline — the loan a bank actually offers depends on its own checks, your income and your credit history.',
      },
      copyText: `Monthly income ৳${fmt(income)} at ${fmt(dti)}% DTI → affordable EMI ৳${fmt(emi)}; max loan ৳${fmt(maxLoan)} at ${fmt(rate)}% for ${fmt(years)} years.`,
    };
  },
};
