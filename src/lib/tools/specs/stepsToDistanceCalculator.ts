// Eduvelto — Steps to Distance Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Step length ≈ height × factor (ACSM rule of thumb): male 0.415,
// female 0.413, average 0.414. Distance = steps × step length.
// 1 mile = 1.60934 km.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const stepsToDistanceCalculatorSpec: GeneratedToolSpec = {
  slug: 'steps-to-distance-calculator',
  category: 'health',
  titleBn: 'ধাপ থেকে দূরত্ব ক্যালকুলেটর',
  titleEn: 'Steps to Distance Calculator',
  descriptionBn: 'ধাপের সংখ্যা ও উচ্চতা থেকে কত কিলোমিটার হেঁটেছেন, হিসাব করুন।',
  descriptionEn: 'Turn your step count into kilometres and miles using your height and a standard step-length rule.',
  crumbBn: 'ধাপ থেকে দূরত্ব',
  crumbEn: 'Steps to Distance',
  relatedSlugs: ['steps-to-calories-calculator', 'daily-walking-goal-calculator', 'pace-speed-calculator'],
  icon: 'compass',
  keywords: [
    'steps to distance calculator', 'how many km is 10000 steps', 'step length from height',
    'ধাপ থেকে দূরত্ব ক্যালকুলেটর', '১০০০০ ধাপ কত কিলোমিটার', 'হাঁটার দূরত্ব হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: ধাপের দৈর্ঘ্য ≈ উচ্চতা × ০.৪১৪ (পুরুষ ০.৪১৫, নারী ০.৪১৩) — ACSM-এর সাধারণ নিয়ম (ডিসেম্বর ২০২৬)।',
    en: 'Formula: step length ≈ height × 0.414 (male 0.415, female 0.413) — the ACSM rule of thumb (December 2026).',
  },
  fields: [
    {
      key: 'steps',
      kind: 'number',
      label: { bn: 'ধাপের সংখ্যা', en: 'Number of steps' },
      min: 0,
      step: 1,
      defaultValue: 10000,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 0,
      max: 300,
      step: 1,
      defaultValue: 170,
    },
    {
      key: 'sex',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Sex' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
        { value: 'average', label: { bn: 'গড়', en: 'Average' } },
      ],
    },
  ],
  example: { inputs: { steps: 10000, height: 170, sex: 'average' }, headline: '7.04 km' },
  compute: (inputs) => {
    const steps = Number(inputs.steps);
    const height = Number(inputs.height);
    const sex = String(inputs.sex);
    if (!Number.isFinite(steps) || !Number.isFinite(height)) {
      return {
        ok: false,
        error: {
          bn: 'ধাপের সংখ্যা ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter the step count and height correctly.',
        },
      };
    }
    if (steps < 0) {
      return {
        ok: false,
        error: {
          bn: 'ধাপের সংখ্যা ০ বা তার বেশি হতে হবে।',
          en: 'The step count must be 0 or more.',
        },
      };
    }
    if (height <= 0 || height > 300) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ০-এর বেশি ও ৩০০ সেমির মধ্যে হতে হবে।',
          en: 'Height must be greater than 0 and up to 300 cm.',
        },
      };
    }
    if (sex !== 'male' && sex !== 'female' && sex !== 'average') {
      return {
        ok: false,
        error: {
          bn: 'লিঙ্গের একটি বিকল্প বাছুন।',
          en: 'Choose one of the sex options.',
        },
      };
    }
    const factor = sex === 'male' ? 0.415 : sex === 'female' ? 0.413 : 0.414;
    const stepLengthCm = height * factor;
    const km = (steps * stepLengthCm) / 100000;
    const miles = km / 1.60934;
    if (!Number.isFinite(km)) {
      return {
        ok: false,
        error: {
          bn: 'ধাপের সংখ্যা ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter the steps and height correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(km)} km`,
      headlineLabel: { bn: 'মোট দূরত্ব', en: 'Total distance' },
      tiles: [
        { label: { bn: 'মাইল', en: 'Miles' }, value: `${fmt(miles)} miles` },
        { label: { bn: 'এক ধাপের দৈর্ঘ্য', en: 'Step length' }, value: `${fmt(stepLengthCm)} cm` },
        { label: { bn: 'মোট ধাপ', en: 'Total steps' }, value: fmt(steps) },
      ],
      note: {
        bn: 'ধাপের দৈর্ঘ্য উচ্চতার অনুপাতে ধরা হয়েছে — আসল দৈর্ঘ্য হাঁটার ধরন ও গতির সঙ্গে বদলায়, তাই এটি আনুমানিক হিসাব।',
        en: 'Step length is estimated from height — the real length varies with gait and pace, so this is an approximation.',
      },
      copyText: `${fmt(steps)} steps at ${fmt(height)} cm height = ${fmt(km)} km (${fmt(miles)} miles), step length ${fmt(stepLengthCm)} cm`,
    };
  },
};
