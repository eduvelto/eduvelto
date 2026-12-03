// Eduvelto — Numerology Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Pythagorean numerology (Balliett, 1908): letters A=1, B=2, C=3,
// D=4, E=5, F=6, G=7, H=8, I=9, then J=1, K=2 and so on to Z=8.
// Life path: add all digits of the birth date, then reduce by
// digit-summing; destiny: add all letter values of the full name,
// then reduce the same way. Totals of 11, 22 or 33 are kept as
// master numbers instead of being reduced further. A tradition for
// fun and reflection — no scientific evidence behind it.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function reduceNumber(n: number): number {
  let value = n;
  while (value > 9 && value !== 11 && value !== 22 && value !== 33) {
    value = String(value)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
}

function letterValue(letter: string): number {
  const code = letter.toUpperCase().charCodeAt(0);
  if (code < 65 || code > 90) return 0;
  return ((code - 65) % 9) + 1;
}

export const numerologyCalculatorSpec: GeneratedToolSpec = {
  slug: 'numerology-calculator',
  category: 'utility',
  titleBn: 'সংখ্যাতত্ত্ব ক্যালকুলেটর',
  titleEn: 'Numerology Calculator',
  descriptionBn: 'জন্মতারিখ ও পুরো নাম বসিয়ে লাইফ পাথ ও ডেস্টিনি সংখ্যা বের করুন — পিথাগোরীয় সংখ্যাতত্ত্ব অনুযায়ী।',
  descriptionEn: 'Enter your birth date and full name to find your life path and destiny numbers in Pythagorean numerology.',
  crumbBn: 'সংখ্যাতত্ত্ব',
  crumbEn: 'Numerology',
  relatedSlugs: ['daily-horoscope', 'moon-phase-calculator', 'love-compatibility-calculator'],
  icon: 'hash',
  keywords: [
    'numerology calculator', 'life path number', 'destiny number calculator',
    'সংখ্যাতত্ত্ব ক্যালকুলেটর', 'লাইফ পাথ সংখ্যা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: পিথাগোরীয় সংখ্যাতত্ত্ব — অক্ষরের মান A=১ থেকে I=৯, J=১ থেকে শুরু (ব্যালিয়েট, The Philosophy of Numbers, ১৯০৮); ১১, ২২, ৩৩ মাস্টার সংখ্যা হিসেবে রাখা হয় (ডিসেম্বর ২০২৬)।',
    en: 'Method: Pythagorean numerology — letter values A=1 to I=9, then J=1 again (Balliett, The Philosophy of Numbers, 1908); 11, 22 and 33 are kept as master numbers (December 2026).',
  },
  fields: [
    {
      key: 'birthDate',
      kind: 'date',
      label: { bn: 'জন্মতারিখ', en: 'Birth date' },
      defaultText: '1990-04-15',
    },
    {
      key: 'fullName',
      kind: 'text',
      label: { bn: 'পুরো নাম (ইংরেজিতে)', en: 'Full name (in English letters)' },
      defaultText: 'Ali Hasan',
      placeholder: { bn: 'যেমন: Ali Hasan', en: 'e.g. Ali Hasan' },
    },
  ],
  example: { inputs: { birthDate: '1990-04-15', fullName: 'Ali Hasan' }, headline: '11' },
  compute: (inputs) => {
    const raw = String(inputs.birthDate ?? '');
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) {
      return {
        ok: false,
        error: {
          bn: 'সঠিক জন্মতারিখ বসান (বছর-মাস-দিন)।',
          en: 'Enter a valid birth date (year-month-day).',
        },
      };
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      return {
        ok: false,
        error: {
          bn: 'এই তারিখটি বাস্তবে নেই — দিন ও মাস মিলিয়ে দেখুন।',
          en: 'That date does not exist — check the day and month.',
        },
      };
    }
    const name = String(inputs.fullName ?? '').trim();
    const letters = name.replace(/[^A-Za-z]/g, '');
    if (letters.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'নামের ঘরে ইংরেজি অক্ষরে নাম বসান।',
          en: 'Enter your name in English letters.',
        },
      };
    }
    const dateDigitSum = `${match[1]}${match[2]}${match[3]}`
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
    const lifePath = reduceNumber(dateDigitSum);
    const nameSum = letters.split('').reduce((sum, letter) => sum + letterValue(letter), 0);
    const destiny = reduceNumber(nameSum);
    const masterNote =
      lifePath === 11 || lifePath === 22 || lifePath === 33
        ? 'Master number'
        : 'Single digit';
    return {
      ok: true,
      headline: fmt(lifePath),
      headlineLabel: { bn: 'লাইফ পাথ সংখ্যা', en: 'Life path number' },
      tiles: [
        { label: { bn: 'ডেস্টিনি সংখ্যা', en: 'Destiny number' }, value: fmt(destiny) },
        { label: { bn: 'জন্মতারিখের অঙ্কের যোগফল', en: 'Birth-date digit sum' }, value: fmt(dateDigitSum) },
        { label: { bn: 'নামের অক্ষরের যোগফল', en: 'Name letter sum' }, value: fmt(nameSum) },
      ],
      note: {
        bn: `লাইফ পাথ ${fmt(lifePath)} (${masterNote === 'Master number' ? 'মাস্টার সংখ্যা — আর ছোট করা হয়নি' : 'এক অঙ্কের সংখ্যা'})। অক্ষরের মান: A=১, B=২, C=৩, D=৪, E=৫, F=৬, G=৭, H=৮, I=৯, J=১…। সংখ্যাতত্ত্ব একটি পুরোনো প্রথা — এর পেছনে কোনো বৈজ্ঞানিক প্রমাণ নেই, তাই মজা হিসেবে নিন।`,
        en: `Life path ${fmt(lifePath)} (${masterNote === 'Master number' ? 'a master number, kept unreduced' : 'a single digit'}). Letter values: A=1, B=2, C=3, D=4, E=5, F=6, G=7, H=8, I=9, J=1, and so on. Numerology is an old tradition with no scientific evidence behind it — take it as fun.`,
      },
      copyText: `Numerology for ${name}, born ${raw}: life path ${fmt(lifePath)}, destiny ${fmt(destiny)} (digit sum ${fmt(dateDigitSum)}, letter sum ${fmt(nameSum)}).`,
    };
  },
};
