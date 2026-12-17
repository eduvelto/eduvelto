// Eduvelto — Rent Increase Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// New rent = current rent × (1 + increase% / 100); the increase amount
// is the new rent minus the current rent. The increase rate comes from
// the rental agreement, so enter the rate agreed with the landlord.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep 6 decimals so they never display as
  // exactly 0 (depth16A, same pattern as depth15B dividend).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const rentIncreaseCalculatorSpec: GeneratedToolSpec = {
  slug: 'rent-increase-calculator',
  category: 'finance',
  titleBn: 'ভাড়া বৃদ্ধি ক্যালকুলেটর',
  titleEn: 'Rent Increase Calculator',
  descriptionBn: 'বর্তমান ভাড়া ও বৃদ্ধির হার বসিয়ে নতুন ভাড়া ও বাড়তি টাকার পরিমাণ বের করুন।',
  descriptionEn: 'Enter your current rent and the increase rate to work out the new rent and the extra amount.',
  crumbBn: 'ভাড়া বৃদ্ধি',
  crumbEn: 'Rent Increase',
  relatedSlugs: ['rent-receipt-generator', 'rent-vs-buy-calculator', 'budget-planner'],
  icon: 'calculator',
  keywords: [
    'rent increase calculator', 'new rent calculator Bangladesh', 'house rent increase',
    'ভাড়া বৃদ্ধি ক্যালকুলেটর', 'নতুন ভাড়া হিসাব',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — বর্তমান ভাড়া ও বৃদ্ধির হার আপনার চুক্তি অনুযায়ী বসান।',
    en: 'Source: user-entered — enter the current rent and increase rate from your agreement.',
  },
  fields: [
    {
      key: 'currentRent',
      kind: 'number',
      label: { bn: 'বর্তমান ভাড়া (টাকা)', en: 'Current rent (taka)' },
      min: 100,
      max: 1000000,
      step: 1,
      defaultValue: 10000,
    },
    {
      key: 'increasePercent',
      kind: 'number',
      label: { bn: 'বৃদ্ধির হার (%)', en: 'Increase rate (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 10,
    },
  ],
  example: { inputs: { currentRent: 10000, increasePercent: 10 }, headline: '৳11,000' },
  compute: (inputs) => {
    const current = num(inputs.currentRent);
    const percent = num(inputs.increasePercent);
    if (!Number.isFinite(current) || !Number.isFinite(percent)) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান ভাড়া ও বৃদ্ধির হার ঠিকভাবে বসান।',
          en: 'Enter the current rent and the increase rate correctly.',
        },
      };
    }
    if (current < 100 || current > 1000000 || percent < 0 || percent > 100) {
      return {
        ok: false,
        error: {
          bn: 'ভাড়া ১০০ থেকে ১০,০০,০০০ টাকার মধ্যে এবং বৃদ্ধির হার ০ থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'Rent must be between 100 and 1,000,000 taka, and the increase rate between 0% and 100%.',
        },
      };
    }
    const increase = (current * percent) / 100;
    const newRent = current + increase;
    return {
      ok: true,
      headline: `৳${fmt(newRent)}`,
      headlineLabel: { bn: 'নতুন ভাড়া', en: 'New rent' },
      tiles: [
        { label: { bn: 'নতুন ভাড়া', en: 'New rent' }, value: `৳${fmt(newRent)}` },
        { label: { bn: 'বাড়তি টাকা', en: 'Increase amount' }, value: `৳${fmt(increase)}` },
        { label: { bn: 'বৃদ্ধির হার', en: 'Increase rate' }, value: `${fmt(percent)}%` },
      ],
      note: {
        bn: 'ভাড়া বাড়ানোর নিয়ম চুক্তিতে লেখা থাকে — নতুন ভাড়া কার্যকর করার আগে চুক্তির শর্ত দেখে নিন।',
        en: 'The rules for raising rent are written in the agreement — check its terms before the new rent takes effect.',
      },
      copyText: `Rent increase: ৳${fmt(current)} + ${fmt(percent)}% = ৳${fmt(newRent)} per month (increase ৳${fmt(increase)}).`,
    };
  },
};
