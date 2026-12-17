// Eduvelto — Wallpaper Rolls Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Family Handyman strip method: strips needed = ceil(wall length / roll
// width); adjusted strip length = wall height + pattern repeat; strips
// per roll = floor(roll length / adjusted length); rolls = ceil(strips
// needed / strips per roll). No spare roll is added — the note advises
// considering one extra roll for mistakes.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const wallpaperRollsCalculatorSpec: GeneratedToolSpec = {
  slug: 'wallpaper-rolls-calculator',
  category: 'utility',
  titleBn: 'ওয়ালপেপার রোল ক্যালকুলেটর',
  titleEn: 'Wallpaper Rolls Calculator',
  descriptionBn: 'দেয়ালের মাপ ও প্যাটার্ন রিপিট হিসেবে কতগুলো স্ট্রিপ ও রোল লাগবে, তা বের করুন।',
  descriptionEn: 'Find how many strips and rolls of wallpaper you need from your wall size and pattern repeat.',
  crumbBn: 'ওয়ালপেপার রোল',
  crumbEn: 'Wallpaper Rolls',
  relatedSlugs: ['paint-needed-calculator', 'area-calculator', 'tile-calculator'],
  icon: 'home',
  keywords: [
    'wallpaper rolls calculator', 'how many rolls wallpaper pattern repeat', 'wallpaper strips needed',
    'ওয়ালপেপার রোল ক্যালকুলেটর', 'ওয়ালপেপার কত রোল লাগবে', 'ওয়ালপেপার স্ট্রিপ হিসাব',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: Family Handyman — স্ট্রিপ গুনে, প্যাটার্ন রিপিট যোগ করে রোল হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Method: Family Handyman — count the strips, add the pattern repeat, then work out the rolls (December 2026).',
  },
  fields: [
    {
      key: 'wallLength',
      kind: 'number',
      label: { bn: 'দেয়ালের মোট দৈর্ঘ্য (মিটার)', en: 'Total wall length (m)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 4,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'দেয়ালের উচ্চতা (মিটার)', en: 'Wall height (m)' },
      min: 0.5,
      max: 10,
      step: 0.1,
      defaultValue: 2.5,
    },
    {
      key: 'rollWidth',
      kind: 'number',
      label: { bn: 'রোলের প্রস্থ (সেমি)', en: 'Roll width (cm)' },
      min: 10,
      max: 200,
      step: 1,
      defaultValue: 53,
    },
    {
      key: 'rollLength',
      kind: 'number',
      label: { bn: 'রোলের দৈর্ঘ্য (মিটার)', en: 'Roll length (m)' },
      min: 1,
      max: 50,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'repeat',
      kind: 'number',
      label: { bn: 'প্যাটার্ন রিপিট (সেমি, না থাকলে ০)', en: 'Pattern repeat (cm, 0 if none)' },
      min: 0,
      max: 200,
      step: 1,
      defaultValue: 0,
    },
  ],
  example: { inputs: { wallLength: 4, height: 2.5, rollWidth: 53, rollLength: 10, repeat: 53 }, headline: '3 রোল' },
  compute: (inputs) => {
    const wallLength = num(inputs.wallLength);
    const height = num(inputs.height);
    const rollWidth = num(inputs.rollWidth);
    const rollLength = num(inputs.rollLength);
    const repeat = num(inputs.repeat);
    if (
      !Number.isFinite(wallLength) || !Number.isFinite(height) || !Number.isFinite(rollWidth) ||
      !Number.isFinite(rollLength) || !Number.isFinite(repeat)
    ) {
      return {
        ok: false,
        error: {
          bn: 'দেয়াল ও রোলের সব মাপ ঠিকভাবে বসান।',
          en: 'Enter all the wall and roll measurements correctly.',
        },
      };
    }
    if (wallLength < 0.1 || wallLength > 100 || height < 0.5 || height > 10) {
      return {
        ok: false,
        error: {
          bn: 'দেয়ালের দৈর্ঘ্য ০.১–১০০ মিটার ও উচ্চতা ০.৫–১০ মিটারের মধ্যে হতে হবে।',
          en: 'Wall length must be 0.1–100 m and height 0.5–10 m.',
        },
      };
    }
    if (rollWidth < 10 || rollWidth > 200 || rollLength < 1 || rollLength > 50 || repeat < 0 || repeat > 200) {
      return {
        ok: false,
        error: {
          bn: 'রোলের প্রস্থ, দৈর্ঘ্য ও প্যাটার্ন রিপিটের মান ঠিক সীমার মধ্যে বসান।',
          en: 'Enter the roll width, roll length and pattern repeat within their limits.',
        },
      };
    }
    const adjustedLength = height + repeat / 100;
    // Epsilon: 3.3 m roll / 1.1 m strip is exactly 3, but float
    // division gives 2.9999999999999996 and floor would lose a strip.
    const stripsPerRoll = Math.floor(rollLength / adjustedLength + 1e-9);
    if (stripsPerRoll < 1) {
      return {
        ok: false,
        error: {
          bn: 'একটি স্ট্রিপের দৈর্ঘ্য রোলের দৈর্ঘ্যের চেয়ে বেশি — লম্বা রোল বা ছোট রিপিট বাছুন।',
          en: 'One strip is longer than the roll — choose a longer roll or a smaller repeat.',
        },
      };
    }
    // Epsilon: 2.1 m / 70 cm is exactly 3 strips, but float division
    // gives 3.0000000000000004 and ceil would overbuy a strip/roll.
    const strips = Math.ceil(wallLength / (rollWidth / 100) - 1e-9);
    const rolls = Math.ceil(strips / stripsPerRoll);
    return {
      ok: true,
      headline: `${fmt(rolls)} রোল`,
      headlineLabel: { bn: 'কিনতে হবে', en: 'Rolls to buy' },
      tiles: [
        { label: { bn: 'স্ট্রিপ লাগবে', en: 'Strips needed' }, value: `${fmt(strips)}` },
        { label: { bn: 'প্রতি রোলে স্ট্রিপ', en: 'Strips per roll' }, value: `${fmt(stripsPerRoll)}` },
        { label: { bn: 'প্রতি স্ট্রিপের দৈর্ঘ্য', en: 'Length per strip' }, value: `${fmt(adjustedLength)} m` },
      ],
      note: {
        bn: 'দরজা-জানালার জায়গা বাদ দেওয়া হয়নি — সেগুলো কাটা অংশ কাজে লাগতে পারে। ভুল বা ক্ষতির জন্য একটা অতিরিক্ত রোল কেনার কথা ভাবুন।',
        en: 'Doors and windows are not deducted — offcuts can cover them. Consider one extra roll for mistakes or damage.',
      },
      copyText: `Wallpaper: ${fmt(wallLength)} m wall, ${fmt(height)} m high, repeat ${fmt(repeat)} cm → ${fmt(strips)} strips, ${fmt(rolls)} rolls`,
    };
  },
};
