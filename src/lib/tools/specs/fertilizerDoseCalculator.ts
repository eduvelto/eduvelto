// Eduvelto — Fertilizer Dose Calculator (generated tool, 17 Dec 2026).
//
// GENERIC dose scaler only: the recommended dose is whatever the user
// enters from their fertilizer packet, agriculture officer or soil
// test — no crop rate is stated, assumed or suggested here. The tool
// only scales that dose to the user's land area and split count.
// Area conversions reuse LAND_SQFT_PER_UNIT from ../landMeasurement
// (1 bigha = 33 decimal, 1 hectare = 107,636.76 sq ft), the same
// constants as the Land Measurement and Irregular Plot Area tools.
import type { GeneratedToolSpec } from './types';
import { LAND_SQFT_PER_UNIT, type LandUnit } from '../landMeasurement';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number, digits = 2): string {
  // Tiny non-zero amounts keep enough decimals so they never display
  // as a fake 0 kg / 0.0000 hectare (depth23A).
  const a = Math.abs(n);
  const needed =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.ceil(-Math.log10(a)) + 2)
      : digits;
  return n.toLocaleString('en-US', { maximumFractionDigits: needed });
}

const DOSE_UNITS: ReadonlySet<string> = new Set(['decimal', 'hectare']);
const AREA_UNITS: ReadonlySet<string> = new Set(['decimal', 'bigha', 'hectare']);

