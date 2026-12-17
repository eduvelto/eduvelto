// Eduvelto — Brick Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Bricks = wall volume × 500 per m³, then + 5% wastage, rounded up.
// 500 is exact for the 190×90×90 mm modular brick (IS 1077) with a
// 10 mm mortar joint: nominal size 200×100×100 mm = 0.002 m³, so
// 1 ÷ 0.002 = 500. The 5% covers handling breakage and cut bricks.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth18C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const brickCalculatorSpec: GeneratedToolSpec = {
  slug: 'brick-calculator',
  category: 'utility',
  titleBn: 'ইটের হিসাব ক্যালকুলেটর',
  titleEn: 'Brick Calculator',
  descriptionBn: 'দেয়ালের দৈর্ঘ্য, উচ্চতা ও পুরুত্ব থেকে ভাঙচুরের জন্য ৫% বাড়তি ধরে কত ইট লাগবে, হিসাব করুন।',
  descriptionEn: 'Work out how many bricks a wall needs from its length, height and thickness, including a 5% breakage allowance.',
  crumbBn: 'ইট',
  crumbEn: 'Bricks',
  relatedSlugs: ['volume-calculator', 'area-calculator', 'length-converter'],
  icon: 'tableGrid',
  keywords: [
    'brick calculator', 'how many bricks per cubic metre', 'bricks for a wall calculator',
    '500 bricks per m3', 'ইটের হিসাব', 'দেয়ালে কত ইট লাগবে',
  ],
  sourceNote: {
    bn: 'হার: প্রতি ঘনমিটারে ৫০০ ইট — ১৯০×৯০×৯০ মিমি মডুলার ইট, ১০ মিমি জোড় (আইএস ১০৭৭); ভাঙচুরের জন্য ৫% বাড়তি (ডিসেম্বর ২০২৬)।',
    en: 'Rate: 500 bricks per m³ — 190×90×90 mm modular brick, 10 mm joint (IS 1077); 5% breakage allowance (December 2026).',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'দেয়ালের দৈর্ঘ্য (মিটার)', en: 'Wall length (m)' },
      min: 0,
      step: 0.1,
      defaultValue: 5,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'দেয়ালের উচ্চতা (মিটার)', en: 'Wall height (m)' },
      min: 0,
      step: 0.1,
      defaultValue: 3,
    },
    {
      key: 'thickness',
      kind: 'select',
      label: { bn: 'দেয়ালের পুরুত্ব', en: 'Wall thickness' },
      options: [
        { value: '0.1', label: { bn: '১০০ মিমি (আধা ইট)', en: '100 mm (half brick)' } },
        { value: '0.25', label: { bn: '২৫০ মিমি (এক ইট)', en: '250 mm (one brick)' } },
      ],
    },
  ],
  example: { inputs: { length: 5, height: 3, thickness: '0.25' }, headline: '1,969' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const height = num(inputs.height);
    const thickness = num(inputs.thickness);
    if (
      ![length, height, thickness].every((v) => Number.isFinite(v) && v > 0)
      || length > 1000 || height > 1000 || (thickness !== 0.1 && thickness !== 0.25)
    ) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter the length and height correctly.',
        },
      };
    }
    const volume = length * height * thickness;
    const base = volume * 500;
    // Epsilon: an exact-integer total (e.g. 21) must not ceil up on float dust (depth18C).
    const total = Math.ceil(base * 1.05 - 1e-9);
    return {
      ok: true,
      headline: fmt(total),
      headlineLabel: { bn: 'ইট লাগবে', en: 'Bricks needed' },
      tiles: [
        { label: { bn: 'দেয়ালের আয়তন', en: 'Wall volume' }, value: `${fmt(volume)} m³` },
        { label: { bn: 'ভাঙচুর ছাড়া', en: 'Before wastage' }, value: `${fmt(base)}টি ইট` },
        { label: { bn: 'বাড়তি হার', en: 'Wastage' }, value: '5%' },
      ],
      note: {
        bn: 'প্রতি ঘনমিটারে ৫০০ ইট ধরা হয়েছে (১৯০×৯০×৯০ মিমি ইট, ১০ মিমি জোড়)। আপনার ইটের মাপ আলাদা হলে সংখ্যাটি বদলে যাবে।',
        en: '500 bricks per m³ is used (190×90×90 mm brick, 10 mm joint). A different brick size changes the count.',
      },
      copyText: `Bricks needed: ${fmt(volume)} m³ × 500 + 5% = ${fmt(total)} bricks`,
    };
  },
};
