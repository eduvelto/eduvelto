// Eduvelto — Zodiac Sign Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Tropical zodiac date ranges (Britannica): Aries Mar 21–Apr 19,
// Taurus Apr 20–May 20, Gemini May 21–Jun 21, Cancer Jun 22–Jul 22,
// Leo Jul 23–Aug 22, Virgo Aug 23–Sep 22, Libra Sep 23–Oct 23,
// Scorpio Oct 24–Nov 21, Sagittarius Nov 22–Dec 21,
// Capricorn Dec 22–Jan 19, Aquarius Jan 20–Feb 18,
// Pisces Feb 19–Mar 20. For fun only — not a prediction.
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

interface ZodiacSign {
  en: string;
  bn: string;
  start: { m: number; d: number };
  end: { m: number; d: number };
  range: string;
  element: string;
  elementBn: string;
  symbol: string;
  symbolBn: string;
}

const SIGNS: ZodiacSign[] = [
  { en: 'Aries', bn: 'মেষ', start: { m: 3, d: 21 }, end: { m: 4, d: 19 }, range: '21 Mar – 19 Apr', element: 'Fire', elementBn: 'অগ্নি', symbol: 'The Ram', symbolBn: 'ভেড়া' },
  { en: 'Taurus', bn: 'বৃষ', start: { m: 4, d: 20 }, end: { m: 5, d: 20 }, range: '20 Apr – 20 May', element: 'Earth', elementBn: 'পৃথিবী', symbol: 'The Bull', symbolBn: 'ষাঁড়' },
  { en: 'Gemini', bn: 'মিথুন', start: { m: 5, d: 21 }, end: { m: 6, d: 21 }, range: '21 May – 21 Jun', element: 'Air', elementBn: 'বায়ু', symbol: 'The Twins', symbolBn: 'যমজ' },
  { en: 'Cancer', bn: 'কর্কট', start: { m: 6, d: 22 }, end: { m: 7, d: 22 }, range: '22 Jun – 22 Jul', element: 'Water', elementBn: 'জল', symbol: 'The Crab', symbolBn: 'কাঁকড়া' },
  { en: 'Leo', bn: 'সিংহ', start: { m: 7, d: 23 }, end: { m: 8, d: 22 }, range: '23 Jul – 22 Aug', element: 'Fire', elementBn: 'অগ্নি', symbol: 'The Lion', symbolBn: 'সিংহ' },
  { en: 'Virgo', bn: 'কন্যা', start: { m: 8, d: 23 }, end: { m: 9, d: 22 }, range: '23 Aug – 22 Sep', element: 'Earth', elementBn: 'পৃথিবী', symbol: 'The Maiden', symbolBn: 'কুমারী' },
  { en: 'Libra', bn: 'তুলা', start: { m: 9, d: 23 }, end: { m: 10, d: 23 }, range: '23 Sep – 23 Oct', element: 'Air', elementBn: 'বায়ু', symbol: 'The Scales', symbolBn: 'দাঁড়িপাল্লা' },
  { en: 'Scorpio', bn: 'বৃশ্চিক', start: { m: 10, d: 24 }, end: { m: 11, d: 21 }, range: '24 Oct – 21 Nov', element: 'Water', elementBn: 'জল', symbol: 'The Scorpion', symbolBn: 'বিছা' },
  { en: 'Sagittarius', bn: 'ধনু', start: { m: 11, d: 22 }, end: { m: 12, d: 21 }, range: '22 Nov – 21 Dec', element: 'Fire', elementBn: 'অগ্নি', symbol: 'The Archer', symbolBn: 'ধনুর্ধর' },
  { en: 'Capricorn', bn: 'মকর', start: { m: 12, d: 22 }, end: { m: 1, d: 19 }, range: '22 Dec – 19 Jan', element: 'Earth', elementBn: 'পৃথিবী', symbol: 'The Sea-Goat', symbolBn: 'সাগর-ছাগল' },
  { en: 'Aquarius', bn: 'কুম্ভ', start: { m: 1, d: 20 }, end: { m: 2, d: 18 }, range: '20 Jan – 18 Feb', element: 'Air', elementBn: 'বায়ু', symbol: 'The Water Bearer', symbolBn: 'জলবাহক' },
  { en: 'Pisces', bn: 'মীন', start: { m: 2, d: 19 }, end: { m: 3, d: 20 }, range: '19 Feb – 20 Mar', element: 'Water', elementBn: 'জল', symbol: 'The Fish', symbolBn: 'মাছ' },
];

