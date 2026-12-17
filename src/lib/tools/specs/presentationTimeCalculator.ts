// Eduvelto — Presentation Time Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Speaking pace: presentations run about 120–150 words per minute, with
// 130 wpm the usual planning figure (median of 25 famous speeches,
// EchoPitch; also the common planning rate cited by Insight7). Time =
// words ÷ 130, or slides × minutes per slide.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth21A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21A).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const presentationTimeCalculatorSpec: GeneratedToolSpec = {
  slug: 'presentation-time-calculator',
  category: 'education',
  titleBn: 'প্রেজেন্টেশন সময় ক্যালকুলেটর',
  titleEn: 'Presentation Time Calculator',
  descriptionBn: 'শব্দসংখ্যা বা স্লাইডসংখ্যা থেকে প্রেজেন্টেশনটি কত মিনিট চলবে, তা স্বাভাবিক বলার গতিতে হিসাব করুন।',
  descriptionEn: 'Work out how long a talk will run from your word count or slide count, at a normal presentation speaking pace.',
  crumbBn: 'প্রেজেন্টেশন সময়',
  crumbEn: 'Presentation Time',
  relatedSlugs: ['reading-time-calculator', 'study-hours-planner', 'lesson-plan-maker'],
  icon: 'clock',
  keywords: [
    'presentation time calculator', 'words to minutes speech', 'how long is my presentation',
    'speech length calculator 130 wpm', 'প্রেজেন্টেশন সময়', 'বক্তৃতা কত মিনিট',
  ],
  sourceNote: {
    bn: 'বলার গতি: প্রেজেন্টেশনে প্রায় ১২০–১৫০ শব্দ/মিনিট, হিসাবের জন্য ১৩০ ধরা হয়েছে (EchoPitch, ২৫টি বিখ্যাত বক্তৃতার মধ্যমা; ডিসেম্বর ২০২৬)।',
    en: 'Speaking pace: presentations run about 120–150 words per minute; 130 wpm is used here (EchoPitch, median of 25 famous speeches; December 2026).',
  },
  fields: [
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কী দিয়ে হিসাব করবেন', en: 'Calculate by' },
      options: [
        { value: 'words', label: { bn: 'শব্দসংখ্যা দিয়ে', en: 'By word count' } },
        { value: 'slides', label: { bn: 'স্লাইডসংখ্যা দিয়ে', en: 'By slide count' } },
      ],
    },
    {
      key: 'words',
      kind: 'number',
      label: { bn: 'মোট শব্দ', en: 'Total words' },
      min: 0,
      step: 1,
      defaultValue: 650,
      hint: { bn: 'শব্দ দিয়ে হিসাব করলে বসান।', en: 'Fill in when calculating by words.' },
    },
    {
      key: 'slides',
      kind: 'number',
      label: { bn: 'স্লাইডের সংখ্যা', en: 'Number of slides' },
      min: 0,
      step: 1,
      defaultValue: 10,
      hint: { bn: 'স্লাইড দিয়ে হিসাব করলে বসান।', en: 'Fill in when calculating by slides.' },
    },
    {
      key: 'minutesPerSlide',
      kind: 'number',
      label: { bn: 'প্রতি স্লাইডে মিনিট', en: 'Minutes per slide' },
      min: 0,
      step: 0.5,
      defaultValue: 2,
    },
  ],
  example: { inputs: { mode: 'words', words: 650, slides: 10, minutesPerSlide: 2 }, headline: '5 মিনিট' },
  compute: (inputs) => {
    // Select value must be an exact string; an array/object coercing
    // to 'words' (or a prototype name) is rejected (depth21A).
    const mode = inputs.mode === undefined ? 'words' : inputs.mode;
    if (mode !== 'words' && mode !== 'slides') {
      return {
        ok: false,
        error: {
          bn: 'হিসাবের ধরন বাছুন।',
          en: 'Choose how to calculate.',
        },
      };
    }
    if (mode === 'words') {
      const words = num(inputs.words);
      if (!Number.isFinite(words) || words <= 0 || !Number.isInteger(words)) {
        return {
          ok: false,
          error: {
            bn: 'শব্দের সংখ্যা ঠিকভাবে বসান।',
            en: 'Enter the word count correctly.',
          },
        };
      }
      const minutes = words / 130;
      if (!Number.isFinite(minutes)) {
        return {
          ok: false,
          error: {
            bn: 'শব্দের সংখ্যা ঠিকভাবে বসান।',
            en: 'Enter the word count correctly.',
          },
        };
      }
      return {
        ok: true,
        headline: `${fmt(minutes)} মিনিট`,
        headlineLabel: { bn: 'প্রেজেন্টেশনের সময়', en: 'Presentation time' },
        tiles: [
          { label: { bn: 'মোট শব্দ', en: 'Total words' }, value: fmt(words) },
          { label: { bn: 'বলার গতি', en: 'Speaking pace' }, value: '130 wpm' },
          { label: { bn: 'সময়', en: 'Time' }, value: `${fmt(minutes)} মিনিট` },
        ],
        note: {
          bn: '১৩০ শব্দ/মিনিট ধরে হিসাব করা হয়েছে। প্রশ্নোত্তর ও বিরতির জন্য আলাদা সময় রাখুন।',
          en: 'Calculated at 130 words per minute. Keep separate time for questions and pauses.',
        },
        copyText: `${fmt(words)} words at 130 wpm = ${fmt(minutes)} minutes`,
      };
    }
    const slides = num(inputs.slides);
    const perSlide = num(inputs.minutesPerSlide);
    if (!Number.isFinite(slides) || slides <= 0 || !Number.isInteger(slides) || !Number.isFinite(perSlide) || perSlide <= 0) {
      return {
        ok: false,
        error: {
          bn: 'স্লাইডের সংখ্যা ও প্রতি স্লাইডের মিনিট ঠিকভাবে বসান।',
          en: 'Enter the slide count and minutes per slide correctly.',
        },
      };
    }
    const minutes = slides * perSlide;
    if (!Number.isFinite(minutes)) {
      return {
        ok: false,
        error: {
          bn: 'স্লাইডের সংখ্যা ও প্রতি স্লাইডের মিনিট ঠিকভাবে বসান।',
          en: 'Enter the slide count and minutes per slide correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(minutes)} মিনিট`,
      headlineLabel: { bn: 'প্রেজেন্টেশনের সময়', en: 'Presentation time' },
      tiles: [
        { label: { bn: 'স্লাইড', en: 'Slides' }, value: fmt(slides) },
        { label: { bn: 'প্রতি স্লাইডে', en: 'Per slide' }, value: `${fmt(perSlide)} মিনিট` },
        { label: { bn: 'সময়', en: 'Time' }, value: `${fmt(minutes)} মিনিট` },
      ],
      note: {
        bn: 'প্রতি স্লাইডে গড়ে ১–২ মিনিট ধরা হয়। প্রশ্নোত্তরের জন্য আলাদা সময় রাখুন।',
        en: 'About 1–2 minutes per slide is usual. Keep separate time for questions.',
      },
      copyText: `${fmt(slides)} slides × ${fmt(perSlide)} min = ${fmt(minutes)} minutes`,
    };
  },
};
