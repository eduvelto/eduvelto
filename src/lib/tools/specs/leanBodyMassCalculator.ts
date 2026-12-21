// Eduvelto — Lean Body Mass Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Boer formula (Boer, American Journal of Physiology, 1984):
// men LBM (kg) = 0.407 × weight (kg) + 0.267 × height (cm) − 19.2;
// women LBM (kg) = 0.252 × weight + 0.473 × height − 48.3.
// Example: male, 70 kg, 170 cm → 0.407×70 + 0.267×170 − 19.2
// = 54.68 kg (implied fat 15.32 kg, 21.89%).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const leanBodyMassCalculatorSpec: GeneratedToolSpec = {
  slug: 'lean-body-mass-calculator',
  category: 'health',
  titleBn: 'লিন বডি মাস ক্যালকুলেটর',
  titleEn: 'Lean Body Mass Calculator',
  descriptionBn: 'ওজন ও উচ্চতা থেকে বোর সূত্রে শরীরের চর্বিমুক্ত ভর (লিন বডি মাস) বের করুন।',
  descriptionEn: 'Estimate your fat-free lean body mass from your weight and height using the Boer formula.',
  crumbBn: 'লিন বডি মাস',
  crumbEn: 'Lean Body Mass',
  relatedSlugs: ['body-fat-calculator', 'bmi-calculator', 'daily-protein-calculator'],
  icon: 'pulse',
  keywords: [
    'lean body mass calculator', 'boer formula lbm', 'fat free mass calculator',
    'লিন বডি মাস ক্যালকুলেটর', 'চর্বিমুক্ত ভর হিসাব', 'বোর সূত্র',
  ],
  sourceNote: {
    bn: 'Boer, American Journal of Physiology, ১৯৮৪। জনসংখ্যার অনুমান — প্রকৃত মান DEXA বা বায়োইমপিড্যান্সে মাপা হয়।',
    en: 'Boer, American Journal of Physiology, 1984. A population estimate — true values come from DEXA or bioimpedance measurement.',
  },
  fields: [
    {
      key: 'sex',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Sex' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
      ],
    },
    {
      key: 'weight',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Weight (kg)' },
      min: 30,
      max: 250,
      step: 0.5,
      defaultValue: 70,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 120,
      max: 220,
      step: 1,
      defaultValue: 170,
    },
  ],
  example: { inputs: { sex: 'male', weight: 70, height: 170 }, headline: '54.68 kg' },
  compute: (inputs) => {
    const sex = typeof inputs.sex === 'string' ? inputs.sex : '';
    const weight = num(inputs.weight);
    const height = num(inputs.height);
    if (sex !== 'male' && sex !== 'female') {
      return {
        ok: false,
        error: {
          bn: 'লিঙ্গ বাছুন — পুরুষ বা নারী।',
          en: 'Choose a sex — male or female.',
        },
      };
    }
    if (!Number.isFinite(weight) || !Number.isFinite(height)) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter the weight and height correctly.',
        },
      };
    }
    if (weight < 30 || weight > 250) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ৩০ থেকে ২৫০ কেজির মধ্যে হতে হবে।',
          en: 'Weight must be between 30 and 250 kg.',
        },
      };
    }
    if (height < 120 || height > 220) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ১২০ থেকে ২২০ সেমির মধ্যে হতে হবে।',
          en: 'Height must be between 120 and 220 cm.',
        },
      };
    }
    const lbm =
      sex === 'male'
        ? 0.407 * weight + 0.267 * height - 19.2
        : 0.252 * weight + 0.473 * height - 48.3;
    if (lbm <= 0 || lbm >= weight) {
      return {
        ok: false,
        error: {
          bn: 'এই ওজন ও উচ্চতায় সূত্রটি প্রযোজ্য নয় — সংখ্যাগুলো মিলিয়ে দেখুন।',
          en: 'The formula does not apply to this weight and height — check the numbers.',
        },
      };
    }
    const fatMass = weight - lbm;
    const fatPct = (fatMass / weight) * 100;
    return {
      ok: true,
      headline: `${fmt(lbm)} kg`,
      headlineLabel: { bn: 'লিন বডি মাস', en: 'Lean body mass' },
      tiles: [
        { label: { bn: 'ওজনের শতাংশ', en: 'Share of body weight' }, value: `${fmt((lbm / weight) * 100)}%` },
        { label: { bn: 'চর্বির ভর (আনুমানিক)', en: 'Fat mass (implied)' }, value: `${fmt(fatMass)} kg` },
        { label: { bn: 'শরীরের চর্বি (আনুমানিক)', en: 'Body fat (implied)' }, value: `${fmt(fatPct)}%` },
      ],
      note: {
        bn: 'এটি জনসংখ্যার গড় থেকে অনুমান — মাপা পদ্ধতির (DEXA, বায়োইমপিড্যান্স) তুলনায় কয়েক কেজি এদিক-ওদিক হতে পারে। পেশিবহুল বা খুব রোগা শরীরে সূত্রটি কম নির্ভরযোগ্য।',
        en: 'This is an estimate from population averages — it can differ by a few kilograms from measured methods (DEXA, bioimpedance), and is less reliable for very muscular or very lean bodies.',
      },
      copyText: `Lean body mass: ${fmt(lbm)} kg (${fmt((lbm / weight) * 100)}% of body weight) — ${sex}, ${fmt(weight)} kg, ${fmt(height)} cm.`,
    };
  },
};
