// Eduvelto — Future Value Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Future value with annual compounding: FV = P(1 + r)^n,
// with r = annual rate / 100 and n = years.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth19C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const futureValueCalculatorSpec: GeneratedToolSpec = {
  slug: 'future-value-calculator',
  category: 'finance',
  titleBn: 'ভবিষ্যৎ মূল্য ক্যালকুলেটর',
  titleEn: 'Future Value Calculator',
  descriptionBn: 'আজকের টাকা ভবিষ্যতে কত হবে, বার্ষিক চক্রবৃদ্ধি সুদের হারে হিসাব করে দেখুন।',
  descriptionEn: 'See what today’s money will be worth in the future at an annual compound interest rate.',
  crumbBn: 'ভবিষ্যৎ মূল্য',
  crumbEn: 'Future Value',
  relatedSlugs: ['compound-interest-calculator', 'savings-goal-calculator', 'cagr-calculator'],
  icon: 'growth',
  keywords: [
    'future value calculator', 'fv formula compound interest', 'what will my money be worth',
    'ভবিষ্যৎ মূল্য ক্যালকুলেটর', 'টাকার ভবিষ্যৎ মূল্য', 'চক্রবৃদ্ধি হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: ভবিষ্যৎ মূল্য = বর্তমান মূল্য × (১ + হার)^বছর, বার্ষিক চক্রবৃদ্ধি — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: future value = present value × (1 + rate)^years, annual compounding, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'presentValue',
      kind: 'number',
      label: { bn: 'বর্তমান মূল্য (৳)', en: 'Present value (৳)' },
      min: 0,
      max: 100000000,
      step: 1000,
      defaultValue: 100000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 30,
      step: 0.1,
      defaultValue: 8,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'বছর', en: 'Years' },
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { presentValue: 100000, annualRate: 8, years: 5 }, headline: '৳146,932.81' },
  compute: (inputs) => {
    const present = num(inputs.presentValue);
    const rate = num(inputs.annualRate);
    const years = num(inputs.years);
    if (!Number.isFinite(present) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান মূল্য, সুদের হার ও বছর ঠিকভাবে বসান।',
          en: 'Enter the present value, interest rate and years correctly.',
        },
      };
    }
    if (present < 0 || present > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান মূল্য শূন্য থেকে সর্বোচ্চ ১০ কোটি টাকা হতে হবে।',
          en: 'The present value must be between ৳0 and ৳100,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 30) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক সুদের হার ০% থেকে ৩০%-এর মধ্যে হতে হবে।',
          en: 'The annual interest rate must be between 0% and 30%.',
        },
      };
    }
    if (years < 1 || years > 40) {
      return {
        ok: false,
        error: {
          bn: 'বছর ১ থেকে ৪০-এর মধ্যে হতে হবে।',
          en: 'The years must be between 1 and 40.',
        },
      };
    }
    const fv = present * Math.pow(1 + rate / 100, years);
    const interest = fv - present;
    if (!Number.isFinite(fv) || !Number.isFinite(interest)) {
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
      headline: `৳${fmt(fv)}`,
      headlineLabel: { bn: 'ভবিষ্যৎ মূল্য', en: 'Future value' },
      tiles: [
        { label: { bn: 'সুদ থেকে আয়', en: 'Interest earned' }, value: `৳${fmt(interest)}` },
        { label: { bn: 'বর্তমান মূল্য', en: 'Present value' }, value: `৳${fmt(present)}` },
        { label: { bn: 'বার্ষিক হার', en: 'Annual rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: 'বার্ষিক চক্রবৃদ্ধি ধরা হয়েছে — প্রতি বছর সুদ আসলের সঙ্গে যোগ হয়ে পরের বছর আরও সুদ দেয়। কর বা মূল্যস্ফীতি এখানে ধরা হয়নি।',
        en: 'Annual compounding is assumed — each year’s interest joins the principal and earns more interest next year. Tax and inflation are not included here.',
      },
      copyText: `Future value: ৳${fmt(present)} at ${fmt(rate)}% for ${fmt(years)} years → ৳${fmt(fv)} (interest ৳${fmt(interest)}).`,
    };
  },
};
