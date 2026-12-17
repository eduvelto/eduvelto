// Eduvelto — Irregular Plot Area Calculator (generated tool, 17 Dec 2026).
//
// A four-sided plot (sides a, b, c, d in order around the plot) is
// split by one diagonal e into two triangles — (a, b, e) and
// (c, d, e) — and each triangle's area comes from Heron's formula.
// Conversions reuse LAND_SQFT_PER_UNIT from ../landMeasurement, the
// same constants as the existing Land Measurement tool:
// 1 decimal = 435.6 sq ft, 1 katha = 718.74 sq ft,
// 1 bigha = 14,374.8 sq ft, 1 acre = 43,560 sq ft.
import type { GeneratedToolSpec } from './types';
import { LAND_SQFT_PER_UNIT } from '../landMeasurement';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmtTrim(n: number): string {
  // Tiny non-zero areas keep enough decimals so they never display
  // as a fake 0 sq ft (depth23A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function fmt(n: number, digits = 2): string {
  const a = Math.abs(n);
  const needed =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.ceil(-Math.log10(a)) + 2)
      : digits;
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: needed,
  });
}

/** Heron area, or null when the three sides cannot form a triangle. */
function heronArea(x: number, y: number, z: number): number | null {
  if (x + y <= z || x + z <= y || y + z <= x) return null;
  // Kahan's stable Heron form (sides sorted a >= b >= c): the plain
  // s(s-a)(s-b)(s-c) form loses most of its digits on needle-shaped
  // triangles (depth23A).
  const [a, b, c] = [x, y, z].sort((p, q) => q - p);
  const area = 0.25 * Math.sqrt(
    (a + (b + c)) * (c - (a - b)) * (c + (a - b)) * (a + (b - c)),
  );
  return Number.isFinite(area) && area > 0 ? area : null;
}

