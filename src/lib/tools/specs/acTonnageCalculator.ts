// Eduvelto — AC Tonnage Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// HVAC rule of thumb: 1 ton of cooling per 120 sq ft of room area.
// Required tonnage = area / 120, rounded up to the nearest 0.5 ton;
// the suggested size is the nearest standard size (1, 1.5, 2, 2.5, 3).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1. */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const acTonnageCalculatorSpec: GeneratedToolSpec = {
  slug: 'ac-tonnage-calculator',
  category: 'utility',
  titleBn: 'এসি টনেজ ক্যালকুলেটর',
  titleEn: 'AC Tonnage Calculator',
  descriptionBn: 'ঘরের মাপ বসিয়ে কত টনের এসি দরকার তা বের করুন — ঘরের আয়তন অনুযায়ী সহজ হিসাব।',
  descriptionEn: 'Work out the AC tonnage your room needs from its size, using the standard area rule of thumb.',
  crumbBn: 'এসি টনেজ',
  crumbEn: 'AC Tonnage',
  relatedSlugs: ['electricity-bill-calculator', 'ups-backup-calculator', 'heat-index-calculator'],
  icon: 'gauge',
  keywords: [
    'ac tonnage calculator', 'how many ton ac for room size', 'ac size by square feet',
    'এসি টনেজ ক্যালকুলেটর', 'ঘরের জন্য কত টনের এসি', 'এসির টন হিসাব',
  ],
  sourceNote: {
    bn: 'নিয়ম: প্রতি ১২০ বর্গফুটে ১ টন — এইচভিএসি নিয়ম (rule of thumb); আপনার দেওয়া মাপ দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Rule: 1 ton per 120 sq ft — HVAC rule of thumb, calculated from the size you enter (December 2026).',
  },
  fields: [
    {
      key: 'roomLengthFt',
      kind: 'number',
      label: { bn: 'ঘরের দৈর্ঘ্য (ফুট)', en: 'Room length (feet)' },
      min: 1,
      max: 200,
      step: 0.5,
      defaultValue: 15,
    },
    {
      key: 'roomWidthFt',
      kind: 'number',
      label: { bn: 'ঘরের প্রস্থ (ফুট)', en: 'Room width (feet)' },
      min: 1,
      max: 200,
      step: 0.5,
      defaultValue: 16,
    },
  ],
  example: { inputs: { roomLengthFt: 15, roomWidthFt: 16 }, headline: '2 টন' },
  compute: (inputs) => {
    const length = num(inputs.roomLengthFt);
    const width = num(inputs.roomWidthFt);
    if (!Number.isFinite(length) || !Number.isFinite(width)) {
      return {
        ok: false,
        error: {
          bn: 'ঘরের দৈর্ঘ্য ও প্রস্থ ঠিকভাবে বসান।',
          en: 'Enter the room length and width correctly.',
        },
      };
    }
    if (length < 1 || length > 200 || width < 1 || width > 200) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য ও প্রস্থ ১ থেকে ২০০ ফুটের মধ্যে হতে হবে।',
          en: 'Length and width must be between 1 and 200 feet.',
        },
      };
    }
    const area = length * width;
    const raw = area / 120;
    // Epsilon: 9.3 × 200 ft is exactly 15.5 tons, but float area
    // 1860.0000000000002 pushed ceil up to 16.
    const tons = Math.ceil(raw * 2 - 1e-9) / 2;
    const standard = [1, 1.5, 2, 2.5, 3];
    const suggested = standard.find((s) => s >= tons) ?? tons;
    return {
      ok: true,
      headline: `${fmt(tons)} টন`,
      headlineLabel: { bn: 'দরকারি টনেজ', en: 'Required tonnage' },
      tiles: [
        { label: { bn: 'ঘরের আয়তন', en: 'Room area' }, value: `${fmt(area)} বর্গফুট` },
        { label: { bn: 'সুপারিশকৃত এসির মাপ', en: 'Suggested AC size' }, value: `${fmt(suggested)} টন` },
        { label: { bn: 'হিসাবের নিয়ম', en: 'Rule used' }, value: '১ টন / ১২০ বর্গফুট' },
      ],
      note: {
        bn: 'এটি আনুমানিক হিসাব — ছাদের তলার ঘর, বড় জানালা, উঁচু ছাদ বা বেশি মানুষ থাকলে আরও বেশি টন লাগতে পারে। কেনার আগে দোকানদার বা টেকনিশিয়ানের সঙ্গে মিলিয়ে নিন।',
        en: 'This is an estimate — a top-floor room, big windows, high ceilings or many people in the room may need more tonnage. Check with the seller or a technician before buying.',
      },
      copyText: `Room ${fmt(length)} ft × ${fmt(width)} ft = ${fmt(area)} sq ft → ${fmt(tons)} tons; suggested AC size ${fmt(suggested)} tons.`,
    };
  },
};
