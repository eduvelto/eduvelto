// Eduvelto — Gas Cylinder Cost Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Monthly cost = cylinders per month × price per cylinder; daily cost
// = monthly cost / 30. The cylinder price is user-entered because the
// LPG price is set every month.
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

export const gasCylinderCostCalculatorSpec: GeneratedToolSpec = {
  slug: 'gas-cylinder-cost-calculator',
  category: 'utility',
  titleBn: 'গ্যাস সিলিন্ডার খরচ ক্যালকুলেটর',
  titleEn: 'Gas Cylinder Cost Calculator',
  descriptionBn: 'সিলিন্ডারের দাম ও মাসে কয়টি লাগে বসিয়ে মাসিক গ্যাস খরচ বের করুন।',
  descriptionEn: 'Enter the cylinder price and how many you use a month to work out the monthly gas cost.',
  crumbBn: 'গ্যাস সিলিন্ডার',
  crumbEn: 'Gas Cylinder',
  relatedSlugs: ['gas-bill-calculator', 'electricity-bill-calculator', 'budget-planner'],
  icon: 'flame',
  keywords: [
    'gas cylinder cost calculator', 'LPG cylinder price Bangladesh', 'monthly gas cost',
    'গ্যাস সিলিন্ডার খরচ ক্যালকুলেটর', 'এলপিজি সিলিন্ডারের দাম',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — এলপিজি সিলিন্ডারের দাম প্রতি মাসে নির্ধারিত হয়, তাই চলতি দাম বসান।',
    en: 'Source: user-entered — the LPG cylinder price is set every month, so enter the current price.',
  },
  fields: [
    {
      key: 'cylinderPrice',
      kind: 'number',
      label: { bn: 'সিলিন্ডারের দাম (টাকা)', en: 'Cylinder price (taka)' },
      min: 100,
      max: 5000,
      step: 1,
      defaultValue: 1200,
    },
    {
      key: 'cylindersPerMonth',
      kind: 'number',
      label: { bn: 'মাসে সিলিন্ডার সংখ্যা', en: 'Cylinders per month' },
      min: 0.5,
      max: 10,
      step: 0.5,
      defaultValue: 1,
    },
  ],
  example: { inputs: { cylinderPrice: 1200, cylindersPerMonth: 1 }, headline: '৳1,200' },
  compute: (inputs) => {
    const price = num(inputs.cylinderPrice);
    const count = num(inputs.cylindersPerMonth);
    if (!Number.isFinite(price) || !Number.isFinite(count)) {
      return {
        ok: false,
        error: {
          bn: 'সিলিন্ডারের দাম ও মাসে কয়টি লাগে ঠিকভাবে বসান।',
          en: 'Enter the cylinder price and how many cylinders you use a month correctly.',
        },
      };
    }
    if (price < 100 || price > 5000 || count < 0.5 || count > 10) {
      return {
        ok: false,
        error: {
          bn: 'দাম ১০০ থেকে ৫,০০০ টাকার মধ্যে এবং মাসে সিলিন্ডার ০.৫ থেকে ১০-এর মধ্যে হতে হবে।',
          en: 'Price must be between 100 and 5,000 taka, and cylinders per month between 0.5 and 10.',
        },
      };
    }
    const monthly = price * count;
    const daily = monthly / 30;
    return {
      ok: true,
      headline: `৳${fmt(monthly)}`,
      headlineLabel: { bn: 'মাসিক খরচ', en: 'Monthly cost' },
      tiles: [
        { label: { bn: 'মাসিক খরচ', en: 'Monthly cost' }, value: `৳${fmt(monthly)}` },
        { label: { bn: 'দৈনিক খরচ', en: 'Daily cost' }, value: `৳${fmt(daily)}` },
        { label: { bn: 'মাসে সিলিন্ডার', en: 'Cylinders per month' }, value: fmt(count) },
      ],
      note: {
        bn: 'এলপিজি সিলিন্ডারের দাম প্রতি মাসে নির্ধারিত হয় — হিসাবের আগে চলতি মাসের দাম বসান।',
        en: 'The LPG cylinder price is set every month — enter the current month’s price before working it out.',
      },
      copyText: `Gas cylinder cost: ৳${fmt(price)} × ${fmt(count)} cylinders = ৳${fmt(monthly)} per month (৳${fmt(daily)} per day).`,
    };
  },
};