export const fertilizerDoseCalculatorSpec: GeneratedToolSpec = {
  slug: 'fertilizer-dose-calculator',
  category: 'utility',
  titleBn: 'সারের মাত্রা হিসাব ক্যালকুলেটর',
  titleEn: 'Fertilizer Dose Calculator',
  descriptionBn: 'প্যাকেট বা কৃষি কর্মকর্তার দেওয়া সারের মাত্রা ও জমির পরিমাণ বসিয়ে মোট সার, প্রতি কিস্তি ও বস্তার হিসাব করুন।',
  descriptionEn: 'Scale a recommended fertilizer dose to your land area: total kg, kg per split application and 50 kg bags needed.',
  crumbBn: 'সারের মাত্রা হিসাব',
  crumbEn: 'Fertilizer Dose',
  relatedSlugs: ['land-measurement', 'irregular-plot-area', 'land-tax-calculator'],
  icon: 'field',
  keywords: [
    'fertilizer dose calculator', 'fertilizer kg per decimal', 'fertilizer per bigha calculator',
    'সারের মাত্রা হিসাব', 'শতক প্রতি সার কত কেজি', 'বিঘা প্রতি সারের হিসাব',
  ],
  sourceNote: {
    bn: 'মাত্রা আপনার নিজের বসানো — সারের প্যাকেট, কৃষি কর্মকর্তা বা মাটি পরীক্ষার পরামর্শ থেকে নিন; এই টুল শুধু জমি অনুযায়ী হিসাব বাড়িয়ে-কমিয়ে দেয়। রূপান্তর: ১ বিঘা = ৩৩ শতক, ১ হেক্টর = ১,০৭,৬৩৬.৭৬ বর্গফুট (ডিসেম্বর ২০২৬)।',
    en: 'The dose is your own entry — take it from the fertilizer packet, an agriculture officer or a soil test; this tool only scales it to your land. Conversions: 1 bigha = 33 decimal, 1 hectare = 107,636.76 sq ft (December 2026).',
  },
  fields: [
    {
      key: 'doseKg',
      kind: 'number',
      label: { bn: 'সুপারিশ করা মাত্রা (কেজি)', en: 'Recommended dose (kg)' },
      hint: {
        bn: 'প্যাকেট, কৃষি কর্মকর্তা বা মাটি পরীক্ষা থেকে পাওয়া মাত্রা বসান — টুল নিজে কোনো মাত্রা ঠিক করে না।',
        en: 'Enter the dose from the packet, an agriculture officer or a soil test — the tool does not decide any dose itself.',
      },
      min: 0.01,
      max: 10000,
      step: 0.1,
      defaultValue: 1.2,
    },
    {
      key: 'doseUnit',
      kind: 'select',
      label: { bn: 'মাত্রা কোন এককে দেওয়া', en: 'Dose is given per' },
      options: [
        { value: 'decimal', label: { bn: 'প্রতি শতক (ডেসিমাল)', en: 'Per decimal' } },
        { value: 'hectare', label: { bn: 'প্রতি হেক্টর', en: 'Per hectare' } },
      ],
    },
    {
      key: 'areaValue',
      kind: 'number',
      label: { bn: 'জমির পরিমাণ', en: 'Land area' },
      min: 0.01,
      max: 1000000,
      step: 0.5,
      defaultValue: 33,
    },
    {
      key: 'areaUnit',
      kind: 'select',
      label: { bn: 'জমির একক', en: 'Land unit' },
      options: [
        { value: 'decimal', label: { bn: 'শতক (ডেসিমাল)', en: 'Decimal' } },
        { value: 'bigha', label: { bn: 'বিঘা', en: 'Bigha' } },
        { value: 'hectare', label: { bn: 'হেক্টর', en: 'Hectare' } },
      ],
    },
    {
      key: 'splits',
      kind: 'number',
      label: { bn: 'কয় কিস্তিতে দেবেন', en: 'Number of split applications' },
      hint: {
        bn: 'একবারে সব দিলে ১ বসান। কিস্তির সময় পরামর্শ অনুযায়ী ঠিক করুন।',
        en: 'Enter 1 if it all goes on at once. Follow your advice for split timing.',
      },
      min: 1,
      max: 24,
      step: 1,
      defaultValue: 2,
    },
  ],
  example: {
    inputs: { doseKg: 1.2, doseUnit: 'decimal', areaValue: 33, areaUnit: 'decimal', splits: 2 },
    headline: '39.6 kg',
  },
  compute: (inputs) => {
    const dose = num(inputs.doseKg);
    const doseUnit = typeof inputs.doseUnit === 'string' ? inputs.doseUnit : '';
    const area = num(inputs.areaValue);
    const areaUnit = typeof inputs.areaUnit === 'string' ? inputs.areaUnit : '';
    const splits = num(inputs.splits);
    if (!DOSE_UNITS.has(doseUnit) || !AREA_UNITS.has(areaUnit)) {
      return {
        ok: false,
        error: {
          bn: 'মাত্রা ও জমির একক তালিকা থেকে বেছে নিন।',
          en: 'Choose the dose unit and land unit from the lists.',
        },
      };
    }
    if (!Number.isFinite(dose) || dose <= 0 || dose > 10000
      || !Number.isFinite(area) || area <= 0 || area > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'মাত্রা ও জমির পরিমাণ শূন্যের বেশি সঠিক সংখ্যায় বসান।',
          en: 'Enter the dose and land area as numbers greater than zero.',
        },
      };
    }
    if (!Number.isFinite(splits) || !Number.isInteger(splits) || splits < 1 || splits > 24) {
      return {
        ok: false,
        error: {
          bn: 'কিস্তির সংখ্যা ১ থেকে ২৪-এর মধ্যে পূর্ণসংখ্যায় বসান।',
          en: 'Split applications must be a whole number between 1 and 24.',
        },
      };
    }
    const areaSqft = area * LAND_SQFT_PER_UNIT[areaUnit as LandUnit];
    const areaInDoseUnit = areaSqft / LAND_SQFT_PER_UNIT[doseUnit as LandUnit];
    const totalKg = dose * areaInDoseUnit;
    const perSplitKg = totalKg / splits;
    // Epsilon guard: an exact 50 kg can compute as 50.000000000000014
    // through the unit conversion and must still be 1 bag (depth23A).
    const bagRatio = totalKg / 50;
    const bags50 = Math.ceil(bagRatio - Math.max(1e-9, bagRatio * 1e-12));
    const areaDecimal = areaSqft / LAND_SQFT_PER_UNIT.decimal;
    const areaHectare = areaSqft / LAND_SQFT_PER_UNIT.hectare;
    if (!Number.isFinite(totalKg) || !Number.isFinite(perSplitKg) || !Number.isFinite(bags50)) {
      return {
        ok: false,
        error: {
          bn: 'সংখ্যাগুলো অনেক বড় — মাত্রা ও জমির পরিমাণ যাচাই করে আবার বসান।',
          en: 'Those numbers are too large — check the dose and land area and try again.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(totalKg)} kg`,
      headlineLabel: { bn: 'মোট সার লাগবে', en: 'Total fertilizer needed' },
      tiles: [
        { label: { bn: 'প্রতি কিস্তিতে', en: 'Per split application' }, value: `${fmt(perSplitKg)} kg` },
        { label: { bn: '৫০ কেজির বস্তা (কমপক্ষে)', en: '50 kg bags (at least)' }, value: fmt(bags50, 0) },
        { label: { bn: 'জমি শতকে', en: 'Land in decimal' }, value: `${fmt(areaDecimal)} decimal` },
        { label: { bn: 'জমি হেক্টরে', en: 'Land in hectare' }, value: `${fmt(areaHectare, 4)} hectare` },
      ],
      note: {
        bn: 'এই হিসাব শুধু আপনার বসানো মাত্রাকে জমি অনুযায়ী বাড়িয়ে-কমিয়ে দেয়। কোন ফসলে কত মাত্রা লাগবে তা সারের প্যাকেট, কৃষি কর্মকর্তা বা মাটি পরীক্ষার পরামর্শ থেকে ঠিক করুন — মাত্রা বেশি হলে ফসল ও মাটির ক্ষতি হতে পারে। বস্তার হিসাব ৫০ কেজির বস্তা ধরে উপরের দিকে গোল করা।',
        en: 'This only scales the dose you entered to your land area. Decide the right dose for your crop from the fertilizer packet, an agriculture officer or a soil test — too much can harm the crop and the soil. The bag count assumes 50 kg bags, rounded up.',
      },
      copyText: `Fertilizer dose: ${fmt(dose)} kg per ${doseUnit} × ${fmt(area)} ${areaUnit} = ${fmt(totalKg)} kg total, ${fmt(perSplitKg)} kg per split (${splits} splits), at least ${fmt(bags50, 0)} × 50 kg bags.`,
    };
  },
};
