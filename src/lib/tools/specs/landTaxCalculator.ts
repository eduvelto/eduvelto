// Eduvelto — Land Tax Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Bangladesh land development tax (ভূমি উন্নয়ন কর), per decimal per year.
// Reported schedule (in force since 2015, as reported; NOT yet
// confirmed against the official gazette schedule — 18 Dec 2026):
// agricultural land
// exempt up to 25 bigha; residential ৳10 rural, ৳20 upazila pourashava,
// ৳40 district town, ৳50 other city corporations, ৳60 large city
// corporations; commercial ৳300 in large city corporations.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits, parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const LAND_RATES: Record<string, { rate: number; bn: string; en: string }> = {
  '0': { rate: 0, bn: 'কৃষি জমি — ২৫ বিঘা পর্যন্ত করমুক্ত', en: 'Agricultural — exempt up to 25 bigha' },
  '10': { rate: 10, bn: 'আবাসিক — গ্রাম', en: 'Residential — rural' },
  '20': { rate: 20, bn: 'আবাসিক — উপজেলা পৌরসভা', en: 'Residential — upazila pourashava' },
  '40': { rate: 40, bn: 'আবাসিক — জেলা শহর', en: 'Residential — district town' },
  '50': { rate: 50, bn: 'আবাসিক — অন্যান্য সিটি করপোরেশন', en: 'Residential — other city corporation' },
  '60': { rate: 60, bn: 'আবাসিক — বড় সিটি করপোরেশন', en: 'Residential — large city corporation' },
  '300': { rate: 300, bn: 'বাণিজ্যিক — বড় সিটি করপোরেশন', en: 'Commercial — large city corporation' },
};

