// Eduvelto — One Rep Max Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Epley 1RM = weight x (1 + reps/30) as the headline; Brzycki
// 1RM = weight x 36/(37 - reps) as a tile. Estimates, not tested maxes —
// warm up and use a spotter.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const oneRepMaxCalculatorSpec: GeneratedToolSpec = {
  slug: 'one-rep-max-calculator',
  category: 'health',
  titleBn: 'ওয়ান রেপ ম্যাক্স ক্যালকুলেটর',
  titleEn: 'One Rep Max Calculator',
  descriptionBn: 'তোলা ওজন ও রেপ সংখ্যা থেকে সর্বোচ্চ একবারের ওজন অনুমান করুন।',
  descriptionEn: 'Estimate your one-rep max from the weight you lifted and the reps you managed.',
  crumbBn: 'ওয়ান রেপ ম্যাক্স',
  crumbEn: 'One Rep Max',
  relatedSlugs: ['calorie-tdee-calculator', 'macro-nutrient-calculator', 'heart-rate-zone-calculator'],
  icon: 'trophy',
  keywords: [
    'one rep max calculator', '1rm calculator', 'epley formula', 'brzycki formula',
    'ওয়ান রেপ ম্যাক্স ক্যালকুলেটর', 'সর্বোচ্চ ওজন হিসাব', 'জিম ক্যালকুলেটর',
  ],
  sourceNote: {
    bn: 'এপলে ও ব্রজিকি সূত্র অনুযায়ী অনুমান — পরীক্ষিত সর্বোচ্চ ওজন নয়; ওয়ার্ম আপ করুন ও স্পটার রাখুন।',
    en: 'Estimates by the Epley and Brzycki formulas — not tested maximum lifts; warm up and use a spotter.',
  },
  fields: [
    {
      key: 'weightKg',
      kind: 'number',
      label: { bn: 'তোলা ওজন (কেজি)', en: 'Weight lifted (kg)' },
      min: 0,
      max: 1000,
      step: 0.5,
      defaultValue: 60,
    },
    {
      key: 'reps',
      kind: 'number',
      label: { bn: 'রেপ সংখ্যা (১–১২)', en: 'Reps (1–12)' },
      min: 1,
      max: 12,
      step: 1,
      defaultValue: 8,
    },
  ],
  example: { inputs: { weightKg: 60, reps: 8 }, headline: '76' },
  compute: (inputs) => {
    const weight = num(inputs.weightKg);
    const reps = num(inputs.reps);
    if (!Number.isFinite(weight) || !Number.isFinite(reps) || weight <= 0 || weight > 1000 || reps < 1 || reps > 12 || !Number.isInteger(reps)) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ও রেপ সংখ্যা (১–১২) ঠিকভাবে বসান।',
          en: 'Enter the weight and reps (1–12) correctly.',
        },
      };
    }
    // One rep IS the tested max: raw Epley would inflate it by
    // 1/30 above the weight actually lifted (depth20B).
    const epley = reps === 1 ? weight : weight * (1 + reps / 30);
    const brzycki = (weight * 36) / (37 - reps);
    return {
      ok: true,
      headline: fmt(epley),
      headlineLabel: { bn: 'ওয়ান রেপ ম্যাক্স (কেজি)', en: 'One-rep max (kg)' },
      tiles: [
        { label: { bn: 'ব্রজিকি অনুমান', en: 'Brzycki estimate' }, value: `${fmt(brzycki)} kg` },
        { label: { bn: 'রেপ সংখ্যা', en: 'Reps' }, value: fmt(reps) },
        { label: { bn: 'সূত্র', en: 'Formula' }, value: 'Epley: w × (1 + r/30)' },
      ],
      note: {
        bn: `এপলে সূত্রে অনুমান ${fmt(epley)} কেজি, ব্রজিকি সূত্রে ${fmt(brzycki)} কেজি। দুটোই অনুমান — আসল সর্বোচ্চ ওজন পরীক্ষা না করে তুলবেন না, ওয়ার্ম আপ করুন ও স্পটার রাখুন।`,
        en: `Epley estimates ${fmt(epley)} kg, Brzycki ${fmt(brzycki)} kg. Both are estimates — never lift a true max without warming up and using a spotter.`,
      },
      copyText: `One-rep max: ${fmt(weight)} kg x ${fmt(reps)} reps = ${fmt(epley)} kg (Epley), ${fmt(brzycki)} kg (Brzycki)`,
    };
  },
};
