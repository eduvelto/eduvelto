// Eduvelto — Dividend Yield Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Dividend yield: annual dividend per share divided by the current
// share price, times 100. A share count is included so the yearly
// dividend income is shown too. A yield moves when the price moves —
// a falling price lifts the yield even if the payout never changes.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Lakh grouping (en-IN); tiny non-zero values keep 6 decimals so
  // they never display as exactly 0 (depth15B).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-IN', { maximumFractionDigits: digits });
}

export const dividendYieldCalculatorSpec: GeneratedToolSpec = {
  slug: 'dividend-yield-calculator',
  category: 'finance',
  titleBn: 'লভ্যাংশের হার ক্যালকুলেটর',
  titleEn: 'Dividend Yield Calculator',
  descriptionBn: 'একটি শেয়ারের বার্ষিক লভ্যাংশ ও বর্তমান দাম থেকে লভ্যাংশের হার শতাংশে হিসাব করুন।',
  descriptionEn: 'Work out the dividend yield in percent from a share’s annual dividend per share and its price.',
  crumbBn: 'লভ্যাংশের হার',
  crumbEn: 'Dividend Yield',
  relatedSlugs: ['roi-calculator', 'profit-margin-calculator', 'inflation-calculator'],
  icon: 'receipt',
  keywords: [
    'dividend yield calculator', 'dividend yield formula', 'annual dividend per share',
    'লভ্যাংশের হার ক্যালকুলেটর', 'ডিভিডেন্ড ইল্ড', 'dividend income calculator',
  ],
  sourceNote: {
    bn: 'সংজ্ঞা: লভ্যাংশের হার = (প্রতি শেয়ারে বার্ষিক লভ্যাংশ ÷ বর্তমান শেয়ার দাম) × ১০০ (ডিসেম্বর ২০২৬)।',
    en: 'Definition: dividend yield = (annual dividend per share ÷ current share price) × 100 (December 2026).',
  },
  fields: [
    {
      key: 'dividend',
      kind: 'number',
      label: { bn: 'প্রতি শেয়ারে বার্ষিক লভ্যাংশ (৳)', en: 'Annual dividend per share (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 2,
    },
    {
      key: 'price',
      kind: 'number',
      label: { bn: 'বর্তমান শেয়ার দাম (৳)', en: 'Current share price (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 50,
    },
    {
      key: 'shares',
      kind: 'number',
      label: { bn: 'আপনার শেয়ার সংখ্যা', en: 'Number of shares you hold' },
      min: 0,
      step: 1,
      defaultValue: 100,
    },
  ],
  example: { inputs: { dividend: 2, price: 50, shares: 100 }, headline: '4%' },
  compute: (inputs) => {
    const dividend = num(inputs.dividend);
    const price = num(inputs.price);
    const shares = num(inputs.shares);
    if (!Number.isFinite(dividend) || !Number.isFinite(price) || !Number.isFinite(shares) || dividend < 0 || dividend > 1e9 || shares < 0 || shares > 1e12 || !Number.isInteger(shares)) {
      return {
        ok: false,
        error: {
          bn: 'লভ্যাংশ, দাম ও শেয়ার সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the dividend, price and share count correctly.',
        },
      };
    }
    if (price <= 0 || price > 1e9) {
      return {
        ok: false,
        error: {
          bn: 'শেয়ারের দাম ০-এর বেশি হতে হবে — ০ দিয়ে ভাগ করা যায় না।',
          en: 'The share price must be greater than 0 — division by zero is not possible.',
        },
      };
    }
    const yieldPct = (dividend / price) * 100;
    if (!Number.isFinite(yieldPct) || !Number.isFinite(dividend * shares)) {
      return {
        ok: false,
        error: {
          bn: 'অঙ্কটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট মান বসান।',
          en: 'That amount is too large to show exactly — enter smaller values.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(yieldPct)}%`,
      headlineLabel: { bn: 'লভ্যাংশের হার', en: 'Dividend yield' },
      tiles: [
        { label: { bn: 'বার্ষিক লভ্যাংশের আয়', en: 'Annual dividend income' }, value: `৳${fmt(dividend * shares)}` },
        { label: { bn: 'প্রতি শেয়ারে লভ্যাংশ', en: 'Dividend per share' }, value: `৳${fmt(dividend)}` },
        { label: { bn: 'শেয়ারের দাম', en: 'Share price' }, value: `৳${fmt(price)}` },
      ],
      note: {
        bn: `দাম কমলে লভ্যাংশের হার বাড়ে, দাম বাড়লে কমে — লভ্যাংশ একই থাকলেও। আগের লভ্যাংশ ভবিষ্যতের লভ্যাংশের নিশ্চয়তা দেয় না।`,
        en: `The yield rises when the price falls and falls when the price rises — even if the payout never changes. A past dividend does not guarantee a future one.`,
      },
      copyText: `Dividend yield: ৳${fmt(dividend)} / ৳${fmt(price)} = ${fmt(yieldPct)}%; annual income on ${fmt(shares)} shares = ৳${fmt(dividend * shares)}`,
    };
  },
};
