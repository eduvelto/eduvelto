// Eduvelto — Chinese Zodiac Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Animal index = (year − 4) mod 12; element from the year's last digit.
// Entertainment only — for fun, not a prediction.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Number field value, also accepting Bangla-digit strings (২০২৬). */
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const ANIMALS: Array<{ bn: string; en: string }> = [
  { bn: 'ইঁদুর', en: 'Rat' },
  { bn: 'ষাঁড়', en: 'Ox' },
  { bn: 'বাঘ', en: 'Tiger' },
  { bn: 'খরগোশ', en: 'Rabbit' },
  { bn: 'ড্রাগন', en: 'Dragon' },
  { bn: 'সাপ', en: 'Snake' },
  { bn: 'ঘোড়া', en: 'Horse' },
  { bn: 'ছাগল', en: 'Goat' },
  { bn: 'বানর', en: 'Monkey' },
  { bn: 'মোরগ', en: 'Rooster' },
  { bn: 'কুকুর', en: 'Dog' },
  { bn: 'শূকর', en: 'Pig' },
];

const ELEMENTS: Array<{ bn: string; en: string }> = [
  { bn: 'ধাতু', en: 'Metal' },
  { bn: 'ধাতু', en: 'Metal' },
  { bn: 'পানি', en: 'Water' },
  { bn: 'পানি', en: 'Water' },
  { bn: 'কাঠ', en: 'Wood' },
  { bn: 'কাঠ', en: 'Wood' },
  { bn: 'আগুন', en: 'Fire' },
  { bn: 'আগুন', en: 'Fire' },
  { bn: 'মাটি', en: 'Earth' },
  { bn: 'মাটি', en: 'Earth' },
];

export const chineseZodiacCalculatorSpec: GeneratedToolSpec = {
  slug: 'chinese-zodiac-calculator',
  category: 'utility',
  titleBn: 'চীনা রাশি ক্যালকুলেটর',
  titleEn: 'Chinese Zodiac Calculator',
  descriptionBn: 'জন্মসাল বসিয়ে আপনার চীনা রাশির প্রাণী ও উপাদান জেনে নিন — শুধু মজার জন্য।',
  descriptionEn: 'Enter your birth year to find your Chinese zodiac animal and element — just for fun.',
  crumbBn: 'চীনা রাশি',
  crumbEn: 'Chinese Zodiac',
  relatedSlugs: ['zodiac-sign-calculator', 'numerology-calculator', 'daily-horoscope'],
  icon: 'moon',
  keywords: [
    'chinese zodiac calculator', 'chinese zodiac animal by birth year', 'year of the horse',
    'চীনা রাশি ক্যালকুলেটর', 'জন্মসাল অনুযায়ী চীনা রাশি',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: প্রাণী = (জন্মসাল − ৪) mod ১২; উপাদান জন্মসালের শেষ অঙ্ক থেকে (ডিসেম্বর ২০২৬)।',
    en: 'Method: animal = (birth year − 4) mod 12; element from the last digit of the birth year (December 2026).',
  },
  fields: [
    {
      key: 'birthYear',
      kind: 'number',
      label: { bn: 'জন্মসাল', en: 'Birth year' },
      min: 1900,
      max: 2100,
      step: 1,
      defaultValue: 2026,
    },
  ],
  example: { inputs: { birthYear: 2026 }, headline: 'Fire Horse' },
  compute: (inputs) => {
    const year = num(inputs.birthYear);
    if (!Number.isFinite(year) || !Number.isInteger(year)) {
      return {
        ok: false,
        error: {
          bn: 'জন্মসাল পূর্ণ সংখ্যায় বসান।',
          en: 'Enter the birth year as a whole number.',
        },
      };
    }
    if (year < 1900 || year > 2100) {
      return {
        ok: false,
        error: {
          bn: 'জন্মসাল ১৯০০ থেকে ২১০০-এর মধ্যে হতে হবে।',
          en: 'The birth year must be between 1900 and 2100.',
        },
      };
    }
    const animalIndex = (year - 4) % 12;
    const animal = ANIMALS[animalIndex];
    const element = ELEMENTS[year % 10];
    return {
      ok: true,
      headline: `${element.en} ${animal.en}`,
      headlineLabel: { bn: 'চীনা রাশি', en: 'Chinese zodiac' },
      tiles: [
        { label: { bn: 'প্রাণী', en: 'Animal' }, value: `${animal.en} · ${animal.bn}` },
        { label: { bn: 'উপাদান', en: 'Element' }, value: `${element.en} · ${element.bn}` },
        { label: { bn: 'জন্মসাল', en: 'Birth year' }, value: `${year}` },
        { label: { bn: '১২ বছরের চক্রে অবস্থান', en: 'Position in the 12-year cycle' }, value: `${fmt(animalIndex + 1)} of 12` },
      ],
      note: {
        bn: 'বিনোদন — শুধু মজার জন্য। এটি কোনো ভবিষ্যদ্বাণী বা ব্যক্তিত্বের পরীক্ষা নয়।',
        en: 'ENTERTAINMENT — for fun only. This is not a prediction or a personality test.',
      },
      copyText: `Chinese zodiac: born ${year} → ${element.en} ${animal.en}.`,
    };
  },
};
