// Eduvelto — Lucky Number Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Add up all the digits of the birth date (YYYY-MM-DD), then
// reduce by repeated digit-summing to a single digit from 1 to 9.
// This is a game for entertainment (বিনোদন) — for fun only, not
// a prediction.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

/**
 * Parse a YYYY-MM-DD birth date, accepting Bangla digits. Returns
 * 'shape' for a wrongly shaped value and 'impossible' for a date
 * that does not exist (31 Feb, 29 Feb in a non-leap year). Checked
 * arithmetically, not via Date.UTC, which maps years 0-99 onto
 * 1900-1999 and would reject real dates in those years.
 */
function parseBirthDate(
  input: unknown,
): { raw: string; year: number; month: number; day: number } | 'shape' | 'impossible' {
  const raw = normalizeBanglaDigits(String(input ?? '')).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return 'shape';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return 'impossible';
  return { raw, year, month, day };
}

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

export const luckyNumberCalculatorSpec: GeneratedToolSpec = {
  slug: 'lucky-number-calculator',
  category: 'utility',
  titleBn: 'শুভ সংখ্যা ক্যালকুলেটর',
  titleEn: 'Lucky Number Calculator',
  descriptionBn: 'জন্মতারিখের অঙ্কগুলো যোগ করে আপনার শুভ সংখ্যাটি বের করুন — শুধু বিনোদনের জন্য।',
  descriptionEn: 'Add up the digits of your birth date to find your lucky number — just for entertainment.',
  crumbBn: 'শুভ সংখ্যা',
  crumbEn: 'Lucky Number',
  relatedSlugs: ['numerology-calculator', 'chinese-zodiac-calculator', 'daily-horoscope'],
  icon: 'starClipboard',
  keywords: [
    'lucky number calculator', 'lucky number from birth date', 'birth date lucky number',
    'শুভ সংখ্যা ক্যালকুলেটর', 'জন্মতারিখ থেকে শুভ সংখ্যা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: ব্যবহারকারীর দেওয়া জন্মতারিখ — সব অঙ্ক যোগ করে বারবার অঙ্ক যোগ করে এক অঙ্কে নামানো হয় (ডিসেম্বর ২০২৬)।',
    en: 'Method: user-entered birth date — all digits are added, then reduced by repeated digit-summing to a single digit (December 2026).',
  },
  fields: [
    {
      key: 'birthDate',
      kind: 'text',
      label: { bn: 'জন্মতারিখ', en: 'Birth date' },
      defaultText: '2005-02-21',
      placeholder: { bn: 'বছর-মাস-দিন (যেমন: 2005-02-21)', en: 'YYYY-MM-DD' },
    },
  ],
  example: { inputs: { birthDate: '2005-02-21' }, headline: '3' },
  compute: (inputs) => {
    const parsed = parseBirthDate(inputs.birthDate);
    if (parsed === 'shape') {
      return {
        ok: false,
        error: {
          bn: 'সঠিক জন্মতারিখ বসান (বছর-মাস-দিন)।',
          en: 'Enter a valid birth date (year-month-day).',
        },
      };
    }
    if (parsed === 'impossible') {
      return {
        ok: false,
        error: {
          bn: 'এই তারিখটি বাস্তবে নেই — দিন ও মাস মিলিয়ে দেখুন।',
          en: 'That date does not exist — check the day and month.',
        },
      };
    }
    const { raw } = parsed;
    const digitSum = raw.replace(/-/g, '')
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
    const lucky = reduceToSingleDigit(digitSum);
    return {
      ok: true,
      headline: fmt(lucky),
      headlineLabel: { bn: 'শুভ সংখ্যা', en: 'Lucky number' },
      tiles: [
        { label: { bn: 'শুভ সংখ্যা', en: 'Lucky number' }, value: fmt(lucky) },
        { label: { bn: 'অঙ্কের যোগফল', en: 'Digit sum' }, value: fmt(digitSum) },
        { label: { bn: 'জন্মতারিখ', en: 'Birth date' }, value: raw },
      ],
      note: {
        bn: 'এটি শুধু বিনোদনের জন্য (বিনোদন) — মজা করে দেখার খেলা, ভাগ্য বলার কোনো উপায় নয়।',
        en: 'This is for entertainment only — a bit of fun, not a prediction about luck.',
      },
      copyText: `Lucky number for ${raw}: ${fmt(lucky)} (digit sum ${fmt(digitSum)}).`,
    };
  },
};
