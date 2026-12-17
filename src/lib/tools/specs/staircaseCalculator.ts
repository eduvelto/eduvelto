// Eduvelto — Staircase Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Number of risers (steps) = ceil(total rise / riser height); the
// treads you step on are one fewer (the top floor is the last
// surface), so total run = (steps - 1) × tread depth, and each
// actual riser measures total rise / steps. The usual rule of thumb is a riser of about 7 inches
// and a tread of about 11 inches; the local building rules set the
// exact limits.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const staircaseCalculatorSpec: GeneratedToolSpec = {
  slug: 'staircase-calculator',
  category: 'utility',
  titleBn: 'সিঁড়ি ক্যালকুলেটর',
  titleEn: 'Staircase Calculator',
  descriptionBn: 'মেঝে থেকে মেঝের উচ্চতা, ধাপের উচ্চতা ও গভীরতা বসিয়ে সিঁড়ির হিসাব বের করুন।',
  descriptionEn: 'Enter the floor-to-floor height, riser height and tread depth to work out the staircase.',
  crumbBn: 'সিঁড়ি',
  crumbEn: 'Staircase',
  relatedSlugs: ['tile-calculator', 'concrete-calculator', 'area-calculator'],
  icon: 'resize',
  keywords: [
    'staircase calculator', 'stairs steps calculator', 'riser tread calculator',
    'সিঁড়ি ক্যালকুলেটর', 'সিঁড়ির ধাপ হিসাব',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — ধাপের উচ্চতা প্রায় ৭ ইঞ্চি ও গভীরতা প্রায় ১১ ইঞ্চি ধরা হয় (সাধারণ নিয়ম); স্থানীয় নির্মাণ বিধি দেখে নিন।',
    en: 'Source: user-entered — a riser of about 7 inches and a tread of about 11 inches is the usual rule of thumb; check the local building rules.',
  },
  fields: [
    {
      key: 'totalRiseFt',
      kind: 'number',
      label: { bn: 'মেঝে থেকে মেঝের উচ্চতা (ফুট)', en: 'Floor-to-floor height (feet)' },
      min: 1,
      max: 30,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'riserHeightIn',
      kind: 'number',
      label: { bn: 'ধাপের উচ্চতা (ইঞ্চি)', en: 'Riser height (inches)' },
      min: 5,
      max: 9,
      step: 0.5,
      defaultValue: 7,
    },
    {
      key: 'treadDepthIn',
      kind: 'number',
      label: { bn: 'ধাপের গভীরতা (ইঞ্চি)', en: 'Tread depth (inches)' },
      min: 9,
      max: 14,
      step: 0.5,
      defaultValue: 11,
    },
  ],
  example: { inputs: { totalRiseFt: 10, riserHeightIn: 7, treadDepthIn: 11 }, headline: '18' },
  compute: (inputs) => {
    const riseFt = num(inputs.totalRiseFt);
    const riser = num(inputs.riserHeightIn);
    const tread = num(inputs.treadDepthIn);
    if (!Number.isFinite(riseFt) || !Number.isFinite(riser) || !Number.isFinite(tread)) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা, ধাপের উচ্চতা ও গভীরতা ঠিকভাবে বসান।',
          en: 'Enter the height, riser height and tread depth correctly.',
        },
      };
    }
    if (riseFt < 1 || riseFt > 30 || riser < 5 || riser > 9 || tread < 9 || tread > 14) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ১ থেকে ৩০ ফুট, ধাপের উচ্চতা ৫ থেকে ৯ ইঞ্চি ও গভীরতা ৯ থেকে ১৪ ইঞ্চির মধ্যে হতে হবে।',
          en: 'Height must be between 1 and 30 feet, riser height between 5 and 9 inches, and tread depth between 9 and 14 inches.',
        },
      };
    }
    // Epsilon: an exactly divisible rise (e.g. 1.1 ft / 6.6 in = 2)
    // must not gain a phantom step from float division.
    const steps = Math.ceil((riseFt * 12) / riser - 1e-9);
    const runIn = (steps - 1) * tread;
    const runFt = runIn / 12;
    const actualRiser = (riseFt * 12) / steps;
    return {
      ok: true,
      headline: fmt(steps),
      headlineLabel: { bn: 'ধাপের সংখ্যা', en: 'Number of steps' },
      tiles: [
        { label: { bn: 'ধাপের সংখ্যা', en: 'Number of steps' }, value: fmt(steps) },
        { label: { bn: 'মোট দৈর্ঘ্য', en: 'Total run' }, value: `${fmt(runFt)} ফুট` },
        { label: { bn: 'প্রতিটি ধাপের আসল উচ্চতা', en: 'Actual riser height' }, value: `${fmt(actualRiser)} ইঞ্চি` },
      ],
      note: {
        bn: 'ধাপের সংখ্যা পূর্ণ সংখ্যায় নেওয়া হয় বলে প্রতিটি ধাপের আসল উচ্চতা বসানো মানের চেয়ে কিছুটা কম হতে পারে। মোট দৈর্ঘ্যে উপরের মেঝেকে শেষ ধাপ ধরা হয়, তাই পা রাখার ধাপ একটি কম। ধাপের উচ্চতা ও গভীরতার সঠিক সীমা স্থানীয় নির্মাণ বিধিতে দেখে নিন।',
        en: 'Because the step count is rounded up to a whole number, each actual riser can be a little lower than the value entered. The top floor counts as the final surface, so there is one fewer tread than risers. Check the local building rules for the exact riser and tread limits.',
      },
      copyText: `Staircase: ${fmt(riseFt)} ft rise, ${fmt(riser)} in riser, ${fmt(tread)} in tread = ${fmt(steps)} steps (actual riser ${fmt(actualRiser)} in), total run ${fmt(runFt)} ft.`,
    };
  },
};
