// Eduvelto — Caffeine Intake Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Total caffeine = coffee × 95 mg + tea × 47 mg + energy drinks ×
// 80 mg + cola × 34 mg (typical per serving, USDA FoodData Central
// and manufacturer labels), compared with the 400 mg/day limit for
// healthy adults (FDA and EFSA, 2015). Actual content varies by
// brand and preparation — read the label for exact figures.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  // Tiny positive results must not round to a fake 0.
  if (n !== 0 && Math.abs(n) < 0.005) return n.toPrecision(2);
  const digits = n !== 0 && Math.abs(n) < 0.1 ? 4 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const caffeineIntakeCalculatorSpec: GeneratedToolSpec = {
  slug: 'caffeine-intake-calculator',
  category: 'health',
  titleBn: 'ক্যাফেইন গ্রহণ ক্যালকুলেটর',
  titleEn: 'Caffeine Intake Calculator',
  descriptionBn: 'কফি, চা, এনার্জি ড্রিংক ও কোলা থেকে দিনে মোট কত ক্যাফেইন নিচ্ছেন, নিরাপদ সীমার সঙ্গে তুলনা করুন।',
  descriptionEn: 'Add up the caffeine in your coffee, tea, energy drinks and cola and compare it with the 400 mg daily limit.',
  crumbBn: 'ক্যাফেইন',
  crumbEn: 'Caffeine',
  relatedSlugs: ['water-intake-calculator', 'calorie-tdee-calculator', 'sleep-cycle-calculator'],
  icon: 'flask',
  keywords: [
    'caffeine intake calculator', 'how much caffeine per day', 'caffeine in coffee tea',
    'ক্যাফেইন গ্রহণ ক্যালকুলেটর', 'দিনে কত ক্যাফেইন', 'কফিতে ক্যাফেইন',
  ],
  sourceNote: {
    bn: 'মান: কফি ৯৫ মি.গ্রা., চা ৪৭ মি.গ্রা., এনার্জি ড্রিংক ৮০ মি.গ্রা., কোলা ৩৪ মি.গ্রা. (USDA FoodData Central); নিরাপদ সীমা ৪০০ মি.গ্রা./দিন — FDA ও EFSA, ২০১৫ (ডিসেম্বর ২০২৬)।',
    en: 'Values: coffee 95 mg, tea 47 mg, energy drink 80 mg, cola 34 mg (USDA FoodData Central); safe limit 400 mg/day for healthy adults — FDA and EFSA, 2015 (December 2026).',
  },
  fields: [
    {
      key: 'coffee',
      kind: 'number',
      label: { bn: 'কফি (কাপ)', en: 'Coffee (cups)' },
      hint: { bn: 'প্রতি কাপে প্রায় ৯৫ মি.গ্রা.', en: 'About 95 mg per cup' },
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 3,
    },
    {
      key: 'tea',
      kind: 'number',
      label: { bn: 'চা (কাপ)', en: 'Tea (cups)' },
      hint: { bn: 'প্রতি কাপে প্রায় ৪৭ মি.গ্রা.', en: 'About 47 mg per cup' },
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 2,
    },
    {
      key: 'energy',
      kind: 'number',
      label: { bn: 'এনার্জি ড্রিংক (ক্যান)', en: 'Energy drinks (cans)' },
      hint: { bn: 'প্রতি ক্যানে প্রায় ৮০ মি.গ্রা.', en: 'About 80 mg per can' },
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'cola',
      kind: 'number',
      label: { bn: 'কোলা (গ্লাস)', en: 'Cola (glasses)' },
      hint: { bn: 'প্রতি গ্লাসে প্রায় ৩৪ মি.গ্রা.', en: 'About 34 mg per glass' },
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 0,
    },
  ],
  example: { inputs: { coffee: 3, tea: 2, energy: 0, cola: 0 }, headline: '379 mg' },
  compute: (inputs) => {
    const coffee = num(inputs.coffee);
    const tea = num(inputs.tea);
    const energy = num(inputs.energy);
    const cola = num(inputs.cola);
    if (!Number.isFinite(coffee) || !Number.isFinite(tea) || !Number.isFinite(energy) || !Number.isFinite(cola)) {
      return {
        ok: false,
        error: {
          bn: 'চারটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all four numbers correctly.',
        },
      };
    }
    if (coffee < 0 || coffee > 50 || tea < 0 || tea > 50 || energy < 0 || energy > 50 || cola < 0 || cola > 50) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিটি পানীয় ০ থেকে ৫০-এর মধ্যে হতে হবে।',
          en: 'Each drink count must be between 0 and 50.',
        },
      };
    }
    const total = coffee * 95 + tea * 47 + energy * 80 + cola * 34;
    const limit = 400;
    const under = total <= limit;
    return {
      ok: true,
      headline: `${fmt(total)} mg`,
      headlineLabel: { bn: 'দৈনিক মোট ক্যাফেইন', en: 'Total daily caffeine' },
      tiles: [
        { label: { bn: 'নিরাপদ সীমা', en: 'Safe daily limit' }, value: `${fmt(limit)} mg` },
        { label: { bn: 'সীমার মধ্যে বাকি', en: 'Remaining under the limit' }, value: `${fmt(Math.max(0, limit - total))} mg` },
        {
          label: { bn: 'অবস্থা', en: 'Status' },
          value: under ? 'সীমার মধ্যে / Within limit' : 'সীমার বেশি / Over the limit',
        },
      ],
      note: {
        bn: 'এই মানগুলো সাধারণ গড় — আসল ক্যাফেইন ব্র্যান্ড ও বানানোর ধরনে বদলায়, তাই সঠিক মানের জন্য লেবেল দেখুন। ৪০০ মিলিগ্রাম সীমা সুস্থ প্রাপ্তবয়স্কদের জন্য; গর্ভবতী নারী ও শিশুদের সীমা কম, তাদের ক্ষেত্রে এই তুলনা প্রযোজ্য নয়।',
        en: 'These are typical averages — real caffeine varies by brand and preparation, so read the label for the exact figure. The 400 mg limit is for healthy adults; it is lower for pregnant women and children, so this comparison does not apply to them.',
      },
      copyText: `Daily caffeine: ${fmt(total)} mg (${fmt(coffee)} coffee, ${fmt(tea)} tea, ${fmt(energy)} energy drinks, ${fmt(cola)} cola) vs the ${fmt(limit)} mg limit`,
    };
  },
};
