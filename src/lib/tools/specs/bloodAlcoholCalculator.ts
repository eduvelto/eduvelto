// Eduvelto — Blood Alcohol Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Widmark formula: BAC% = (standard drinks × 14 g of alcohol) /
// (body weight in kg × r × 10) − 0.015 × hours since the first
// drink, where r = 0.68 for men and 0.55 for women. One standard
// drink is taken as 14 g of pure alcohol. The body clears alcohol
// at about 0.015% per hour, so hours to sober ≈ BAC / 0.015.
// This is an estimate only — never drive after drinking; the only
// safe level for driving is zero.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const bloodAlcoholCalculatorSpec: GeneratedToolSpec = {
  slug: 'blood-alcohol-calculator',
  category: 'health',
  titleBn: 'রক্তে অ্যালকোহল ক্যালকুলেটর',
  titleEn: 'Blood Alcohol Calculator',
  descriptionBn: 'পানীয়ের সংখ্যা, ওজন ও সময় বসিয়ে রক্তে অ্যালকোহলের আনুমানিক মাত্রা বের করুন।',
  descriptionEn: 'Enter drinks, body weight and time to estimate your blood alcohol level with the Widmark formula.',
  crumbBn: 'অ্যালকোহল',
  crumbEn: 'Alcohol',
  relatedSlugs: ['body-water-calculator', 'calorie-tdee-calculator', 'bmi-calculator'],
  icon: 'droplet',
  keywords: [
    'blood alcohol calculator', 'BAC calculator Widmark', 'how long to sober up',
    'রক্তে অ্যালকোহল ক্যালকুলেটর', 'ব্লাড অ্যালকোহল',
  ],
  sourceNote: {
    bn: 'সূত্র: উইডমার্ক সূত্র — এক স্ট্যান্ডার্ড পানীয়ে ১৪ গ্রাম খাঁটি অ্যালকোহল; r = পুরুষ ০.৬৮, নারী ০.৫৫; প্রতি ঘণ্টায় প্রায় ০.০১৫% করে কমে (ডিসেম্বর ২০২৬)।',
    en: 'Formula: Widmark formula — one standard drink is 14 g of pure alcohol; r = 0.68 men, 0.55 women; alcohol clears at about 0.015% per hour (December 2026).',
  },
  fields: [
    {
      key: 'standardDrinks',
      kind: 'number',
      label: { bn: 'স্ট্যান্ডার্ড পানীয়ের সংখ্যা', en: 'Standard drinks' },
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 2,
    },
    {
      key: 'weightKg',
      kind: 'number',
      label: { bn: 'শরীরের ওজন (কেজি)', en: 'Body weight (kg)' },
      min: 30,
      max: 200,
      step: 1,
      defaultValue: 70,
    },
    {
      key: 'gender',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Gender' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
      ],
    },
    {
      key: 'hoursSinceFirst',
      kind: 'number',
      label: { bn: 'প্রথম পানীয়ের পর ঘণ্টা', en: 'Hours since first drink' },
      min: 0,
      max: 24,
      step: 0.5,
      defaultValue: 1,
    },
  ],
  example: { inputs: { standardDrinks: 2, weightKg: 70, gender: 'male', hoursSinceFirst: 1 }, headline: '0.044%' },
  compute: (inputs) => {
    const drinks = num(inputs.standardDrinks);
    const weightKg = num(inputs.weightKg);
    const gender = typeof inputs.gender === 'string' ? inputs.gender : inputs.gender == null ? 'male' : '';
    const hours = num(inputs.hoursSinceFirst);
    if (![drinks, weightKg, hours].every((v) => Number.isFinite(v))) {
      return {
        ok: false,
        error: {
          bn: 'সব মান ঠিকভাবে বসান।',
          en: 'Enter all values correctly.',
        },
      };
    }
    if (drinks < 1 || drinks > 20 || weightKg < 30 || weightKg > 200 || hours < 0 || hours > 24
      || (gender !== 'male' && gender !== 'female')) {
      return {
        ok: false,
        error: {
          bn: 'পানীয় ১–২০, ওজন ৩০–২০০ কেজি এবং সময় ০–২৪ ঘণ্টার মধ্যে হতে হবে।',
          en: 'Drinks must be 1–20, weight 30–200 kg, and time 0–24 hours.',
        },
      };
    }
    const r = gender === 'female' ? 0.55 : 0.68;
    const rawBac = (drinks * 14) / (weightKg * r * 10) - 0.015 * hours;
    const bac = Math.max(0, rawBac);
    const hoursToSober = bac / 0.015;
    return {
      ok: true,
      headline: `${bac.toFixed(3)}%`,
      headlineLabel: { bn: 'আনুমানিক রক্তে অ্যালকোহল', en: 'Estimated blood alcohol' },
      tiles: [
        { label: { bn: 'আনুমানিক রক্তে অ্যালকোহল', en: 'Estimated BAC' }, value: `${bac.toFixed(3)}%` },
        { label: { bn: 'স্বাভাবিক হতে সময়', en: 'Hours to sober' }, value: `${fmt(hoursToSober)} ঘণ্টা` },
        { label: { bn: 'স্ট্যান্ডার্ড পানীয়', en: 'Standard drinks' }, value: fmt(drinks) },
      ],
      note: bac >= 0.3
        ? {
            bn: 'আনুমানিক মাত্রা খুবই বেশি — এটি জীবনঝুঁকির পর্যায় হতে পারে। কেউ অসুস্থ বোধ করলে বা অচেতন হলে দেরি না করে জরুরি চিকিৎসা সহায়তা নিন। এটি কেবল অনুমান; মদ্যপানের পর কখনো গাড়ি চালাবেন না।',
            en: 'The estimated level is very high — this can be life-threatening. If anyone feels ill or loses consciousness, get emergency medical help at once. This is only an estimate; never drive after drinking.',
          }
        : {
            bn: 'এটি কেবল একটি আনুমানিক হিসাব — আসল মাত্রা খাবার, স্বাস্থ্য ও অন্যান্য কারণে আলাদা হতে পারে। মদ্যপানের পর কখনো গাড়ি চালাবেন না; গাড়ি চালানোর জন্য নিরাপদ মাত্রা শুধু শূন্য।',
            en: 'This is only an estimate — the real level varies with food, health and other factors. Never drive after drinking; the only safe level for driving is zero.',
          },
      copyText: `Blood alcohol: estimated BAC ${bac.toFixed(3)}% (${fmt(drinks)} drinks, ${fmt(weightKg)} kg), about ${fmt(hoursToSober)} hours to sober.`,
    };
  },
};
