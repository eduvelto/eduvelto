// Eduvelto — Fitra Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Total fitra = per-person amount × family members. The per-person
// amount is user-entered; the default is the Islamic Foundation
// Bangladesh 2026 minimum (wheat/flour, ৳110 — see sourceNote).
// Rates are set again every Ramadan, so always check the current
// year's rate.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const fitraCalculatorSpec: GeneratedToolSpec = {
  slug: 'fitra-calculator',
  category: 'utility',
  titleBn: 'ফিতরা ক্যালকুলেটর',
  titleEn: 'Fitra Calculator',
  descriptionBn: 'প্রতিজনের ফিতরার পরিমাণ ও পরিবারের সদস্য সংখ্যা বসিয়ে মোট ফিতরা বের করুন।',
  descriptionEn: 'Enter the per-person fitra amount and your family size to work out the total fitra to give.',
  crumbBn: 'ফিতরা',
  crumbEn: 'Fitra',
  relatedSlugs: ['zakat-calculator', 'prayer-times', 'hijri-date-converter'],
  icon: 'mosque',
  keywords: [
    'fitra calculator', 'zakat al fitr calculator Bangladesh', 'fitra amount per person',
    'ফিতরা ক্যালকুলেটর', 'ফিতরার পরিমাণ',
  ],
  sourceNote: {
    bn: 'উৎস: ইসলামিক ফাউন্ডেশন বাংলাদেশ, জাতীয় সাদাকাতুল ফিতর নির্ধারণ কমিটি — ২০২৬ সালে (১৪৪৭ হিজরি) সর্বনিম্ন ১১০ টাকা (গম/আটা), সর্বোচ্চ ২,৮০৫ টাকা (২৫ ফেব্রুয়ারি ২০২৬; বাংলাদেশ সংবাদ সংস্থা)।',
    en: 'Source: Islamic Foundation Bangladesh, National Sadaqatul Fitr Determination Committee — 2026 (1447 Hijri) minimum ৳110 per person (wheat/flour), maximum ৳2,805 (25 Feb 2026, via Bangladesh Sangbad Sangstha).',
  },
  fields: [
    {
      key: 'perPersonAmount',
      kind: 'number',
      label: { bn: 'প্রতিজনের ফিতরা (টাকা)', en: 'Fitra per person (taka)' },
      min: 1,
      max: 10000,
      step: 1,
      defaultValue: 110,
    },
    {
      key: 'members',
      kind: 'number',
      label: { bn: 'পরিবারের সদস্য সংখ্যা', en: 'Family members' },
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { perPersonAmount: 110, members: 5 }, headline: '৳550' },
  compute: (inputs) => {
    const perPerson = num(inputs.perPersonAmount);
    const members = num(inputs.members);
    if (!Number.isFinite(perPerson) || !Number.isFinite(members)) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিজনের ফিতরা ও সদস্য সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the per-person fitra amount and the number of members correctly.',
        },
      };
    }
    if (perPerson < 1 || perPerson > 10000 || members < 1 || members > 50 || !Number.isInteger(members)) {
      return {
        ok: false,
        error: {
          bn: 'ফিতরা ১ থেকে ১০,০০০ টাকার মধ্যে এবং সদস্য সংখ্যা ১ থেকে ৫০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Fitra must be between 1 and 10,000 taka, and members a whole number between 1 and 50.',
        },
      };
    }
    const total = perPerson * members;
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট ফিতরা', en: 'Total fitra' },
      tiles: [
        { label: { bn: 'প্রতিজনের ফিতরা', en: 'Fitra per person' }, value: `৳${fmt(perPerson)}` },
        { label: { bn: 'সদস্য সংখ্যা', en: 'Family members' }, value: fmt(members) },
        { label: { bn: 'মোট ফিতরা', en: 'Total fitra' }, value: `৳${fmt(total)}` },
      ],
      note: {
        bn: 'ফিতরা ঈদের নামাজের আগেই দিতে হয়। গম, যব, খেজুর ও কিশমিশের হিসাবে পরিমাণ আলাদা হয় — প্রতি বছর নতুন হার ঘোষণা হয়, তাই চলতি বছরের হার দেখে নিন।',
        en: 'Fitra is due before the Eid prayer. The amount differs by item (wheat, barley, dates, raisins) — a new rate is announced every year, so check the current year’s rate.',
      },
      copyText: `Fitra: ৳${fmt(perPerson)} per person × ${fmt(members)} members ≈ ৳${fmt(total)}.`,
    };
  },
};
