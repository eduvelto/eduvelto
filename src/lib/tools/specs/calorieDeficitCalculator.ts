// Eduvelto — Calorie Deficit Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Target daily calories = TDEE − daily deficit. Days to goal =
// target loss (kg) × 7,700 ÷ daily deficit, since 1 kg of body fat
// holds about 7,700 kcal (Wishnofsky, 1958). The 7,700 rule is an
// estimate for the first weeks — real loss slows as weight drops.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const calorieDeficitCalculatorSpec: GeneratedToolSpec = {
  slug: 'calorie-deficit-calculator',
  category: 'health',
  titleBn: 'ক্যালোরি ঘাটতি ক্যালকুলেটর',
  titleEn: 'Calorie Deficit Calculator',
  descriptionBn: 'দৈনিক ক্যালোরি চাহিদা ও লক্ষ্য ওজন কমানো থেকে কত ক্যালোরি খাবেন আর কত দিন লাগবে, হিসাব করুন।',
  descriptionEn: 'Work out your target daily calories and how many days your goal takes from your TDEE and daily deficit.',
  crumbBn: 'ক্যালোরি ঘাটতি',
  crumbEn: 'Calorie Deficit',
  relatedSlugs: ['calorie-tdee-calculator', 'calorie-burn-calculator', 'daily-protein-calculator'],
  icon: 'flame',
  keywords: [
    'calorie deficit calculator', 'how many days to lose weight', 'target calories for weight loss',
    'ক্যালোরি ঘাটতি ক্যালকুলেটর', 'ওজন কমাতে ক্যালোরি', 'কত দিনে ওজন কমবে',
  ],
  sourceNote: {
    bn: 'সূত্র: ১ কেজি চর্বি ≈ ৭,৭০০ কিলোক্যালরি (Wishnofsky, ১৯৫৮) — শুরুর সপ্তাহগুলোর আনুমানিক হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: 1 kg of body fat ≈ 7,700 kcal (Wishnofsky, 1958) — an estimate for the first weeks (December 2026).',
  },
  fields: [
    {
      key: 'tdee',
      kind: 'number',
      label: { bn: 'দৈনিক ক্যালোরি চাহিদা (TDEE)', en: 'Daily calorie need (TDEE)' },
      min: 0,
      step: 1,
      defaultValue: 2200,
    },
    {
      key: 'lossKg',
      kind: 'number',
      label: { bn: 'কমাতে চান (কেজি)', en: 'Weight to lose (kg)' },
      min: 0,
      step: 0.5,
      defaultValue: 5,
    },
    {
      key: 'deficit',
      kind: 'number',
      label: { bn: 'দৈনিক ঘাটতি (কিলোক্যালরি)', en: 'Daily deficit (kcal)' },
      min: 0,
      step: 10,
      defaultValue: 500,
    },
  ],
  example: { inputs: { tdee: 2200, lossKg: 5, deficit: 500 }, headline: '77 দিন' },
  compute: (inputs) => {
    const tdee = num(inputs.tdee);
    const lossKg = num(inputs.lossKg);
    const deficit = num(inputs.deficit);
    if (!Number.isFinite(tdee) || !Number.isFinite(lossKg) || !Number.isFinite(deficit)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    if (tdee <= 0 || tdee > 20000) {
      return {
        ok: false,
        error: {
          bn: 'দৈনিক ক্যালোরি চাহিদা ০-এর বেশি ও ২০,০০০-এর মধ্যে হতে হবে।',
          en: 'Your daily calorie need must be greater than 0 and at most 20,000.',
        },
      };
    }
    if (lossKg <= 0 || lossKg > 500) {
      return {
        ok: false,
        error: {
          bn: 'কমাতে চাওয়া ওজন ০-এর বেশি ও ৫০০ কেজির মধ্যে হতে হবে।',
          en: 'The weight you want to lose must be greater than 0 and at most 500 kg.',
        },
      };
    }
    if (deficit < 1) {
      return {
        ok: false,
        error: {
          bn: 'দৈনিক ঘাটতি কমপক্ষে ১ কিলোক্যালরি হতে হবে।',
          en: 'The daily deficit must be at least 1 kcal.',
        },
      };
    }
    if (deficit >= tdee) {
      return {
        ok: false,
        error: {
          bn: 'ঘাটতি দৈনিক চাহিদার চেয়ে কম হতে হবে — নাহলে খাওয়ার ক্যালোরি শূন্য বা ঋণাত্মক হয়।',
          en: 'The deficit must be smaller than your daily need — otherwise the target calories would be zero or negative.',
        },
      };
    }
    const targetCalories = tdee - deficit;
    const totalDeficit = lossKg * 7700;
    const days = totalDeficit / deficit;
    return {
      ok: true,
      headline: `${fmt(days)} দিন`,
      headlineLabel: { bn: 'লক্ষ্যে পৌঁছাতে সময়', en: 'Time to reach your goal' },
      tiles: [
        { label: { bn: 'লক্ষ্য দৈনিক ক্যালোরি', en: 'Target daily calories' }, value: `${fmt(targetCalories)} kcal/দিন` },
        { label: { bn: 'মোট ঘাটতি দরকার', en: 'Total deficit needed' }, value: `${fmt(totalDeficit)} kcal` },
        { label: { bn: 'সাপ্তাহিক কমবে', en: 'Weekly loss' }, value: `${fmt((deficit * 7) / 7700)} kg/সপ্তাহ` },
      ],
      note: targetCalories < 1000
        ? {
            bn: 'সতর্কতা: এই লক্ষ্য দৈনিক ক্যালোরি খুবই কম। চিকিৎসকের তত্ত্বাবধান ছাড়া এত কম ক্যালোরি খাবেন না — ঘাটতি কমিয়ে নিরাপদ সীমা নিয়ে চিকিৎসকের পরামর্শ নিন। ৭,৭০০-এর নিয়মও শুরুর সপ্তাহগুলোর আনুমানিক হিসাব মাত্র।',
            en: 'Warning: this target is very few calories a day. Do not eat this little without medical supervision — reduce the deficit and ask a doctor about a safe limit. The 7,700 rule is also only an estimate for the first weeks.',
          }
        : {
            bn: '৭,৭০০-এর নিয়ম শুরুর সপ্তাহগুলোর আনুমানিক হিসাব — ওজন কমলে শরীরের চাহিদা কমে, তাই কমা ধীর হয়। খুব কম ক্যালোরি খাওয়া ঝুঁকিপূর্ণ হতে পারে; নিরাপদ সীমা নিয়ে চিকিৎসকের পরামর্শ নিন।',
            en: 'The 7,700 rule is an estimate for the first weeks — as weight drops, the body needs less, so loss slows. Eating very few calories can be risky; ask a doctor about a safe limit.',
          },
      copyText: `To lose ${fmt(lossKg)} kg with a ${fmt(deficit)} kcal/day deficit from a ${fmt(tdee)} kcal TDEE: eat ${fmt(targetCalories)} kcal/day for about ${fmt(days)} days`,
    };
  },
};
