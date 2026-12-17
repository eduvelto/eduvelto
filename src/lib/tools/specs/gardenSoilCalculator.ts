// Eduvelto — Garden Soil Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Volume = length × width × depth; 1 m³ = 1,000 litres; bags =
// ceil(litres / 40), for standard 40-litre bags. User-entered dimensions.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny results must not display as 0: switch to significant digits.
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const gardenSoilCalculatorSpec: GeneratedToolSpec = {
  slug: 'garden-soil-calculator',
  category: 'utility',
  titleBn: 'বাগানের মাটি ক্যালকুলেটর',
  titleEn: 'Garden Soil Calculator',
  descriptionBn: 'বেডের দৈর্ঘ্য, প্রস্থ ও গভীরতা বসিয়ে মাটির আয়তন, লিটার ও ব্যাগের সংখ্যা বের করুন।',
  descriptionEn: 'Enter your bed’s length, width and depth to find the soil volume in litres and 40-litre bags.',
  crumbBn: 'বাগানের মাটি',
  crumbEn: 'Garden Soil',
  relatedSlugs: ['concrete-calculator', 'brick-calculator', 'area-calculator'],
  icon: 'field',
  keywords: [
    'garden soil calculator', 'how much soil do i need', 'soil volume litres bags',
    'বাগানের মাটি ক্যালকুলেটর', 'কত মাটি লাগবে', 'মাটির আয়তন হিসাব',
  ],
  sourceNote: {
    bn: '১ ঘনমিটার = ১,০০০ লিটার; ব্যাগ ৪০ লিটার ধরা হয়েছে — মাপ আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: '1 m³ = 1,000 litres; bags are counted at 40 litres each — dimensions are yours (December 2026).',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'বেডের দৈর্ঘ্য (মিটার)', en: 'Bed length (m)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 2,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'বেডের প্রস্থ (মিটার)', en: 'Bed width (m)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 1,
    },
    {
      key: 'depth',
      kind: 'number',
      label: { bn: 'গভীরতা (সেমি)', en: 'Depth (cm)' },
      min: 1,
      max: 200,
      step: 1,
      defaultValue: 30,
    },
  ],
  example: { inputs: { length: 2, width: 1, depth: 30 }, headline: '0.6 m³' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const width = num(inputs.width);
    const depth = num(inputs.depth);
    if (!Number.isFinite(length) || !Number.isFinite(width) || !Number.isFinite(depth)) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য, প্রস্থ ও গভীরতা ঠিকভাবে বসান।',
          en: 'Enter the length, width and depth correctly.',
        },
      };
    }
    if (length < 0.1 || length > 100 || width < 0.1 || width > 100) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য ও প্রস্থ ০.১ থেকে ১০০ মিটারের মধ্যে হতে হবে।',
          en: 'Length and width must be between 0.1 and 100 m.',
        },
      };
    }
    if (depth < 1 || depth > 200) {
      return {
        ok: false,
        error: {
          bn: 'গভীরতা ১ থেকে ২০০ সেমির মধ্যে হতে হবে।',
          en: 'Depth must be between 1 and 200 cm.',
        },
      };
    }
    const volumeM3 = length * width * (depth / 100);
    const litres = volumeM3 * 1000;
    // Epsilon: an exact bag count (0.1×0.2 m, 200 cm = 40 L) must not ceil up on float dust (depth19C).
    const bags = Math.ceil(litres / 40 - 1e-9);
    return {
      ok: true,
      headline: `${fmt(volumeM3)} m³`,
      headlineLabel: { bn: 'মাটির আয়তন', en: 'Soil volume' },
      tiles: [
        { label: { bn: 'লিটার', en: 'Litres' }, value: `${fmt(litres)} L` },
        { label: { bn: '৪০ লিটারের ব্যাগ', en: '40-litre bags' }, value: `${fmt(bags)}` },
        { label: { bn: 'বেডের ক্ষেত্রফল', en: 'Bed area' }, value: `${fmt(length * width)} m²` },
      ],
      note: {
        bn: 'মাটি বসে যায়, তাই হিসাবের চেয়ে একটু বেশি কেনা ভালো। ব্যাগের আসল আয়তন প্যাকেটে দেখে নিন — সব ব্যাগ ৪০ লিটারের হয় না।',
        en: 'Soil settles, so buying a little extra is wise. Check the packet — not every bag holds 40 litres.',
      },
      copyText: `Garden soil: ${fmt(length)} × ${fmt(width)} m bed, ${fmt(depth)} cm deep → ${fmt(volumeM3)} m³ (${fmt(litres)} L, ${fmt(bags)} × 40 L bags)`,
    };
  },
};
