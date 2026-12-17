// Eduvelto — Income Tax Rebate Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Assessment year 2025-26 (Income Tax Act 2023): the rebate is the
// lowest of 3% of taxable income, 15% of the eligible investment and
// ৳10,00,000. Only eligible investments count — sanchayapatra, life
// insurance premium, DPS and approved shares or funds, within their
// own limits.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero amounts keep 6 decimals so they never display as ৳0 (depth17A).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const incomeTaxRebateCalculatorSpec: GeneratedToolSpec = {
  slug: 'income-tax-rebate-calculator',
  category: 'finance',
  titleBn: 'আয়কর রেয়াত ক্যালকুলেটর',
  titleEn: 'Income Tax Rebate Calculator',
  descriptionBn: 'করযোগ্য আয় ও বিনিয়োগ বসিয়ে আয়কর রেয়াতের পরিমাণ বের করুন।',
  descriptionEn: 'Enter taxable income and investment to work out the income tax rebate for the year.',
  crumbBn: 'আয়কর রেয়াত',
  crumbEn: 'Tax Rebate',
  relatedSlugs: ['income-tax-calculator', 'salary-net-pay-calculator', 'zakat-calculator'],
  icon: 'taxDoc',
  keywords: [
    'income tax rebate calculator Bangladesh', 'investment rebate NBR', 'tax rebate 2025-26',
    'আয়কর রেয়াত ক্যালকুলেটর', 'বিনিয়োগ রেয়াত',
  ],
  sourceNote: {
    bn: 'উৎস: জাতীয় রাজস্ব বোর্ড (NBR) — আয়কর আইন ২০২৩, ধারা ৭৮; অর্থ অধ্যাদেশ ২০২৫ (করবর্ষ ২০২৫-২৬): রেয়াত হলো করযোগ্য আয়ের ৩%, বিনিয়োগের ১৫% ও ১০ লাখ টাকার মধ্যে সর্বনিম্ন (নভেম্বর ২০২৬)।',
    en: 'Source: National Board of Revenue (NBR) — Income Tax Act 2023, section 78; Finance Ordinance 2025 (assessment year 2025-26): the rebate is the lowest of 3% of taxable income, 15% of investment and ৳10,00,000 (November 2026).',
  },
  fields: [
    {
      key: 'taxableIncome',
      kind: 'number',
      label: { bn: 'করযোগ্য আয় (টাকা)', en: 'Taxable income (taka)' },
      min: 0,
      max: 100000000,
      step: 1,
      defaultValue: 1000000,
    },
    {
      key: 'investment',
      kind: 'number',
      label: { bn: 'বিনিয়োগ (টাকা)', en: 'Investment (taka)' },
      min: 0,
      max: 10000000,
      step: 1,
      defaultValue: 200000,
    },
  ],
  example: { inputs: { taxableIncome: 1000000, investment: 200000 }, headline: '৳30,000' },
  compute: (inputs) => {
    const income = num(inputs.taxableIncome);
    const investment = num(inputs.investment);
    if (!Number.isFinite(income) || !Number.isFinite(investment)) {
      return {
        ok: false,
        error: {
          bn: 'করযোগ্য আয় ও বিনিয়োগের পরিমাণ ঠিকভাবে বসান।',
          en: 'Enter the taxable income and investment amount correctly.',
        },
      };
    }
    if (income < 0 || income > 100000000 || investment < 0 || investment > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'করযোগ্য আয় ০ থেকে ১০,০০,০০,০০০ টাকার মধ্যে এবং বিনিয়োগ ০ থেকে ১,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Taxable income must be between 0 and 100,000,000 taka, and investment between 0 and 10,000,000 taka.',
        },
      };
    }
    const byIncome = (income * 3) / 100;
    const byInvestment = (investment * 15) / 100;
    const rebate = Math.min(byIncome, byInvestment, 1000000);
    return {
      ok: true,
      headline: `৳${fmt(rebate)}`,
      headlineLabel: { bn: 'আয়কর রেয়াত', en: 'Income tax rebate' },
      tiles: [
        { label: { bn: 'আয়কর রেয়াত', en: 'Income tax rebate' }, value: `৳${fmt(rebate)}` },
        { label: { bn: 'আয়ের ৩%', en: '3% of income' }, value: `৳${fmt(byIncome)}` },
        { label: { bn: 'বিনিয়োগের ১৫%', en: '15% of investment' }, value: `৳${fmt(byInvestment)}` },
      ],
      note: {
        bn: 'কেবল অনুমোদিত বিনিয়োগ (সঞ্চয়পত্র, জীবন বীমা, ডিপিএস, অনুমোদিত শেয়ার বা ফান্ড) রেয়াতের আওতায় আসে, প্রতিটির নিজস্ব সীমা আছে। করবর্ষ ২০২৫-২৬-এর নিয়ম ধরা হয়েছে; রিটার্ন দেওয়ার আগে NBR-এর চলতি নির্দেশনা দেখে নিন।',
        en: 'Only eligible investments (sanchayapatra, life insurance, DPS, approved shares or funds) count for the rebate, each within its own limit. The assessment year 2025-26 rule is used; check the current NBR guidance before filing.',
      },
      copyText: `Income tax rebate: lowest of 3% of income (≈৳${fmt(byIncome)}), 15% of investment (≈৳${fmt(byInvestment)}) and ৳1,000,000 ≈ ৳${fmt(rebate)}.`,
    };
  },
};
