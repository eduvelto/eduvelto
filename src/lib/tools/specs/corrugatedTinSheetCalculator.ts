// Eduvelto — Corrugated Tin Sheet Calculator (generated tool, 17 Dec 2026).
//
// Sheets needed for a rectangular roof from the roof size, the sheet
// size the user will buy, and the overlaps the user plans. No sheet
// size is stated as a standard here: the pre-filled sizes are an
// editable example only. Effective sheet size = sheet size minus
// overlap; counts round up in each direction.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero areas/costs keep enough decimals so they never
  // display as a fake 0 (depth23A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Ceil with a float guard: exact 5.7 ÷ 1.9 must be 3, not 4 (depth23A). */
function ceilExact(x: number): number {
  return Math.ceil(x - Math.max(1e-9, x * 1e-12));
}

export const corrugatedTinSheetCalculatorSpec: GeneratedToolSpec = {
  slug: 'corrugated-tin-sheet-calculator',
  category: 'utility',
  titleBn: 'ঢেউটিনের শিট হিসাব ক্যালকুলেটর',
  titleEn: 'Corrugated Tin Sheet Calculator',
  descriptionBn: 'ছাদের দৈর্ঘ্য-প্রস্থ, শিটের মাপ ও ওভারল্যাপ থেকে কতটি ঢেউটিনের শিট লাগবে এবং চাইলে মোট খরচ হিসাব করুন।',
  descriptionEn: 'Work out how many corrugated tin sheets a roof needs from the roof size, sheet size and overlaps, with an optional total cost.',
  crumbBn: 'ঢেউটিনের শিট',
  crumbEn: 'Tin Sheets',
  relatedSlugs: ['brick-calculator', 'tile-calculator', 'paint-needed-calculator'],
  icon: 'home',
  keywords: [
    'corrugated tin sheet calculator', 'how many tin sheets for a roof',
    'tin sheet quantity calculator', 'ঢেউটিনের শিট হিসাব',
    'ছাদে কত শিট টিন লাগবে', 'টিনের ছাদ খরচ হিসাব',
  ],
  sourceNote: {
    bn: 'শিটের মাপ, ওভারল্যাপ ও দাম আপনার দেওয়া — ঘরে আগে থেকে বসানো মাপ শুধু উদাহরণ, নিজের শিটের মাপ বসিয়ে নিন (ডিসেম্বর ২০২৬)।',
    en: 'Sheet size, overlaps and price are yours to enter — the pre-filled sizes are an editable example only, replace them with your sheet’s size (December 2026).',
  },
  fields: [
    {
      key: 'roofLengthFt',
      kind: 'number',
      label: { bn: 'ছাদের দৈর্ঘ্য (ফুট) — শিটের লম্বা দিক যেদিকে যাবে', en: 'Roof length (feet) — the way the sheet length runs' },
      min: 0, max: 1000, step: 0.5, defaultValue: 30,
    },
    {
      key: 'roofWidthFt',
      kind: 'number',
      label: { bn: 'ছাদের প্রস্থ (ফুট)', en: 'Roof width (feet)' },
      min: 0, max: 1000, step: 0.5, defaultValue: 20,
    },
    {
      key: 'sheetLengthFt',
      kind: 'number',
      label: { bn: 'একটি শিটের দৈর্ঘ্য (ফুট)', en: 'One sheet’s length (feet)' },
      hint: {
        bn: 'যে শিট কিনবেন তার মাপ বসান — আগে থেকে বসানোটি শুধু উদাহরণ।',
        en: 'Enter the size of the sheet you will buy — the pre-filled size is only an example.',
      },
      min: 0, max: 100, step: 0.5, defaultValue: 10,
    },
    {
      key: 'sheetWidthFt',
      kind: 'number',
      label: { bn: 'একটি শিটের প্রস্থ (ফুট)', en: 'One sheet’s width (feet)' },
      min: 0, max: 100, step: 0.5, defaultValue: 3,
    },
    {
      key: 'endOverlapIn',
      kind: 'number',
      label: { bn: 'লম্বা দিকে ওভারল্যাপ (ইঞ্চি)', en: 'Overlap along the length (inches)' },
      min: 0, max: 120, step: 0.5, defaultValue: 6,
    },
    {
      key: 'sideOverlapIn',
      kind: 'number',
      label: { bn: 'পাশাপাশি ওভারল্যাপ (ইঞ্চি)', en: 'Side overlap (inches)' },
      min: 0, max: 120, step: 0.5, defaultValue: 3,
    },
    {
      key: 'pricePerSheet',
      kind: 'number',
      label: { bn: 'প্রতি শিটের দাম (টাকা, ঐচ্ছিক)', en: 'Price per sheet (taka, optional)' },
      hint: { bn: 'দাম না জানলে শূন্য রাখুন।', en: 'Leave zero if you do not know the price.' },
      min: 0, max: 1000000, step: 1, defaultValue: 0,
    },
  ],
  // Hand-check: roof 30×20 ft, sheet 10×3 ft, end overlap 6 in
  // (0.5 ft) and side overlap 3 in (0.25 ft): effective sheet
  // 9.5×2.75 ft. Along length ceil(30/9.5) = 4, across width
  // ceil(20/2.75) = 8, total 32 sheets; roof area 600 sq ft,
  // sheets cover 32×30 = 960 sq ft before overlap.
  example: {
    inputs: {
      roofLengthFt: 30, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: 6, sideOverlapIn: 3, pricePerSheet: 1500,
    },
    headline: '32',
  },
  compute: (inputs) => {
    const roofLength = num(inputs.roofLengthFt);
    const roofWidth = num(inputs.roofWidthFt);
    const sheetLength = num(inputs.sheetLengthFt);
    const sheetWidth = num(inputs.sheetWidthFt);
    const endOverlapIn = num(inputs.endOverlapIn);
    const sideOverlapIn = num(inputs.sideOverlapIn);
    const price = num(inputs.pricePerSheet);
    if (
      ![roofLength, roofWidth].every((v) => Number.isFinite(v) && v > 0 && v <= 1000)
      || ![sheetLength, sheetWidth].every((v) => Number.isFinite(v) && v > 0 && v <= 100)
      || ![endOverlapIn, sideOverlapIn].every((v) => Number.isFinite(v) && v >= 0 && v <= 120)
      || !Number.isFinite(price) || price < 0 || price > 1000000
    ) {
      return {
        ok: false,
        error: {
          bn: 'ছাদ ও শিটের মাপ শূন্যের বেশি হতে হবে; ওভারল্যাপ ও দাম ঋণাত্মক হতে পারবে না।',
          en: 'Roof and sheet sizes must be above zero; overlaps and price cannot be negative.',
        },
      };
    }
    const effectiveLength = sheetLength - endOverlapIn / 12;
    const effectiveWidth = sheetWidth - sideOverlapIn / 12;
    if (effectiveLength <= 0 || effectiveWidth <= 0) {
      return {
        ok: false,
        error: {
          bn: 'ওভারল্যাপ শিটের মাপের চেয়ে ছোট হতে হবে — নাহলে শিটের কার্যকর মাপ থাকে না।',
          en: 'The overlap must be smaller than the sheet size — otherwise no effective sheet size is left.',
        },
      };
    }
    const alongLength = ceilExact(roofLength / effectiveLength);
    const acrossWidth = ceilExact(roofWidth / effectiveWidth);
    const sheets = alongLength * acrossWidth;
    const roofArea = roofLength * roofWidth;
    const sheetAreaTotal = sheets * sheetLength * sheetWidth;
    const cost = sheets * price;
    if (![sheets, roofArea, sheetAreaTotal, cost].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'মাপগুলো থেকে হিসাব অস্বাভাবিক বড় হচ্ছে — ছাদ, শিট ও ওভারল্যাপের মাপ যাচাই করুন।',
          en: 'Those sizes give an unrealistically large result — check the roof, sheet and overlap sizes.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(sheets),
      headlineLabel: { bn: 'শিট লাগবে', en: 'Sheets needed' },
      tiles: [
        { label: { bn: 'লম্বা দিকে শিট', en: 'Sheets along the length' }, value: fmt(alongLength) },
        { label: { bn: 'প্রস্থের দিকে শিট', en: 'Sheets across the width' }, value: fmt(acrossWidth) },
        { label: { bn: 'ছাদের ক্ষেত্রফল', en: 'Roof area' }, value: `${fmt(roofArea)} বর্গফুট` },
        { label: { bn: 'শিটের মোট ক্ষেত্রফল', en: 'Total sheet area' }, value: `${fmt(sheetAreaTotal)} বর্গফুট` },
        {
          label: { bn: 'শিটের মোট খরচ', en: 'Total sheet cost' },
          value: price > 0 ? `৳${fmt(cost)}` : '—',
        },
      ],
      note: {
        bn: 'প্রতি শিটের কার্যকর মাপ = শিটের মাপ − ওভারল্যাপ, আর দুই দিকেই সংখ্যা উপরের পূর্ণ সংখ্যায় নেওয়া হয়েছে। কাটাছাঁট, ভাঙা বা বাড়তি শিটের হিসাব এতে নেই — দরকার মনে হলে নিজে কয়েকটি বাড়তি ধরুন। শিট উল্টো দিকে বসালে ছাদের দৈর্ঘ্য ও প্রস্থ অদলবদল করে দেখুন।',
        en: 'Effective sheet size = sheet size − overlap, rounded up in both directions. Cutting waste, damage and spare sheets are not included — add a few extra yourself if you want them. If the sheets run the other way, swap the roof length and width and compare.',
      },
      copyText: `Corrugated tin sheets needed: ${fmt(sheets)} (${fmt(alongLength)} along the length x ${fmt(acrossWidth)} across) for a ${fmt(roofLength)}x${fmt(roofWidth)} ft roof, sheet ${fmt(sheetLength)}x${fmt(sheetWidth)} ft, overlaps ${fmt(endOverlapIn)} in / ${fmt(sideOverlapIn)} in${price > 0 ? `; cost ৳${fmt(cost)} at ৳${fmt(price)} per sheet` : ''}.`,
    };
  },
};
