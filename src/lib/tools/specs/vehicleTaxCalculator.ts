// Eduvelto — Vehicle Tax Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Bangladesh Advance Income Tax (AIT) on motor vehicles, Income Tax Act
// 2023 section 153 as substituted by Finance Act 2026 (gazette 30 June
// 2026, effective 1 July 2026): up to 1500cc ৳25,000; 1501–2000cc
// ৳50,000; 2001–2500cc ৳75,000; 2501–3000cc ৳200,000; 3001–3500cc
// ৳250,000; 3501–4500cc ৳400,000; above 4500cc ৳500,000. Each
// additional vehicle of the same owner pays 50% more.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const AIT_BANDS: Record<string, { amount: number; bn: string; en: string; cc: string }> = {
  '1500': { amount: 25000, bn: '১৫০০ সিসি পর্যন্ত', en: 'Up to 1500 cc', cc: '≤1500' },
  '2000': { amount: 50000, bn: '১৫০১–২০০০ সিসি', en: '1501–2000 cc', cc: '1501–2000' },
  '2500': { amount: 75000, bn: '২০০১–২৫০০ সিসি', en: '2001–2500 cc', cc: '2001–2500' },
  '3000': { amount: 200000, bn: '২৫০১–৩০০০ সিসি', en: '2501–3000 cc', cc: '2501–3000' },
  '3500': { amount: 250000, bn: '৩০০১–৩৫০০ সিসি', en: '3001–3500 cc', cc: '3001–3500' },
  '4500': { amount: 400000, bn: '৩৫০১–৪৫০০ সিসি', en: '3501–4500 cc', cc: '3501–4500' },
  '4501': { amount: 500000, bn: '৪৫০০ সিসির বেশি', en: 'Above 4500 cc', cc: '>4500' },
};

export const vehicleTaxCalculatorSpec: GeneratedToolSpec = {
  slug: 'vehicle-tax-calculator',
  category: 'finance',
  titleBn: 'গাড়ির কর ক্যালকুলেটর',
  titleEn: 'Vehicle Tax Calculator',
  descriptionBn: 'গাড়ির ইঞ্জিনের সিসি অনুযায়ী বছরে কত অগ্রিম আয়কর দিতে হবে তা বের করুন।',
  descriptionEn: 'Work out the yearly advance income tax on a private car from its engine capacity in cc.',
  crumbBn: 'গাড়ির কর',
  crumbEn: 'Vehicle Tax',
  relatedSlugs: ['income-tax-calculator', 'auto-loan-calculator', 'fuel-cost-calculator'],
  icon: 'taxDoc',
  keywords: [
    'vehicle tax calculator bangladesh', 'car ait tax cc slab', 'advance income tax private car',
    'গাড়ির কর ক্যালকুলেটর', 'গাড়ির অগ্রিম আয়কর', 'সিসি অনুযায়ী গাড়ির কর',
  ],
  sourceNote: {
    bn: 'হার: আয়কর আইন ২০২৩-এর ধারা ১৫৩, অর্থ আইন ২০২৬ দ্বারা প্রতিস্থাপিত (গেজেট ৩০ জুন ২০২৬, ১ জুলাই ২০২৬ থেকে কার্যকর; এনবিআর) — ১৮ ডিসেম্বর ২০২৬-এ যাচাই।',
    en: 'Rates: Income Tax Act 2023, section 153, as substituted by the Finance Act 2026 (gazette 30 June 2026, effective 1 July 2026; NBR) — verified 18 Dec 2026.',
  },
  fields: [
    {
      key: 'engineCC',
      kind: 'select',
      label: { bn: 'ইঞ্জিনের ক্ষমতা (সিসি)', en: 'Engine capacity (cc)' },
      options: [
        { value: '1500', label: { bn: '১৫০০ সিসি পর্যন্ত — ২৫,০০০ টাকা', en: 'Up to 1500 cc — ৳25,000' } },
        { value: '2000', label: { bn: '১৫০১–২০০০ সিসি — ৫০,০০০ টাকা', en: '1501–2000 cc — ৳50,000' } },
        { value: '2500', label: { bn: '২০০১–২৫০০ সিসি — ৭৫,০০০ টাকা', en: '2001–2500 cc — ৳75,000' } },
        { value: '3000', label: { bn: '২৫০১–৩০০০ সিসি — ২,০০,০০০ টাকা', en: '2501–3000 cc — ৳200,000' } },
        { value: '3500', label: { bn: '৩০০১–৩৫০০ সিসি — ২,৫০,০০০ টাকা', en: '3001–3500 cc — ৳250,000' } },
        { value: '4500', label: { bn: '৩৫০১–৪৫০০ সিসি — ৪,০০,০০০ টাকা', en: '3501–4500 cc — ৳400,000' } },
        { value: '4501', label: { bn: '৪৫০০ সিসির বেশি — ৫,০০,০০০ টাকা', en: 'Above 4500 cc — ৳500,000' } },
      ],
    },
  ],
  example: { inputs: { engineCC: '1500' }, headline: '৳25,000' },
  compute: (inputs) => {
    // Bangla-digit band strings normalise to the option values;
    // Own-property check stops 'toString'/'constructor' resolving via
    // the prototype and producing a NaN headline (depth17A).
    const bandKey = normalizeBanglaDigits(typeof inputs.engineCC === 'string' ? inputs.engineCC : typeof inputs.engineCC === 'number' ? String(inputs.engineCC) : '');
    const band = Object.prototype.hasOwnProperty.call(AIT_BANDS, bandKey) ? AIT_BANDS[bandKey] : undefined;
    if (!band) {
      return {
        ok: false,
        error: {
          bn: 'ইঞ্জিনের সিসি বাছুন।',
          en: 'Pick the engine capacity.',
        },
      };
    }
    const annual = band.amount;
    return {
      ok: true,
      headline: `৳${fmt(annual)}`,
      headlineLabel: { bn: 'বার্ষিক অগ্রিম আয়কর', en: 'Yearly advance income tax' },
      tiles: [
        // Language-neutral tile value; the unit lives in the labels (depth17A).
        { label: { bn: 'ইঞ্জিনের ধাপ (সিসি)', en: 'Engine band (cc)' }, value: band.cc },
        { label: { bn: 'মাসে গড়ে', en: 'Monthly average' }, value: `৳${fmt(annual / 12)}` },
        { label: { bn: 'অতিরিক্ত গাড়ির কর', en: 'Tax on an extra car' }, value: `৳${fmt(annual * 1.5)}` },
      ],
      note: {
        bn: 'এই অগ্রিম কর আয়করের সঙ্গে সমন্বয় করা যায়; এটি শুধু বার্ষিক অগ্রিম করের অঙ্ক, নিবন্ধন বা ফিটনেস ফি এতে নেই। একই মালিকের অতিরিক্ত প্রতিটি গাড়িতে ৫০% বেশি কর লাগে।',
        en: 'This advance tax can be adjusted against income tax; it is only the yearly advance tax amount, with no registration or fitness fee included. Each additional car of the same owner pays 50% more.',
      },
      copyText: `Vehicle tax: ${band.en} → yearly advance income tax ৳${fmt(annual)} (monthly average ≈৳${fmt(annual / 12)}).`,
    };
  },
};
