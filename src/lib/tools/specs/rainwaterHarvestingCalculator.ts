// Eduvelto — Rainwater Harvesting Calculator (generated tool, 17 Dec 2026).
//
// Litres harvested = roof area (m²) × rainfall (mm) × runoff
// coefficient, because 1 mm of rain over 1 m² is exactly 1 litre.
// Square feet convert with 1 sq ft = 0.09290304 m² (0.3048²). The
// runoff coefficient is the user's own assumption — the editable
// default is labelled as such, never presented as a fixed standard.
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

const SQFT_TO_SQM = 0.09290304;

export const rainwaterHarvestingCalculatorSpec: GeneratedToolSpec = {
  slug: 'rainwater-harvesting-calculator',
  category: 'utility',
  titleBn: 'বৃষ্টির পানি সংগ্রহ ক্যালকুলেটর',
  titleEn: 'Rainwater Harvesting Calculator',
  descriptionBn: 'ছাদের ক্ষেত্রফল, বৃষ্টিপাত ও রানঅফ সহগ থেকে কত লিটার বৃষ্টির পানি সংগ্রহ করা যাবে তা হিসাব করুন।',
  descriptionEn: 'Estimate litres of rainwater you can harvest from roof area, rainfall and a runoff coefficient you enter.',
  crumbBn: 'বৃষ্টির পানি সংগ্রহ',
  crumbEn: 'Rainwater Harvesting',
  relatedSlugs: ['water-tank-calculator', 'area-calculator', 'solar-panel-calculator'],
  icon: 'droplet',
  keywords: [
    'rainwater harvesting calculator', 'roof rainwater litres calculator', 'rainfall collection calculator',
    'বৃষ্টির পানি সংগ্রহ ক্যালকুলেটর', 'ছাদ থেকে বৃষ্টির পানি হিসাব', 'বৃষ্টির পানি কত লিটার',
  ],
  sourceNote: {
    bn: 'সূত্র: লিটার = ছাদের ক্ষেত্রফল (বর্গমিটার) × বৃষ্টিপাত (মিমি) × রানঅফ সহগ; সহগটি আপনার ধরা অনুমান (ডিসেম্বর ২০২৬)।',
    en: 'Formula: litres = roof area (m²) × rainfall (mm) × runoff coefficient; the coefficient is your own assumption (December 2026).',
  },
  fields: [
    {
      key: 'roofArea',
      kind: 'number',
      label: { bn: 'ছাদের ক্ষেত্রফল', en: 'Roof area' },
      hint: { bn: 'যে ছাদ থেকে পানি সংগ্রহ করবেন তার ক্ষেত্রফল বসান।', en: 'Enter the area of the roof you will collect from.' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 100,
    },
    {
      key: 'areaUnit',
      kind: 'select',
      label: { bn: 'ক্ষেত্রফলের একক', en: 'Area unit' },
      options: [
        { value: 'sqm', label: { bn: 'বর্গমিটার', en: 'Square metres' } },
        { value: 'sqft', label: { bn: 'বর্গফুট', en: 'Square feet' } },
      ],
    },
    {
      key: 'rainfallMm',
      kind: 'number',
      label: { bn: 'বৃষ্টিপাত (মিলিমিটার)', en: 'Rainfall (mm)' },
      hint: { bn: 'একবারের বৃষ্টি, এক মাস বা এক মৌসুম — যে সময়ের হিসাব চান সেই বৃষ্টিপাত বসান।', en: 'Enter the rainfall for the period you want: one shower, a month or a season.' },
      min: 0.1,
      max: 10000,
      step: 1,
      defaultValue: 50,
    },
    {
      key: 'runoffCoefficient',
      kind: 'number',
      label: { bn: 'রানঅফ সহগ (০–১)', en: 'Runoff coefficient (0–1)' },
      hint: {
        bn: 'অনুমান মাত্র: ছাদ থেকে কত অংশ পানি আসলে সংগ্রহ হয়। ০.৮ শুধু শুরুর ধারণা, নিজের ছাদ অনুযায়ী বদলে নিন।',
        en: 'An assumption only: the share of rain that actually reaches the tank. 0.8 is just a starting guess — change it for your roof.',
      },
      min: 0.01,
      max: 1,
      step: 0.05,
      defaultValue: 0.8,
    },
    {
      key: 'tankSizeLitres',
      kind: 'number',
      label: { bn: 'ট্যাংকের আকার (লিটার, ঐচ্ছিক)', en: 'Tank size (litres, optional)' },
      hint: { bn: 'ট্যাংক কত শতাংশ ভরবে জানতে বসান; না চাইলে শূন্য রাখুন।', en: 'Enter it to see how full the tank gets, or leave zero.' },
      min: 0,
      max: 10000000,
      step: 100,
      defaultValue: 5000,
    },
    {
      key: 'dailyUseLitres',
      kind: 'number',
      label: { bn: 'দৈনিক ব্যবহার (লিটার, ঐচ্ছিক)', en: 'Daily use (litres, optional)' },
      hint: { bn: 'সংগ্রহ করা পানি কত দিন চলবে জানতে বসান; না চাইলে শূন্য রাখুন।', en: 'Enter it to see how many days the water lasts, or leave zero.' },
      min: 0,
      max: 1000000,
      step: 10,
      defaultValue: 200,
    },
  ],
  example: {
    inputs: { roofArea: 100, areaUnit: 'sqm', rainfallMm: 50, runoffCoefficient: 0.8, tankSizeLitres: 5000, dailyUseLitres: 200 },
    headline: '4,000 লিটার',
  },
  compute: (inputs) => {
    const roofArea = num(inputs.roofArea);
    const areaUnit = typeof inputs.areaUnit === 'string' ? inputs.areaUnit : '';
    const rainfallMm = num(inputs.rainfallMm);
    const coefficient = num(inputs.runoffCoefficient);
    const tankSize = num(inputs.tankSizeLitres);
    const dailyUse = num(inputs.dailyUseLitres);
    if (areaUnit !== 'sqm' && areaUnit !== 'sqft') {
      return {
        ok: false,
        error: {
          bn: 'ক্ষেত্রফলের একক বাছুন — বর্গমিটার বা বর্গফুট।',
          en: 'Choose the area unit — square metres or square feet.',
        },
      };
    }
    if (![roofArea, rainfallMm, coefficient, tankSize, dailyUse].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'ছাদের ক্ষেত্রফল, বৃষ্টিপাত ও রানঅফ সহগ ঠিকভাবে বসান।',
          en: 'Enter the roof area, rainfall and runoff coefficient correctly.',
        },
      };
    }
    if (roofArea < 1 || roofArea > 100000 || rainfallMm < 0.1 || rainfallMm > 10000
      || coefficient <= 0 || coefficient > 1 || tankSize < 0 || tankSize > 10000000
      || dailyUse < 0 || dailyUse > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'ক্ষেত্রফল ১–১,০০,০০০, বৃষ্টিপাত ০.১–১০,০০০ মিমি ও রানঅফ সহগ ০-এর বেশি থেকে ১-এর মধ্যে হতে হবে।',
          en: 'Area must be 1–100,000, rainfall 0.1–10,000 mm and the runoff coefficient above 0 and at most 1.',
        },
      };
    }
    const areaSqm = areaUnit === 'sqft' ? roofArea * SQFT_TO_SQM : roofArea;
    const litres = areaSqm * rainfallMm * coefficient;
    const tankPercent = tankSize > 0 ? (litres / tankSize) * 100 : null;
    const days = dailyUse > 0 ? litres / dailyUse : null;
    return {
      ok: true,
      headline: `${fmt(litres)} লিটার`,
      headlineLabel: { bn: 'সংগ্রহ করা যাবে এমন পানি', en: 'Rainwater you can harvest' },
      tiles: [
        { label: { bn: 'ছাদের ক্ষেত্রফল (বর্গমিটার)', en: 'Roof area (m²)' }, value: `${fmt(areaSqm)} m²` },
        { label: { bn: 'ঘনমিটারে', en: 'In cubic metres' }, value: `${fmt(litres / 1000)} m³` },
        {
          label: { bn: 'ট্যাংক কত শতাংশ ভরবে', en: 'How full the tank gets' },
          value: tankPercent === null ? '—' : `${fmt(tankPercent)}%`,
        },
        {
          label: { bn: 'কত দিন চলবে', en: 'Days it will last' },
          value: days === null ? '—' : `${fmt(days)} দিন`,
        },
      ],
      note: {
        bn: 'সূত্র: লিটার = ক্ষেত্রফল (বর্গমিটার) × বৃষ্টিপাত (মিমি) × রানঅফ সহগ, কারণ ১ বর্গমিটারে ১ মিমি বৃষ্টি মানে ১ লিটার। বাস্তবে প্রথম বৃষ্টির পানি ছাদের ময়লা ধুয়ে আনে, আর ট্যাংক ভরে গেলে বাড়তি পানি উপচে যায় — তাই আসল সংগ্রহ কিছুটা কম হতে পারে। সংগ্রহ করা পানি শোধন ছাড়া পান করবেন না।',
        en: 'Formula: litres = area (m²) × rainfall (mm) × runoff coefficient, because 1 mm of rain on 1 m² is 1 litre. In practice the first rain washes dirt off the roof and a full tank overflows, so the real harvest can be a little less. Do not drink harvested water without treatment.',
      },
      copyText: `Rainwater harvesting: ${fmt(areaSqm)} m² roof × ${fmt(rainfallMm)} mm rain × ${fmt(coefficient)} runoff = ${fmt(litres)} litres${tankPercent === null ? '' : `, ${fmt(tankPercent)}% of a ${fmt(tankSize)} litre tank`}${days === null ? '' : `, about ${fmt(days)} days at ${fmt(dailyUse)} litres/day`}.`,
    };
  },
};
