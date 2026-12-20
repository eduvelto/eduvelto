// Eduvelto — Curtain Size Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Fabric width = window width × fullness factor. Fabric length = drop
// height + 20 cm hem allowance (10 cm top + 10 cm bottom).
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

export const curtainSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'curtain-size-calculator',
  category: 'utility',
  titleBn: 'পর্দার মাপ ক্যালকুলেটর',
  titleEn: 'Curtain Size Calculator',
  descriptionBn: 'জানালার প্রস্থ ও ফুলনেস অনুযায়ী পর্দার কাপড়ের প্রস্থ ও ঝুলন্ত দৈর্ঘ্য বের করুন।',
  descriptionEn: 'Work out the fabric width and drop length for curtains from your window width and fullness.',
  crumbBn: 'পর্দার মাপ',
  crumbEn: 'Curtain Size',
  relatedSlugs: ['area-calculator', 'paint-needed-calculator', 'tile-calculator'],
  icon: 'home',
  keywords: [
    'curtain size calculator', 'curtain fabric width fullness', 'how much fabric for curtains',
    'পর্দার মাপ ক্যালকুলেটর', 'পর্দার কাপড়ের হিসাব', 'জানালার পর্দা কত কাপড়',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া মাপ দিয়ে হিসাব; দৈর্ঘ্যে হেমের জন্য ২০ সেমি ধরা হয়েছে (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from your measurements only; 20 cm is allowed for hems in the length (December 2026).',
  },
  fields: [
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'জানালার প্রস্থ (সেমি)', en: 'Window width (cm)' },
      min: 10,
      max: 2000,
      step: 1,
      defaultValue: 120,
    },
    {
      key: 'fullness',
      kind: 'select',
      label: { bn: 'ফুলনেস ফ্যাক্টর', en: 'Fullness factor' },
      options: [
        { value: '1.5', label: { bn: '১.৫× — হালকা ঢেউ', en: '1.5× — light gather' } },
        { value: '2', label: { bn: '২× — সাধারণ ঢেউ', en: '2× — standard gather' } },
        { value: '2.5', label: { bn: '২.৫× — ঘন ঢেউ', en: '2.5× — full gather' } },
      ],
    },
    {
      key: 'drop',
      kind: 'number',
      label: { bn: 'ঝুলন্ত দৈর্ঘ্য / ড্রপ (সেমি)', en: 'Drop length (cm)' },
      min: 10,
      max: 1000,
      step: 1,
      defaultValue: 240,
    },
  ],
  example: { inputs: { width: 120, fullness: '2', drop: 240 }, headline: '240 cm' },
  compute: (inputs) => {
    const width = num(inputs.width);
    const fullness = num(inputs.fullness);
    const drop = num(inputs.drop);
    if (!Number.isFinite(width) || !Number.isFinite(fullness) || !Number.isFinite(drop)) {
      return {
        ok: false,
        error: {
          bn: 'জানালার প্রস্থ, ফুলনেস ও ড্রপ ঠিকভাবে বসান।',
          en: 'Enter the window width, fullness and drop correctly.',
        },
      };
    }
    if (width < 10 || width > 2000) {
      return {
        ok: false,
        error: {
          bn: 'জানালার প্রস্থ ১০ থেকে ২,০০০ সেমির মধ্যে হতে হবে।',
          en: 'Window width must be between 10 and 2,000 cm.',
        },
      };
    }
    if (fullness !== 1.5 && fullness !== 2 && fullness !== 2.5) {
      return {
        ok: false,
        error: {
          bn: 'ফুলনেস ১.৫, ২ বা ২.৫-এর মধ্যে একটা বাছুন।',
          en: 'Choose 1.5, 2 or 2.5 as the fullness.',
        },
      };
    }
    if (drop < 10 || drop > 1000) {
      return {
        ok: false,
        error: {
          bn: 'ড্রপ ১০ থেকে ১,০০০ সেমির মধ্যে হতে হবে।',
          en: 'The drop must be between 10 and 1,000 cm.',
        },
      };
    }
    const fabricWidth = width * fullness;
    const fabricLength = drop + 20;
    return {
      ok: true,
      headline: `${fmt(fabricWidth)} cm`,
      headlineLabel: { bn: 'কাপড়ের প্রস্থ', en: 'Fabric width needed' },
      tiles: [
        { label: { bn: 'কাপড়ের দৈর্ঘ্য (হেমসহ)', en: 'Fabric length (with hem)' }, value: `${fmt(fabricLength)} cm` },
        { label: { bn: 'ড্রপ', en: 'Drop' }, value: `${fmt(drop)} cm` },
        { label: { bn: 'ফুলনেস', en: 'Fullness' }, value: `${fmt(fullness)}×` },
      ],
      note: {
        bn: 'দৈর্ঘ্যে উপরে-নিচে হেমের জন্য মোট ২০ সেমি ধরা হয়েছে। কাপড়ের থান/রোলের প্রস্থ দরকারি প্রস্থের চেয়ে কম হলে প্যানেল জোড়া দিতে হবে ও দৈর্ঘ্যে বেশি কাপড় লাগবে; প্যাটার্ন মেলাতেও বাড়তি লাগতে পারে।',
        en: 'The length includes 20 cm in total for top and bottom hems. If your fabric roll is narrower than the width needed, panels must be joined and more length bought; pattern matching may also need extra.',
      },
      copyText: `Curtains for a ${fmt(width)} cm window, fullness ${fmt(fullness)}×, drop ${fmt(drop)} cm → fabric ${fmt(fabricWidth)} cm wide × ${fmt(fabricLength)} cm long`,
    };
  },
};