export const irregularPlotAreaSpec: GeneratedToolSpec = {
  slug: 'irregular-plot-area',
  category: 'utility',
  titleBn: 'অনিয়মিত জমির ক্ষেত্রফল ক্যালকুলেটর',
  titleEn: 'Irregular Plot Area Calculator',
  descriptionBn: 'চার বাহু ও একটি কর্ণের মাপ থেকে অনিয়মিত জমির ক্ষেত্রফল বর্গফুট, শতক, কাঠা, বিঘা ও একরে হিসাব করুন।',
  descriptionEn: 'Work out an irregular four-sided plot’s area in square feet, decimal, katha, bigha and acre from its sides and one diagonal.',
  crumbBn: 'অনিয়মিত জমি',
  crumbEn: 'Irregular Plot',
  relatedSlugs: ['land-measurement', 'area-calculator', 'triangle-calculator'],
  icon: 'field',
  keywords: [
    'irregular plot area calculator', 'four sided plot area diagonal',
    'land area heron formula calculator', 'অনিয়মিত জমির ক্ষেত্রফল',
    'চার বাহু কর্ণ জমির হিসাব', 'জমি শতক কাঠা হিসাব',
  ],
  sourceNote: {
    bn: 'রূপান্তর: ১ শতক = ৪৩৫.৬ বর্গফুট, ১ কাঠা = ৭১৮.৭৪ বর্গফুট, ১ বিঘা = ১৪,৩৭৪.৮ বর্গফুট, ১ একর = ৪৩,৫৬০ বর্গফুট — জমি মাপার টুলের একই ধ্রুবক (ডিসেম্বর ২০২৬)।',
    en: 'Conversions: 1 decimal = 435.6 sq ft, 1 katha = 718.74 sq ft, 1 bigha = 14,374.8 sq ft, 1 acre = 43,560 sq ft — the same constants as the Land Measurement tool (December 2026).',
  },
  fields: [
    {
      key: 'sideA',
      kind: 'number',
      label: { bn: 'প্রথম বাহু (ফুট)', en: 'First side (feet)' },
      min: 0, max: 100000, step: 0.1, defaultValue: 30,
    },
    {
      key: 'sideB',
      kind: 'number',
      label: { bn: 'দ্বিতীয় বাহু (ফুট)', en: 'Second side (feet)' },
      hint: {
        bn: 'কর্ণের এক প্রান্তের কোণ থেকে শুরু করে বাহুগুলো জমির চারদিকে পরপর ক্রমে বসান।',
        en: 'Start at one end of the diagonal and enter the sides in order around the plot from there.',
      },
      min: 0, max: 100000, step: 0.1, defaultValue: 40,
    },
    {
      key: 'sideC',
      kind: 'number',
      label: { bn: 'তৃতীয় বাহু (ফুট)', en: 'Third side (feet)' },
      min: 0, max: 100000, step: 0.1, defaultValue: 30,
    },
    {
      key: 'sideD',
      kind: 'number',
      label: { bn: 'চতুর্থ বাহু (ফুট)', en: 'Fourth side (feet)' },
      min: 0, max: 100000, step: 0.1, defaultValue: 40,
    },
    {
      key: 'diagonal',
      kind: 'number',
      label: { bn: 'কর্ণ (ফুট)', en: 'Diagonal (feet)' },
      min: 0, max: 100000, step: 0.1, defaultValue: 50,
    },
  ],
  // Hand-check: sides 30, 40, 30, 40 with diagonal 50 give two
  // 30-40-50 triangles; Heron s = 60, area = √(60·30·20·10) = 600
  // sq ft each, total 1,200 sq ft = 2.7548 decimal, 1.6696 katha,
  // 0.0835 bigha, 0.0275 acre.
  example: {
    inputs: { sideA: 30, sideB: 40, sideC: 30, sideD: 40, diagonal: 50 },
    headline: '1,200 বর্গফুট',
  },
  compute: (inputs) => {
    const a = num(inputs.sideA);
    const b = num(inputs.sideB);
    const c = num(inputs.sideC);
    const d = num(inputs.sideD);
    const e = num(inputs.diagonal);
    if (![a, b, c, d, e].every((v) => Number.isFinite(v) && v > 0 && v <= 100000)) {
      return {
        ok: false,
        error: {
          bn: 'চার বাহু ও কর্ণ — সব মাপ শূন্যের বেশি হতে হবে।',
          en: 'All four sides and the diagonal must be above zero.',
        },
      };
    }
    const area1 = heronArea(a, b, e);
    const area2 = heronArea(c, d, e);
    if (area1 === null || area2 === null) {
      return {
        ok: false,
        error: {
          bn: 'এই মাপে ত্রিভুজ হয় না — কর্ণটি তার দুই পাশের বাহুজোড়ার যোগফলের চেয়ে ছোট এবং বাহুদুটির পার্থক্যের চেয়ে বড় হতে হবে। মাপ আবার যাচাই করুন।',
          en: 'These lengths cannot form triangles — the diagonal must be shorter than the sum of each pair of sides beside it, and longer than their difference. Please re-check the measurements.',
        },
      };
    }
    const sqft = area1 + area2;
    const decimal = sqft / LAND_SQFT_PER_UNIT.decimal;
    const katha = sqft / LAND_SQFT_PER_UNIT.katha;
    const bigha = sqft / LAND_SQFT_PER_UNIT.bigha;
    const acre = sqft / LAND_SQFT_PER_UNIT.acre;
    return {
      ok: true,
      headline: `${fmtTrim(sqft)} বর্গফুট`,
      headlineLabel: { bn: 'জমির ক্ষেত্রফল', en: 'Plot area' },
      tiles: [
        { label: { bn: 'শতক (ডেসিমাল)', en: 'Decimal (shotangsho)' }, value: fmt(decimal, 4) },
        { label: { bn: 'কাঠা', en: 'Katha' }, value: fmt(katha, 4) },
        { label: { bn: 'বিঘা', en: 'Bigha' }, value: fmt(bigha, 4) },
        { label: { bn: 'একর', en: 'Acre' }, value: fmt(acre, 4) },
        { label: { bn: 'প্রথম ত্রিভুজ', en: 'First triangle' }, value: `${fmtTrim(area1)} বর্গফুট` },
        { label: { bn: 'দ্বিতীয় ত্রিভুজ', en: 'Second triangle' }, value: `${fmtTrim(area2)} বর্গফুট` },
      ],
      note: {
        bn: 'কর্ণ দিয়ে জমিকে দুটি ত্রিভুজে ভাগ করে হেরনের সূত্রে ক্ষেত্রফল বের করা হয়েছে। ফল মাপের নির্ভুলতার ওপর নির্ভর করে — দলিল বা সরকারি মাপের বিকল্প নয়।',
        en: 'The diagonal splits the plot into two triangles, each measured with Heron’s formula. The result is only as accurate as your measurements — it does not replace a deed or official survey.',
      },
      copyText: `Irregular plot area: ${fmtTrim(sqft)} sq ft = ${fmt(decimal, 4)} decimal = ${fmt(katha, 4)} katha = ${fmt(bigha, 4)} bigha = ${fmt(acre, 4)} acre (sides ${a}, ${b}, ${c}, ${d} ft, diagonal ${e} ft).`,
    };
  },
};
