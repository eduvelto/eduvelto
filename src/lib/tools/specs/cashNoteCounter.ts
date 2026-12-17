// Eduvelto — Cash Note Counter (generated tool, 17 Dec 2026).
//
// Counts Bangladeshi taka notes and coins by denomination:
// total = Σ (denomination × count). Counts are whole numbers;
// Bangla digits (০-৯) are accepted by the shared renderer parser.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

const DENOMINATIONS = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1] as const;

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

const EXAMPLE_COUNTS: Record<number, number> = {
  1000: 2, 500: 3, 200: 1, 100: 4, 50: 2, 20: 3, 10: 5, 5: 4, 2: 3, 1: 6,
};

export const cashNoteCounterSpec: GeneratedToolSpec = {
  slug: 'cash-note-counter',
  category: 'finance',
  titleBn: 'টাকার নোট গণনা ক্যালকুলেটর',
  titleEn: 'Cash Note Counter',
  descriptionBn: '১০০০ থেকে ১ টাকা পর্যন্ত প্রতিটি নোট ও কয়েনের সংখ্যা বসিয়ে মোট টাকা ও মোট নোট-কয়েনের সংখ্যা হিসাব করুন।',
  descriptionEn: 'Enter how many notes and coins of each taka denomination you have to get the total amount and total piece count.',
  crumbBn: 'নোট গণনা',
  crumbEn: 'Note Counter',
  relatedSlugs: ['expense-splitter', 'budget-planner', 'bkash-nagad-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'cash note counter', 'taka note counting calculator', 'count money by denomination',
    'টাকার নোট গণনা', 'নোট গুনে মোট টাকা', 'ক্যাশ গণনা ক্যালকুলেটর',
  ],
  sourceNote: {
    bn: 'হিসাব: প্রতিটি মূল্যমান × সংখ্যা যোগ করে মোট টাকা — সংখ্যাগুলো আপনার গোনা (ডিসেম্বর ২০২৬)।',
    en: 'Method: each denomination × its count, added up — the counts are yours to enter (December 2026).',
  },
  fields: DENOMINATIONS.map((denom) => ({
    key: `count${denom}`,
    kind: 'number' as const,
    label: { bn: `${denom} টাকার নোট/কয়েন (সংখ্যা)`, en: `${denom}-taka notes/coins (count)` },
    min: 0,
    max: 1000000,
    step: 1,
    defaultValue: EXAMPLE_COUNTS[denom],
  })),
  // Hand-check: 2×1000 + 3×500 + 1×200 + 4×100 + 2×50 + 3×20 +
  // 5×10 + 4×5 + 3×2 + 6×1 = 2000+1500+200+400+100+60+50+20+6+6
  // = 4,342 taka; pieces 2+3+1+4+2+3+5+4+3+6 = 33.
  example: {
    inputs: Object.fromEntries(DENOMINATIONS.map((d) => [`count${d}`, EXAMPLE_COUNTS[d]])),
    headline: '৳4,342',
  },
  compute: (inputs) => {
    const counts = DENOMINATIONS.map((d) => num(inputs[`count${d}`]));
    if (!counts.every((c) => Number.isFinite(c) && Number.isInteger(c) && c >= 0 && c <= 1000000)) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিটি ঘরে পূর্ণ সংখ্যা বসান (না থাকলে ০) — খালি ঘর, ঋণাত্মক বা ভগ্নাংশ সংখ্যা চলবে না।',
          en: 'Enter a whole number in each field (0 if you have none) — blank fields, negative or fractional counts are not accepted.',
        },
      };
    }
    const subtotals = DENOMINATIONS.map((d, i) => d * counts[i]);
    const total = subtotals.reduce((sum, v) => sum + v, 0);
    const pieces = counts.reduce((sum, c) => sum + c, 0);
    const lines = DENOMINATIONS
      .map((d, i) => ({ d, count: counts[i], subtotal: subtotals[i] }))
      .filter((row) => row.count > 0);
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট টাকা', en: 'Total amount' },
      tiles: [
        { label: { bn: 'মোট নোট ও কয়েন', en: 'Total notes and coins' }, value: `${fmt(pieces)}টি` },
        ...lines.map((row) => ({
          label: { bn: `${row.d} টাকা × ${fmt(row.count)}`, en: `${row.d} taka × ${fmt(row.count)}` },
          value: `৳${fmt(row.subtotal)}`,
        })),
      ],
      note: {
        bn: 'যে মূল্যমানের নোট বা কয়েন নেই, সেই ঘরে শূন্য রাখুন। বাংলা অঙ্কেও (০-৯) সংখ্যা বসানো যায়।',
        en: 'Leave zero for denominations you do not have. Bangla digits (০-৯) are accepted too.',
      },
      copyText: [
        `Cash count: total ৳${fmt(total)} (${fmt(pieces)} notes/coins)`,
        ...lines.map((row) => `${row.d} taka x ${fmt(row.count)} = ৳${fmt(row.subtotal)}`),
      ].join('\n'),
    };
  },
};