export const landTaxCalculatorSpec: GeneratedToolSpec = {
  slug: 'land-tax-calculator',
  category: 'finance',
  titleBn: 'ভূমি উন্নয়ন কর ক্যালকুলেটর',
  titleEn: 'Land Tax Calculator',
  descriptionBn: 'জমির পরিমাণ ও ধরন অনুযায়ী বছরে কত ভূমি উন্নয়ন কর দিতে হবে তা হিসাব করুন।',
  descriptionEn: 'Work out the yearly land development tax on your land from its area and how it is used.',
  crumbBn: 'ভূমি কর',
  crumbEn: 'Land Tax',
  relatedSlugs: ['land-measurement', 'income-tax-calculator', 'zakat-calculator'],
  icon: 'landmark',
  keywords: [
    'land tax calculator bangladesh', 'bhumi unnayan kor per decimal', 'khajna calculator',
    'ভূমি উন্নয়ন কর ক্যালকুলেটর', 'জমির খাজনা হিসাব', 'ভূমি কর প্রতি শতক',
  ],
  sourceNote: {
    bn: 'হারের তালিকা: ভূমি মন্ত্রণালয়ের প্রতিবেদিত তালিকা (২০১৫ থেকে প্রযোজ্য বলে প্রতিবেদিত) ও ভূমি উন্নয়ন কর আইন ২০২৩ — ওয়েব অনুসন্ধান, ৩ ডিসেম্বর ২০২৬। এই হারের তালিকা এখনো সরকারি গেজেটের সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি, তাই এটিকে আনুষ্ঠানিক হার ধরা যাবে না।',
    en: 'Rate table: Ministry of Land reported schedule (reported in force since 2015) and Land Development Tax Act 2023 — web search, 3 December 2026. This rate schedule has not yet been confirmed against the official gazette, so it must not be treated as the official rate list.',
  },
  fields: [
    {
      key: 'areaDecimal',
      kind: 'number',
      label: { bn: 'জমির পরিমাণ (শতক)', en: 'Land area (decimal)' },
      hint: { bn: '১ বিঘা = ৩৩ শতক, ১ একর = ১০০ শতক।', en: '1 bigha = 33 decimals, 1 acre = 100 decimals.' },
      min: 0.1,
      max: 100000,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'landCategory',
      kind: 'select',
      label: { bn: 'জমির ধরন ও এলাকা', en: 'Land type and area' },
      options: [
        { value: '0', label: { bn: 'কৃষি জমি — ২৫ বিঘা পর্যন্ত করমুক্ত', en: 'Agricultural — exempt up to 25 bigha' } },
        { value: '10', label: { bn: 'আবাসিক — গ্রাম (১০ টাকা/শতক)', en: 'Residential — rural (৳10 per decimal)' } },
        { value: '20', label: { bn: 'আবাসিক — উপজেলা পৌরসভা (২০ টাকা/শতক)', en: 'Residential — upazila pourashava (৳20 per decimal)' } },
        { value: '40', label: { bn: 'আবাসিক — জেলা শহর (৪০ টাকা/শতক)', en: 'Residential — district town (৳40 per decimal)' } },
        { value: '50', label: { bn: 'আবাসিক — অন্যান্য সিটি করপোরেশন (৫০ টাকা/শতক)', en: 'Residential — other city corporation (৳50 per decimal)' } },
        { value: '60', label: { bn: 'আবাসিক — বড় সিটি করপোরেশন (৬০ টাকা/শতক)', en: 'Residential — large city corporation (৳60 per decimal)' } },
        { value: '300', label: { bn: 'বাণিজ্যিক — বড় সিটি করপোরেশন (৩০০ টাকা/শতক)', en: 'Commercial — large city corporation (৳300 per decimal)' } },
      ],
    },
  ],
  example: { inputs: { areaDecimal: 10, landCategory: '10' }, headline: '৳100' },
  compute: (inputs) => {
    const area = num(inputs.areaDecimal);
    // Bangla-digit category strings normalise to the option values;
    // Own-property check stops 'toString'/'constructor' resolving via
    // the prototype and producing a NaN headline (depth17A).
    const catKey = normalizeBanglaDigits(typeof inputs.landCategory === 'string' ? inputs.landCategory : '');
    const cat = Object.prototype.hasOwnProperty.call(LAND_RATES, catKey) ? LAND_RATES[catKey] : undefined;
    if (!Number.isFinite(area) || !cat) {
      return {
        ok: false,
        error: {
          bn: 'জমির পরিমাণ ও ধরন ঠিকভাবে বসান।',
          en: 'Enter the land area and pick the land type correctly.',
        },
      };
    }
    if (area < 0.1 || area > 100000) {
      return {
        ok: false,
        error: {
          bn: 'জমির পরিমাণ ০.১ থেকে ১,০০,০০০ শতকের মধ্যে হতে হবে।',
          en: 'The land area must be between 0.1 and 100,000 decimals.',
        },
      };
    }
    // The exempt category only covers agricultural land up to 25 bigha
    // (25 × 33 = 825 decimals). Above that a rate applies, but this
    // table has no such rate — error honestly instead of headlining
    // a false ৳0 (depth17A). No rate is guessed here.
    if (cat.rate === 0 && area > 825) {
      return {
        ok: false,
        error: {
          bn: 'কৃষি জমি ২৫ বিঘা (৮২৫ শতক) পর্যন্ত করমুক্ত; তার বেশি হলে এই টুলে হার নেই — ভূমি অফিসে যাচাই করুন।',
          en: 'Agricultural land is exempt only up to 25 bigha (825 decimals); above that this tool has no rate — check with the land office.',
        },
      };
    }
    const tax = area * cat.rate;
    return {
      ok: true,
      headline: `৳${fmt(tax)}`,
      headlineLabel: { bn: 'বার্ষিক ভূমি উন্নয়ন কর', en: 'Yearly land development tax' },
      tiles: [
        { label: { bn: 'প্রতি শতকে হার', en: 'Rate per decimal' }, value: `৳${fmt(cat.rate)}` },
        // Tile values are language-neutral (depth17A): units live in
        // the bn/en labels, not as Bangla text inside the value.
        { label: { bn: 'জমির পরিমাণ (শতক)', en: 'Land area (decimals)' }, value: fmt(area) },
        { label: { bn: 'বার্ষিক কর', en: 'Yearly tax' }, value: `৳${fmt(tax)}` },
      ],
      note: {
        bn: 'হার এলাকা ও ব্যবহারভেদে বদলায় — গ্রামে আবাসিক ১০ টাকা থেকে বড় সিটি করপোরেশনে বাণিজ্যিক ৩০০ টাকা প্রতি শতক। কৃষি জমি ২৫ বিঘা পর্যন্ত করমুক্ত, তবে দাখিলার জন্য ১০ টাকা লাগে। হারের তালিকা এখনো সরকারি গেজেটের সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি — এটা আনুমানিক হিসাব, ভূমি অফিসে মিলিয়ে নিন।',
        en: 'Rates vary by area and use — from ৳10 per decimal for rural residential land to ৳300 for commercial land in large city corporations. Agricultural land is exempt up to 25 bigha, though a ৳10 dakhila fee applies. The rate schedule has not yet been confirmed against the official gazette — this is an estimate, confirm at the land office.',
      },
      copyText: `Land tax: ${fmt(area)} decimals, ${cat.en} at ৳${fmt(cat.rate)} per decimal → ৳${fmt(tax)} per year.`,
    };
  },
};
