// Eduvelto — Tile Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Tiles = ceil(floor area ÷ tile area × (1 + wastage)). Wastage default
// 10% is the standard allowance for straight-lay rooms per Tile Council
// of North America guidance (15% for diagonal, 15–20% for patterns).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1. */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // A 5×5 cm tile covers 0.0025 m² — at 2 decimals that printed
  // as a fake "0 m²".
  const digits = n !== 0 && Math.abs(n) < 0.1 ? 4 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const tileCalculatorSpec: GeneratedToolSpec = {
  slug: 'tile-calculator',
  category: 'utility',
  titleBn: 'টাইলস ক্যালকুলেটর',
  titleEn: 'Tile Calculator',
  descriptionBn: 'ঘরের মাপ ও টাইলের মাপ থেকে কাটছাঁটের জন্য বাড়তি ধরে কতগুলো টাইলস কিনতে হবে, হিসাব করুন।',
  descriptionEn: 'Work out how many floor tiles to buy from the room size and tile size, including a waste allowance for cuts.',
  crumbBn: 'টাইলস',
  crumbEn: 'Tiles',
  relatedSlugs: ['area-calculator', 'volume-calculator', 'land-measurement'],
  icon: 'gridPaper',
  keywords: [
    'tile calculator', 'how many tiles do i need', 'floor tile calculator',
    'tile wastage 10 percent', 'টাইলস ক্যালকুলেটর', 'কত টাইলস লাগবে',
  ],
  sourceNote: {
    bn: 'বাড়তি হার: সোজা বসানোর জন্য ১০% — টাইল কাউন্সিল অব নর্থ আমেরিকার নির্দেশনা অনুযায়ী (তির্যকে ১৫%, নকশায় ১৫–২০%) (ডিসেম্বর ২০২৬)।',
    en: 'Wastage: 10% for straight-lay — Tile Council of North America guidance (15% diagonal, 15–20% patterned) (December 2026).',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'ঘরের দৈর্ঘ্য (মিটার)', en: 'Room length (m)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 4,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'ঘরের প্রস্থ (মিটার)', en: 'Room width (m)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 3,
    },
    {
      key: 'tileLength',
      kind: 'number',
      label: { bn: 'টাইলের দৈর্ঘ্য (সেমি)', en: 'Tile length (cm)' },
      min: 1,
      max: 500,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'tileWidth',
      kind: 'number',
      label: { bn: 'টাইলের প্রস্থ (সেমি)', en: 'Tile width (cm)' },
      min: 1,
      max: 500,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'wastage',
      kind: 'number',
      label: { bn: 'বাড়তি হার (%)', en: 'Wastage allowance (%)' },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 10,
      hint: { bn: 'সোজা বসানো ১০%, তির্যক ১৫%।', en: 'Straight-lay 10%, diagonal 15%.' },
    },
  ],
  example: { inputs: { length: 4, width: 3, tileLength: 60, tileWidth: 60, wastage: 10 }, headline: '37' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const width = num(inputs.width);
    const tileLength = num(inputs.tileLength);
    const tileWidth = num(inputs.tileWidth);
    const wastage = num(inputs.wastage);
    if (
      ![length, width, tileLength, tileWidth, wastage].every((v) => Number.isFinite(v)) ||
      length < 0.1 || length > 100 || width < 0.1 || width > 100 ||
      tileLength < 1 || tileLength > 500 || tileWidth < 1 || tileWidth > 500 ||
      wastage < 0 || wastage > 100
    ) {
      return {
        ok: false,
        error: {
          bn: 'ঘরের মাপ ০.১–১০০ মিটার, টাইলের মাপ ১–৫০০ সেমি ও বাড়তি হার ০–১০০% বসান।',
          en: 'Enter a room size of 0.1–100 m, a tile size of 1–500 cm and wastage of 0–100%.',
        },
      };
    }
    const floorArea = length * width;
    const tileArea = (tileLength / 100) * (tileWidth / 100);
    const base = floorArea / tileArea;
    // Epsilon: 0.1×0.9 m with 30 cm tiles is exactly 1 tile,
    // but float base 1.0000000000000002 ceiled to 2.
    const total = Math.ceil(base * (1 + wastage / 100) - 1e-9);
    if (!Number.isFinite(total) || !Number.isFinite(floorArea)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মাপ ঠিকভাবে বসান।',
          en: 'Enter all the measurements correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(total),
      headlineLabel: { bn: 'টাইলস লাগবে', en: 'Tiles needed' },
      tiles: [
        { label: { bn: 'মেঝের ক্ষেত্রফল', en: 'Floor area' }, value: `${fmt(floorArea)} m²` },
        { label: { bn: 'কাটছাঁট ছাড়া', en: 'Before wastage' }, value: fmt(base) },
        { label: { bn: 'বাড়তি হার', en: 'Wastage' }, value: `${fmt(wastage)}%` },
      ],
      note: {
        bn: `একটি টাইল ${fmt(tileArea)} বর্গমিটার জায়গা ঢাকে। তির্যক বা নকশা করা বসানোর জন্য বাড়তি হার ১৫–২০% ধরুন।`,
        en: `One tile covers ${fmt(tileArea)} m². Use 15–20% wastage for diagonal or patterned layouts.`,
      },
      copyText: `Tiles needed: ${fmt(floorArea)} m² ÷ ${fmt(tileArea)} m² per tile + ${fmt(wastage)}% = ${fmt(total)} tiles`,
    };
  },
};
