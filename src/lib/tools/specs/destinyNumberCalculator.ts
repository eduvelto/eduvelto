// Eduvelto — Destiny Number Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Letters A=1 through Z=26; add up the letters of the full name,
// then reduce by repeated digit-summing to a single digit from 1
// to 9. Non-letters are ignored. This is a game for entertainment
// (বিনোদন) — for fun only, not a prediction.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function reduceToSingleDigit(n: number): number {
  let value = n;
  while (value > 9) {
    value = String(value)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
}

export const destinyNumberCalculatorSpec: GeneratedToolSpec = {
  slug: 'destiny-number-calculator',
  category: 'text',
  titleBn: 'ভাগ্য সংখ্যা ক্যালকুলেটর',
  titleEn: 'Destiny Number Calculator',
  descriptionBn: 'পুরো নামের অক্ষরগুলো যোগ করে আপনার ভাগ্য সংখ্যাটি বের করুন — শুধু বিনোদনের জন্য।',
  descriptionEn: 'Add up the letters of your full name to find your destiny number — just for entertainment.',
  crumbBn: 'ভাগ্য সংখ্যা',
  crumbEn: 'Destiny Number',
  relatedSlugs: ['numerology-calculator', 'baby-name-generator', 'bio-username-generator'],
  icon: 'sparkles',
  keywords: [
    'destiny number calculator', 'destiny number from name', 'name number calculator',
    'ভাগ্য সংখ্যা ক্যালকুলেটর', 'নাম থেকে ভাগ্য সংখ্যা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: ব্যবহারকারীর দেওয়া নাম — অক্ষরের মান A=১ থেকে Z=২৬, যোগফলকে বারবার অঙ্ক যোগ করে এক অঙ্কে নামানো হয় (ডিসেম্বর ২০২৬)।',
    en: 'Method: user-entered name — letter values A=1 to Z=26, reduced by repeated digit-summing to a single digit (December 2026).',
  },
  fields: [
    {
      key: 'fullName',
      kind: 'text',
      label: { bn: 'পুরো নাম (ইংরেজিতে)', en: 'Full name (in English letters)' },
      defaultText: 'Ali Hasan',
      placeholder: { bn: 'যেমন: Ali Hasan', en: 'e.g. Ali Hasan' },
    },
  ],
  example: { inputs: { fullName: 'Ali Hasan' }, headline: '2' },
  compute: (inputs) => {
    const name = (typeof inputs.fullName === 'string' ? inputs.fullName : '').trim();
    // Accented letters count as their base letter (José -> JOSE),
    // instead of being silently dropped from the sum.
    const letters = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z]/g, '');
    if (letters.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'নামের ঘরে ইংরেজি অক্ষরে নাম বসান।',
          en: 'Enter your name in English letters.',
        },
      };
    }
    const letterSum = letters
      .toUpperCase()
      .split('')
      .reduce((sum, letter) => sum + (letter.charCodeAt(0) - 64), 0);
    const destiny = reduceToSingleDigit(letterSum);
    return {
      ok: true,
      headline: fmt(destiny),
      headlineLabel: { bn: 'ভাগ্য সংখ্যা', en: 'Destiny number' },
      tiles: [
        { label: { bn: 'ভাগ্য সংখ্যা', en: 'Destiny number' }, value: fmt(destiny) },
        { label: { bn: 'অক্ষরের যোগফল', en: 'Letter sum' }, value: fmt(letterSum) },
        { label: { bn: 'নাম', en: 'Name' }, value: name },
      ],
      note: {
        bn: 'এটি শুধু বিনোদনের জন্য (বিনোদন) — মজা করে দেখার খেলা, ভবিষ্যৎ বলার কোনো উপায় নয়।',
        en: 'This is for entertainment only — a bit of fun, not a prediction about the future.',
      },
      copyText: `Destiny number for ${name}: ${fmt(destiny)} (letter sum ${fmt(letterSum)}).`,
    };
  },
};
