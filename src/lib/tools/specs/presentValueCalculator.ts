// Eduvelto — Present Value Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Present value with annual discounting: PV = FV / (1 + r)^n,
// with r = annual rate / 100 and n = years.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20C).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const presentValueCalculatorSpec: GeneratedToolSpec = {
  slug: 'present-value-calculator',
  category: 'finance',
  titleBn: 'বর্তমান মূল্য ক্যালকুলেটর',
  titleEn: 'Present Value Calculator',
  descriptionBn: 'ভবিষ্যতের টাকা আজকের হিসাবে কত, ছাড়ের হারে হিসাব করে জেনে নিন।',
  descriptionEn: 'Find out what a future sum of money is worth today at your chosen discount rate.',
  crumbBn: 'বর্তমান মূল্য',
  crumbEn: 'Present Value',
  relatedSlugs: ['compound-interest-calculator', 'inflation-calculator', 'retirement-corpus-calculator'],
  icon: 'vault',
  keywords: [
    'present value calculator', 'pv formula discount rate', 'what is future money worth today',
    'বর্তমান মূল্য ক্যালকুলেটর', 'টাকার বর্তমান মূল্য', 'ছাড়ের হার হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: বর্তমান মূল্য = ভবিষ্যৎ মূল্য ÷ (১ + হার)^বছর — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: present value = future value ÷ (1 + rate)^years, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'futureValue',
      kind: 'number',
      label: { bn: 'ভবিষ্যৎ মূল্য (৳)', en: 'Future value (৳)' },
      min: 0,
      max: 100000000,
      step: 1000,
      defaultValue: 200000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক ছাড়ের হার (%)', en: 'Annual discount rate (%)' },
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
  example: { inputs: { futureValue: 200000, annualRate: 8, years: 5 }, headline: '৳136,116.64' },
  compute: (inputs) => {
    const future = num(inputs.futureValue);
    const rate = num(inputs.annualRate);
    const years = num(inputs.years);
    if (!Number.isFinite(future) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'ভবিষ্যৎ মূল্য, ছাড়ের হার ও বছর ঠিকভাবে বসান।',
          en: 'Enter the future value, discount rate and years correctly.',
        },
      };
    }
    if (future < 0 || future > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'ভবিষ্যৎ মূল্য শূন্য থেকে সর্বোচ্চ ১০ কোটি টাকা হতে হবে।',
          en: 'The future value must be between ৳0 and ৳100,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 30) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক ছাড়ের হার ০% থেকে ৩০%-এর মধ্যে হতে হবে।',
          en: 'The annual discount rate must be between 0% and 30%.',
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
    // expm1/log1p keeps a tiny discount accurate instead of losing
    // it to cancellation in future − pv (depth20C).
    const logFactor = years * Math.log1p(rate / 100);
    const pv = future * Math.exp(-logFactor);
    const discount = future * -Math.expm1(-logFactor);
    return {
      ok: true,
      headline: `৳${fmt(pv)}`,
      headlineLabel: { bn: 'বর্তমান মূল্য', en: 'Present value' },
      tiles: [
        { label: { bn: 'ছাড়ের পরিমাণ', en: 'Discount amount' }, value: `৳${fmt(discount)}` },
        { label: { bn: 'ভবিষ্যৎ মূল্য', en: 'Future value' }, value: `৳${fmt(future)}` },
        { label: { bn: 'বার্ষিক হার', en: 'Annual rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: 'সময় যত দূরে, ছাড়ের হার যত বেশি, আজকের মূল্য তত কম — কারণ টাকা আজ হাতে থাকলে তা খাটিয়ে বাড়ানো যেত।',
        en: 'The further away the money and the higher the discount rate, the lower its value today — because money in hand today could be put to work and grown.',
      },
      copyText: `Present value: ৳${fmt(future)} in ${fmt(years)} years at ${fmt(rate)}% → ৳${fmt(pv)} today (discount ৳${fmt(discount)}).`,
    };
  },
};
