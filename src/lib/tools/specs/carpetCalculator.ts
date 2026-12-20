// Eduvelto — Carpet Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Area = room length × room width. Drops = ceil(room length / roll
// width); linear metres to buy = drops × room width. A drop runs the
// full room width, so a room wider than the roll needs extra drops.
// User-entered figures only.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const carpetCalculatorSpec: GeneratedToolSpec = {
  slug: 'carpet-calculator',
  category: 'utility',
  titleBn: 'কার্পেট ক্যালকুলেটর',
  titleEn: 'Carpet Calculator',
  descriptionBn: 'ঘরের দৈর্ঘ্য ও প্রস্থ বসিয়ে কার্পেটের ক্ষেত্রফল ও কত মিটার কিনতে হবে, তা বের করুন।',
  descriptionEn: 'Enter your room’s length and width to find the carpet area and how many metres to buy.',
  crumbBn: 'কার্পেট',
  crumbEn: 'Carpet',
  relatedSlugs: ['area-calculator', 'tile-calculator', 'paint-needed-calculator'],
  icon: 'home',
  keywords: [
    'carpet calculator', 'how much carpet do i need', 'carpet linear metres',
    'কার্পেট ক্যালকুলেটর', 'কার্পেট কত লাগবে', 'ঘরের কার্পেট হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া ঘরের মাপ ও রোলের প্রস্থ দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from your room size and roll width only — no outside data is used (December 2026).',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'ঘরের দৈর্ঘ্য (মিটার)', en: 'Room length (m)' },
      min: 0.5,
      max: 100,
      step: 0.1,
      defaultValue: 4,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'ঘরের প্রস্থ (মিটার)', en: 'Room width (m)' },
      min: 0.5,
      max: 100,
      step: 0.1,
      defaultValue: 3,
    },
    {
      key: 'rollWidth',
      kind: 'number',
      label: { bn: 'কার্পেট রোলের প্রস্থ (মিটার)', en: 'Carpet roll width (m)' },
      min: 1,
      max: 10,
      step: 0.5,
      defaultValue: 4,
    },
  ],
  example: { inputs: { length: 4, width: 3, rollWidth: 4 }, headline: '12 m²' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const width = num(inputs.width);
    const rollWidth = num(inputs.rollWidth);
    if (!Number.isFinite(length) || !Number.isFinite(width) || !Number.isFinite(rollWidth)) {
      return {
        ok: false,
        error: {
          bn: 'ঘরের দৈর্ঘ্য, প্রস্থ ও রোলের প্রস্থ ঠিকভাবে বসান।',
          en: 'Enter the room length, width and roll width correctly.',
        },
      };
    }
    if (length < 0.5 || length > 100 || width < 0.5 || width > 100) {
      return {
        ok: false,
        error: {
          bn: 'ঘরের দৈর্ঘ্য ও প্রস্থ ০.৫ থেকে ১০০ মিটারের মধ্যে হতে হবে।',
          en: 'Room length and width must be between 0.5 and 100 m.',
        },
      };
    }
    if (rollWidth < 1 || rollWidth > 10) {
      return {
        ok: false,
        error: {
          bn: 'রোলের প্রস্থ ১ থেকে ১০ মিটারের মধ্যে হতে হবে।',
          en: 'Roll width must be between 1 and 10 m.',
        },
      };
    }
    const area = length * width;
    // Epsilon: 8.4 ÷ 2.8 is exactly 3 drops, but float gives
    // 3.0000000000000004 and ceil wrongly made it 4.
    const drops = Math.ceil(length / rollWidth - 1e-9);
    const linear = drops * width;
    return {
      ok: true,
      headline: `${fmt(area)} m²`,
      headlineLabel: { bn: 'কার্পেটের ক্ষেত্রফল', en: 'Carpet area' },
      tiles: [
        { label: { bn: 'কিনতে হবে', en: 'Linear metres to buy' }, value: `${fmt(linear)} m` },
        { label: { bn: 'ড্রপ / টুকরো', en: 'Drops needed' }, value: `${fmt(drops)}` },
        { label: { bn: 'রোলের প্রস্থ', en: 'Roll width' }, value: `${fmt(rollWidth)} m` },
      ],
      note: {
        bn: 'ড্রপের হিসাবের বাইরে প্যাটার্ন মেলানো বা কাটার ভুলের বাড়তি ধরা হয়নি — সেজন্য ৫–১০% বেশি কেনা ভালো।',
        en: 'Beyond the drop rounding, no extra is added for pattern matching or cutting mistakes — buy 5–10% extra for that.',
      },
      copyText: `Carpet: ${fmt(length)} × ${fmt(width)} m room, ${fmt(rollWidth)} m roll → ${fmt(area)} m², buy ${fmt(linear)} linear metres (${fmt(drops)} drops)`,
    };
  },
};
