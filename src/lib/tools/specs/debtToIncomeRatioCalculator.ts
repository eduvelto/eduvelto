// Eduvelto — Debt-to-Income Ratio Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// DTI = monthly debt payments ÷ gross monthly income × 100.
// Example: ৳15,000 ÷ ৳60,000 × 100 = 25%. Guidance: 36% or less
// is generally considered healthy, and 43% is the practical ceiling
// many lenders use. Note: the CFPB's 43% Qualified Mortgage cap was
// replaced by a price-based standard in 2021, but 43% remains a
// common lender benchmark.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as
  // 0, and values just off 1 keep 6 so a 1.0001x factor is not "1x" (depth18A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : n !== 1 && a > 0.99 && a < 1.01
        ? 6
        : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const debtToIncomeRatioCalculatorSpec: GeneratedToolSpec = {
  slug: 'debt-to-income-ratio-calculator',
  category: 'finance',
  titleBn: 'ঋণ-আয় অনুপাত ক্যালকুলেটর',
  titleEn: 'Debt-to-Income Ratio Calculator',
  descriptionBn: 'মাসিক ঋণের কিস্তি মোট আয়ের কত শতাংশ, তা বের করে ঋণের বোঝা যাচাই করুন।',
  descriptionEn: 'Find what share of your gross income goes to monthly debt payments and check how heavy the load is.',
  crumbBn: 'ঋণ-আয় অনুপাত',
  crumbEn: 'Debt-to-Income Ratio',
  relatedSlugs: ['loan-emi-calculator', 'loan-eligibility-calculator', 'mortgage-calculator'],
  icon: 'receipt',
  keywords: [
    'debt to income ratio calculator', 'dti calculator', 'good debt to income ratio',
    'ঋণ-আয় অনুপাত ক্যালকুলেটর', 'ডিটিআই ক্যালকুলেটর', 'ঋণের বোঝা হিসাব',
  ],
  sourceNote: {
    bn: 'নির্দেশনা: ৩৬% বা কম সাধারণত ভালো; অনেক ঋণদাতা ৪৩% পর্যন্ত গ্রহণ করে — CFPB-এর ৪৩% সীমা ২০২১ সালে বদলে গেলেও সংখ্যাটি প্রচলিত মানদণ্ড হিসেবে রয়ে গেছে।',
    en: 'Guidance: 36% or less is generally considered good; many lenders accept up to 43% — the CFPB’s 43% cap was replaced in 2021, but 43% remains a common lender benchmark.',
  },
  fields: [
    {
      key: 'monthlyDebt',
      kind: 'number',
      label: { bn: 'মাসিক ঋণের কিস্তি (টাকা)', en: 'Monthly debt payments (BDT)' },
      hint: { bn: 'সব ঋণের কিস্তি মিলিয়ে — লোন, ক্রেডিট কার্ডের ন্যূনতম পরিশোধসহ।', en: 'All debt payments together — loans plus minimum credit-card payments.' },
      min: 0,
      max: 10000000,
      step: 500,
      defaultValue: 15000,
    },
    {
      key: 'grossIncome',
      kind: 'number',
      label: { bn: 'মাসিক মোট আয় (টাকা)', en: 'Gross monthly income (BDT)' },
      hint: { bn: 'কর ও অন্যান্য কাটার আগের আয়।', en: 'Income before tax and other deductions.' },
      min: 1,
      max: 100000000,
      step: 1000,
      defaultValue: 60000,
    },
  ],
  example: { inputs: { monthlyDebt: 15000, grossIncome: 60000 }, headline: '25%' },
  compute: (inputs) => {
    const debt = num(inputs.monthlyDebt);
    const income = num(inputs.grossIncome);
    if (!Number.isFinite(debt) || !Number.isFinite(income)) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক কিস্তি ও মোট আয় ঠিকভাবে বসান।',
          en: 'Enter the monthly debt payments and gross income correctly.',
        },
      };
    }
    if (debt < 0 || debt > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক কিস্তি ০ থেকে ১,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Monthly debt payments must be between ৳0 and ৳10,000,000.',
        },
      };
    }
    if (income < 1 || income > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক মোট আয় ০ টাকার বেশি ও ১০,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Gross monthly income must be more than ৳0 and up to ৳100,000,000.',
        },
      };
    }
    const dti = (debt / income) * 100;
    const assessment =
      dti <= 36 ? 'স্বাস্থ্যকর / Healthy' : dti <= 43 ? 'সীমান্তে / Borderline' : 'বেশি / High';
    return {
      ok: true,
      headline: `${fmt(dti)}%`,
      headlineLabel: { bn: 'ঋণ-আয় অনুপাত (DTI)', en: 'Debt-to-income ratio (DTI)' },
      tiles: [
        { label: { bn: 'মাসিক কিস্তি', en: 'Monthly debt payments' }, value: `৳${fmt(debt)}` },
        { label: { bn: 'মাসিক মোট আয়', en: 'Gross monthly income' }, value: `৳${fmt(income)}` },
        { label: { bn: 'মূল্যায়ন', en: 'Assessment' }, value: assessment },
      ],
      note: {
        bn: '৩৬% বা কম সাধারণত ভালো ধরা হয়; ৪৩%-এর উপরে গেলে নতুন ঋণ পাওয়া কঠিন হয়। অনুপাত কমাতে কিস্তি কমান বা আয় বাড়ান।',
        en: '36% or less is generally considered good; above 43% new borrowing gets hard. Lower the ratio by cutting debt payments or raising income.',
      },
      copyText: `Debt-to-income ratio: ${fmt(dti)}% (৳${fmt(debt)} debt on ৳${fmt(income)} gross income) — ${assessment}.`,
    };
  },
};
