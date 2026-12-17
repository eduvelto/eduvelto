// Eduvelto — Qurbani Share Meat Calculator (generated tool, 17 Dec 2026).
//
// A simple division aid only: total meat divided equally among the
// shares, with optional user-entered bone/offal percentages taken off
// first and an optional total price split per share. It makes no
// religious ruling — how shares are arranged is the user's own matter.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number, digits = 2): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth23B).
  const a = Math.abs(n);
  const d =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.max(digits, Math.ceil(-Math.log10(a)) + 2))
      : digits;
  return n.toLocaleString('en-US', { maximumFractionDigits: d });
}

export const qurbaniShareMeatCalculatorSpec: GeneratedToolSpec = {
  slug: 'qurbani-share-meat-calculator',
  category: 'utility',
  titleBn: 'কোরবানির ভাগের মাংস ক্যালকুলেটর',
  titleEn: 'Qurbani Share Meat Calculator',
  descriptionBn: 'মোট মাংস ও ভাগের সংখ্যা বসিয়ে প্রতি ভাগে কত কেজি মাংস পড়বে তা হিসাব করুন।',
  descriptionEn: 'Enter the total meat and number of shares to calculate how many kilograms each share receives.',
  crumbBn: 'কোরবানির ভাগের মাংস',
  crumbEn: 'Qurbani Share Meat',
  relatedSlugs: ['zakat-calculator', 'fitra-calculator', 'bazar-budget-calculator'],
  icon: 'scale',
  keywords: [
    'qurbani share meat calculator', 'qurbani meat per share', 'cow share meat kg',
    'কোরবানির ভাগের মাংস', 'প্রতি ভাগে মাংস কত কেজি', 'গরুর ভাগের হিসাব',
  ],
  sourceNote: {
    bn: 'সাধারণ ভাগের হিসাব: প্রতি ভাগের মাংস = মোট মাংস ÷ ভাগের সংখ্যা (ডিসেম্বর ২০২৬)।',
    en: 'Simple division: meat per share = total meat ÷ number of shares (December 2026).',
  },
  fields: [
    {
      key: 'totalMeatKg',
      kind: 'number',
      label: { bn: 'মোট মাংস (কেজি)', en: 'Total meat (kg)' },
      hint: {
        bn: 'ওজন করে পাওয়া মোট মাংসের পরিমাণ কেজিতে লিখুন।',
        en: 'Enter the total weighed meat in kilograms.',
      },
      min: 0,
      max: 100000,
      step: 0.5,
      defaultValue: 140,
    },
    {
      key: 'shares',
      kind: 'number',
      label: { bn: 'ভাগের সংখ্যা', en: 'Number of shares' },
      hint: {
        bn: 'গরুতে সাধারণত ৭ ভাগ ধরা হয়; ছাগল বা ভেড়ায় ১ ভাগ বসান।',
        en: 'A cow is commonly split into 7 shares; use 1 share for a goat or sheep.',
      },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 7,
    },
    {
      key: 'bonePercent',
      kind: 'number',
      label: { bn: 'হাড় বাদ (%) — ঐচ্ছিক', en: 'Bone to deduct (%) — optional' },
      hint: {
        bn: 'হাড় আলাদা করে হিসাব করতে চাইলে শতকরা হার লিখুন, নইলে ০ রাখুন।',
        en: 'Enter a percentage if you want bone separated out, otherwise leave 0.',
      },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'offalPercent',
      kind: 'number',
      label: { bn: 'ভুঁড়ি ও অন্যান্য বাদ (%) — ঐচ্ছিক', en: 'Offal to deduct (%) — optional' },
      hint: {
        bn: 'ভুঁড়ি ইত্যাদি আলাদা করে হিসাব করতে চাইলে শতকরা হার লিখুন, নইলে ০ রাখুন।',
        en: 'Enter a percentage if you want offal separated out, otherwise leave 0.',
      },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'totalPrice',
      kind: 'number',
      label: { bn: 'মোট দাম (টাকা) — ঐচ্ছিক', en: 'Total price (taka) — optional' },
      hint: {
        bn: 'প্রতি ভাগের দাম জানতে মোট দাম লিখুন; না লাগলে ০ রাখুন।',
        en: 'Enter the total price to split it per share; leave 0 if not needed.',
      },
      min: 0,
      max: 100000000,
      step: 100,
      defaultValue: 0,
    },
  ],
  example: {
    inputs: { totalMeatKg: 140, shares: 7, bonePercent: 0, offalPercent: 0, totalPrice: 0 },
    headline: '20 kg',
  },
  compute: (inputs) => {
    const totalMeatKg = num(inputs.totalMeatKg);
    const shares = num(inputs.shares);
    const bonePercent = num(inputs.bonePercent);
    const offalPercent = num(inputs.offalPercent);
    const totalPrice = num(inputs.totalPrice);
    if (!Number.isFinite(totalMeatKg) || totalMeatKg <= 0 || totalMeatKg > 100000) {
      return {
        ok: false,
        error: {
          bn: 'মোট মাংস ০-এর বেশি কেজিতে লিখুন।',
          en: 'Enter the total meat in kilograms, above 0.',
        },
      };
    }
    if (!Number.isInteger(shares) || shares < 1 || shares > 100) {
      return {
        ok: false,
        error: {
          bn: 'ভাগের সংখ্যা ১ থেকে ১০০-এর মধ্যে পূর্ণসংখ্যায় লিখুন।',
          en: 'Enter the number of shares as a whole number between 1 and 100.',
        },
      };
    }
    if (
      !Number.isFinite(bonePercent) || bonePercent < 0 || bonePercent > 100 ||
      !Number.isFinite(offalPercent) || offalPercent < 0 || offalPercent > 100 ||
      bonePercent + offalPercent >= 100
    ) {
      return {
        ok: false,
        error: {
          bn: 'হাড় ও ভুঁড়ির শতকরা হার ০ থেকে ১০০-এর মধ্যে লিখুন; দুটি মিলে ১০০-এর কম হতে হবে।',
          en: 'Enter bone and offal percentages between 0 and 100; together they must be under 100.',
        },
      };
    }
    if (!Number.isFinite(totalPrice) || totalPrice < 0 || totalPrice > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'মোট দাম ০ থেকে ১০,০০,০০,০০০ টাকার মধ্যে লিখুন, অথবা ০ রেখে দিন।',
          en: 'Enter a total price between 0 and 100,000,000 taka, or leave it at 0.',
        },
      };
    }
    const perShareKg = totalMeatKg / shares;
    const netMeatKg = totalMeatKg * (1 - (bonePercent + offalPercent) / 100);
    const netPerShareKg = netMeatKg / shares;
    const tiles = [
      { label: { bn: 'প্রতি ভাগে মাংস (গ্রাম)', en: 'Meat per share (grams)' }, value: `${fmt(perShareKg * 1000, 0)} g` },
      { label: { bn: 'হাড়-ভুঁড়ি বাদে মোট মাংস', en: 'Net meat after bone/offal' }, value: `${fmt(netMeatKg)} kg` },
      { label: { bn: 'হাড়-ভুঁড়ি বাদে প্রতি ভাগে', en: 'Net meat per share' }, value: `${fmt(netPerShareKg)} kg` },
    ];
    if (totalPrice > 0) {
      tiles.push({
        label: { bn: 'প্রতি ভাগের দাম', en: 'Price per share' },
        value: `৳${fmt(totalPrice / shares)}`,
      });
    }
    return {
      ok: true,
      headline: `${fmt(perShareKg)} kg`,
      headlineLabel: { bn: 'প্রতি ভাগে মাংস', en: 'Meat per share' },
      tiles,
      note: {
        bn: 'এটি শুধু সমান ভাগের হিসাবের সহায়ক টুল — ভাগ কীভাবে সাজাবেন বা বণ্টন করবেন, সে সিদ্ধান্ত আপনার নিজের। হাড় ও ভুঁড়ির শতকরা হার নিজে বসালে সেই অনুযায়ী নিট মাংস আলাদা করে দেখানো হয়।',
        en: 'This is only an equal-division aid — how you arrange or distribute the shares is your own decision. If you enter bone and offal percentages, the net meat is shown separately on that basis.',
      },
      copyText: `Qurbani meat: ${fmt(totalMeatKg)} kg ÷ ${shares} shares = ${fmt(perShareKg)} kg per share${totalPrice > 0 ? `, price per share ৳${fmt(totalPrice / shares)}` : ''}.`,
    };
  },
};