function signFor(month: number, day: number): ZodiacSign | null {
  for (const sign of SIGNS) {
    const start = sign.start.m * 100 + sign.start.d;
    const end = sign.end.m * 100 + sign.end.d;
    const value = month * 100 + day;
    if (start <= end) {
      if (value >= start && value <= end) return sign;
    } else if (value >= start || value <= end) {
      return sign;
    }
  }
  return null;
}

export const zodiacSignCalculatorSpec: GeneratedToolSpec = {
  slug: 'zodiac-sign-calculator',
  category: 'utility',
  titleBn: 'রাশিচক্র ক্যালকুলেটর',
  titleEn: 'Zodiac Sign Calculator',
  descriptionBn: 'জন্মতারিখ বসিয়ে আপনার রাশি, তার তারিখের সীমা, উপাদান ও প্রতীক জেনে নিন।',
  descriptionEn: 'Enter your birth date to find your zodiac sign, its date range, element and symbol.',
  crumbBn: 'রাশিচক্র',
  crumbEn: 'Zodiac Sign',
  relatedSlugs: ['daily-horoscope', 'moon-phase-calculator', 'bangla-date-converter'],
  icon: 'moon',
  keywords: [
    'zodiac sign calculator', 'what is my zodiac sign', 'star sign by birth date',
    'রাশিচক্র ক্যালকুলেটর', 'জন্মতারিখ দিয়ে রাশি',
  ],
  sourceNote: {
    bn: 'তারিখের সীমা: ব্রিটানিকার রাশিচক্র তালিকা অনুযায়ী (ডিসেম্বর ২০২৬)। সীমান্তের দিন বছরভেদে এক দিন এদিক-ওদিক হতে পারে।',
    en: 'Date ranges follow Britannica’s zodiac table (December 2026). Boundary days can shift by a day from year to year.',
  },
  fields: [
    {
      key: 'birthDate',
      kind: 'date',
      label: { bn: 'জন্মতারিখ', en: 'Birth date' },
      defaultText: '1990-04-15',
    },
  ],
  example: { inputs: { birthDate: '1990-04-15' }, headline: 'Aries' },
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
    const { raw, month, day } = parsed;
    const sign = signFor(month, day);
    if (!sign) {
      return {
        ok: false,
        error: {
          bn: 'এই তারিখের রাশি পাওয়া যায়নি।',
          en: 'No zodiac sign was found for this date.',
        },
      };
    }
    return {
      ok: true,
      headline: sign.en,
      headlineLabel: { bn: `আপনার রাশি: ${sign.bn}`, en: `Your zodiac sign: ${sign.en}` },
      tiles: [
        { label: { bn: 'তারিখের সীমা', en: 'Date range' }, value: sign.range },
        { label: { bn: 'উপাদান', en: 'Element' }, value: `${sign.element} (${sign.elementBn})` },
        { label: { bn: 'প্রতীক', en: 'Symbol' }, value: `${sign.symbol} (${sign.symbolBn})` },
      ],
      note: {
        bn: 'এটি শুধু মজার জন্য — রাশি কোনো ভবিষ্যদ্বাণী নয়, জীবনের সিদ্ধান্ত এতে নেবেন না।',
        en: 'This is just for fun — a zodiac sign is not a prediction, so don’t base life decisions on it.',
      },
      copyText: `Zodiac sign for ${raw}: ${sign.en} (${sign.bn}), ${sign.range}, ${sign.element}, symbol ${sign.symbol}.`,
    };
  },
};
