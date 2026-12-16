// Eduvelto — Tile Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Tiles = ceil(floor area ÷ tile area × (1 + wastage)). Wastage default
// 10% is the standard allowance for straight-lay rooms per Tile Council
// of North America guidance (15% for diagonal, 15–20% for patterns).
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
      min: 0,
      step: 0.1,
      defaultValue: 4,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'ঘরের প্রস্থ (মিটার)', en: 'Room width (m)' },
      min: 0,
      step: 0.1,
      defaultValue: 3,
    },
    {
      key: 'tileLength',
      kind: 'number',
      label: { bn: 'টাইলের দৈর্ঘ্য (সেমি)', en: 'Tile length (cm)' },
      min: 0,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'tileWidth',
      kind: 'number',
      label: { bn: 'টাইলের প্রস্থ (সেমি)', en: 'Tile width (cm)' },
      min: 0,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'wastage',
      kind: 'number',
      label: { bn: 'বাড়তি হার (%)', en: 'Wastage allowance (%)' },
      min: 0,
      step: 1,
      defaultValue: 10,
      hint: { bn: 'সোজা বসানো ১০%, তির্যক ১৫%।', en: 'Straight-lay 10%, diagonal 15%.' },
    },
  ],
  example: { inputs: { length: 4, width: 3, tileLength: 60, tileWidth: 60, wastage: 10 }, headline: '37' },
  compute: (inputs) => {
    const length = Number(inputs.length);
    const width = Number(inputs.width);
    const tileLength = Number(inputs.tileLength);
    const tileWidth = Number(inputs.tileWidth);
    const wastage = Number(inputs.wastage);
    if (
      ![length, width, tileLength, tileWidth, wastage].every((v) => Number.isFinite(v) && v >= 0) ||
      length <= 0 || width <= 0 || tileLength <= 0 || tileWidth <= 0 || wastage > 100
    ) {
      return {
        ok: false,
        error: {
          bn: 'ঘর ও টাইলের মাপ ঠিকভাবে বসান।',
          en: 'Enter the room and tile sizes correctly.',
        },
      };
    }
    const floorArea = length * width;
    const tileArea = (tileLength / 100) * (tileWidth / 100);
    const base = floorArea / tileArea;
    const total = Math.ceil(base * (1 + wastage / 100));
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
        { label: { bn: 'কাটছাঁট ছাড়া', en: 'Before wastage' }, value: `${fmt(base)}টি টাইলস` },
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
