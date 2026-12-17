// Eduvelto — Gold Loan Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Maximum loan = gold weight (grams) × price per gram × LTV% / 100.
// The price per gram is user-entered because the gold price changes
// daily; the loan-to-value ratio is set by the lender.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const goldLoanCalculatorSpec: GeneratedToolSpec = {
  slug: 'gold-loan-calculator',
  category: 'finance',
  titleBn: 'স্বর্ণ ঋণ ক্যালকুলেটর',
  titleEn: 'Gold Loan Calculator',
  descriptionBn: 'স্বর্ণের ওজন, প্রতি গ্রামের দাম ও ঋণের হার বসিয়ে সর্বোচ্চ স্বর্ণঋণ বের করুন।',
  descriptionEn: 'Enter the gold weight, price per gram and loan ratio to work out the maximum gold loan.',
  crumbBn: 'স্বর্ণ ঋণ',
  crumbEn: 'Gold Loan',
  relatedSlugs: ['gold-value-calculator', 'loan-emi-calculator', 'loan-eligibility-calculator'],
  icon: 'scale',
  keywords: [
    'gold loan calculator', 'gold loan Bangladesh', 'loan against gold',
    'স্বর্ণ ঋণ ক্যালকুলেটর', 'স্বর্ণের বিপরীতে ঋণ',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — স্বর্ণের দাম প্রতিদিন বদলায়, তাই চলতি বাজারদর বসান।',
    en: 'Source: user-entered — gold prices change daily, so enter the current market price per gram.',
  },
  fields: [
    {
      key: 'goldWeightGrams',
      kind: 'number',
      label: { bn: 'স্বর্ণের ওজন (গ্রাম)', en: 'Gold weight (grams)' },
      min: 0.1,
      max: 1000,
      step: 0.01,
      defaultValue: 11.664,
    },
    {
      key: 'pricePerGram',
      kind: 'number',
      label: { bn: 'প্রতি গ্রামের দাম (টাকা)', en: 'Price per gram (taka)' },
      min: 100,
      max: 50000,
      step: 1,
      defaultValue: 12000,
    },
    {
      key: 'ltvPercent',
      kind: 'number',
      label: { bn: 'ঋণের হার — LTV (%)', en: 'Loan ratio — LTV (%)' },
      min: 10,
      max: 90,
      step: 1,
      defaultValue: 70,
    },
  ],
  example: { inputs: { goldWeightGrams: 11.664, pricePerGram: 12000, ltvPercent: 70 }, headline: '৳97,977.6' },
  compute: (inputs) => {
    const weight = num(inputs.goldWeightGrams);
    const price = num(inputs.pricePerGram);
    const ltv = num(inputs.ltvPercent);
    if (!Number.isFinite(weight) || !Number.isFinite(price) || !Number.isFinite(ltv)) {
      return {
        ok: false,
        error: {
          bn: 'স্বর্ণের ওজন, প্রতি গ্রামের দাম ও ঋণের হার ঠিকভাবে বসান।',
          en: 'Enter the gold weight, price per gram and loan ratio correctly.',
        },
      };
    }
    if (weight < 0.1 || weight > 1000 || price < 100 || price > 50000 || ltv < 10 || ltv > 90) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ০.১ থেকে ১,০০০ গ্রাম, দাম ১০০ থেকে ৫০,০০০ টাকা ও ঋণের হার ১০ থেকে ৯০%-এর মধ্যে হতে হবে।',
          en: 'Weight must be between 0.1 and 1,000 grams, price between 100 and 50,000 taka, and the loan ratio between 10% and 90%.',
        },
      };
    }
    const goldValue = weight * price;
    const maxLoan = (goldValue * ltv) / 100;
    return {
      ok: true,
      headline: `৳${fmt(maxLoan)}`,
      headlineLabel: { bn: 'সর্বোচ্চ ঋণ', en: 'Maximum loan' },
      tiles: [
        { label: { bn: 'সর্বোচ্চ ঋণ', en: 'Maximum loan' }, value: `৳${fmt(maxLoan)}` },
        { label: { bn: 'স্বর্ণের মূল্য', en: 'Gold value' }, value: `৳${fmt(goldValue)}` },
        { label: { bn: 'ঋণের হার', en: 'Loan ratio' }, value: `${fmt(ltv)}%` },
      ],
      note: {
        bn: 'স্বর্ণ বন্ধক রাখার আগে চলতি বাজারদর দেখে নিন — দাম বদলালে ঋণের পরিমাণও বদলায়। সুদ ও অন্যান্য শর্ত ঋণদাতার কাছ থেকে জেনে নিন।',
        en: 'Check the current market gold price before pledging — if the price moves, the loan amount moves too. Ask the lender about interest and other terms.',
      },
      copyText: `Gold loan: ${fmt(weight)} g × ৳${fmt(price)}/g = ৳${fmt(goldValue)} value; max loan at ${fmt(ltv)}% LTV = ৳${fmt(maxLoan)}.`,
    };
  },
};
