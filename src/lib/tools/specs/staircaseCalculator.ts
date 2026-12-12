// Eduvelto — Staircase Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Number of steps = ceil(total rise / riser height); total run = steps
// × tread depth. The usual rule of thumb is a riser of about 7 inches
// and a tread of about 11 inches; the local building rules set the
// exact limits.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
    const riseFt = Number(inputs.totalRiseFt);
    const riser = Number(inputs.riserHeightIn);
    const tread = Number(inputs.treadDepthIn);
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
    const steps = Math.ceil((riseFt * 12) / riser);
    const runIn = steps * tread;
    const runFt = runIn / 12;
    return {
      ok: true,
      headline: fmt(steps),
      headlineLabel: { bn: 'ধাপের সংখ্যা', en: 'Number of steps' },
      tiles: [
        { label: { bn: 'ধাপের সংখ্যা', en: 'Number of steps' }, value: fmt(steps) },
        { label: { bn: 'মোট দৈর্ঘ্য', en: 'Total run' }, value: `${fmt(runFt)} ফুট` },
        { label: { bn: 'ধাপের উচ্চতা', en: 'Riser height' }, value: `${fmt(riser)} ইঞ্চি` },
      ],
      note: {
        bn: 'ধাপের সংখ্যা সবসময় পূর্ণ সংখ্যায় নেওয়া হয় — ভাগশেষ থাকলে এক ধাপ বাড়িয়ে নেওয়া হয়। ধাপের উচ্চতা ও গভীরতার সঠিক সীমা স্থানীয় নির্মাণ বিধিতে দেখে নিন।',
        en: 'The step count is always rounded up to a whole number. Check the local building rules for the exact riser and tread limits.',
      },
      copyText: `Staircase: ${fmt(riseFt)} ft rise, ${fmt(riser)} in riser, ${fmt(tread)} in tread = ${fmt(steps)} steps, total run ${fmt(runFt)} ft.`,
    };
  },
};
