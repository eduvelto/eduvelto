// Eduvelto — Calorie Burn Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Calories = MET x weight (kg) x hours. MET values per the Compendium of
// Physical Activities (2011): walking moderate 3.5, running 6 mph 9.8,
// cycling 16-19 km/h 6.8, swimming freestyle light/moderate 5.8, cricket
// batting/bowling 4.8, football casual 7.0. Estimate, not a measurement.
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

const METS: Record<string, number> = {
  walking: 3.5,
  running: 9.8,
  cycling: 6.8,
  swimming: 5.8,
  cricket: 4.8,
  football: 7.0,
};

export const calorieBurnCalculatorSpec: GeneratedToolSpec = {
  slug: 'calorie-burn-calculator',
  category: 'health',
  titleBn: 'ক্যালরি বার্ন ক্যালকুলেটর',
  titleEn: 'Calorie Burn Calculator',
  descriptionBn: 'ব্যায়ামের ধরন, ওজন ও সময় থেকে কত ক্যালরি পুড়ল তা হিসাব করুন।',
  descriptionEn: 'Work out calories burned from the activity, your weight and the workout duration.',
  crumbBn: 'ক্যালরি বার্ন',
  crumbEn: 'Calorie Burn',
  relatedSlugs: ['calorie-tdee-calculator', 'bmi-calculator', 'steps-to-calories-calculator'],
  icon: 'flame',
  keywords: [
    'calorie burn calculator', 'calories burned calculator', 'met calculator',
    'exercise calorie calculator', 'ক্যালরি বার্ন ক্যালকুলেটর', 'ক্যালরি হিসাব',
  ],
  sourceNote: {
    bn: 'এমইটি মান কম্পেন্ডিয়াম অব ফিজিক্যাল অ্যাকটিভিটিস (২০১১) অনুযায়ী — হাঁটা ৩.৫, দৌড় ৯.৮, সাইকেল ৬.৮, সাঁতার ৫.৮, ক্রিকেট ৪.৮, ফুটবল ৭.০। অনুমান মাত্র, চিকিৎসাগত পরিমাপ নয়।',
    en: 'MET values per the Compendium of Physical Activities (2011) — walking 3.5, running 9.8, cycling 6.8, swimming 5.8, cricket 4.8, football 7.0. Estimate only, not a medical measurement.',
  },
  fields: [
    {
      key: 'activity',
      kind: 'select',
      label: { bn: 'ব্যায়ামের ধরন', en: 'Activity' },
      options: [
        { value: 'running', label: { bn: 'দৌড় (৯.৭ কিমি/ঘণ্টা) — ৯.৮', en: 'Running (9.7 km/h) — 9.8' } },
        { value: 'walking', label: { bn: 'হাঁটা, মাঝারি (৪.৮ কিমি/ঘণ্টা) — ৩.৫', en: 'Walking, moderate (4.8 km/h) — 3.5' } },
        { value: 'cycling', label: { bn: 'সাইকেল (১৬–১৯ কিমি/ঘণ্টা) — ৬.৮', en: 'Cycling (16–19 km/h) — 6.8' } },
        { value: 'swimming', label: { bn: 'সাঁতার, ফ্রিস্টাইল — ৫.৮', en: 'Swimming, freestyle — 5.8' } },
        { value: 'cricket', label: { bn: 'ক্রিকেট (ব্যাটিং/বোলিং) — ৪.৮', en: 'Cricket (batting/bowling) — 4.8' } },
        { value: 'football', label: { bn: 'ফুটবল (সাধারণ খেলা) — ৭.০', en: 'Football (casual) — 7.0' } },
      ],
    },
    {
      key: 'weightKg',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Weight (kg)' },
      min: 1,
      max: 300,
      step: 0.1,
      defaultValue: 70,
    },
    {
      key: 'durationMinutes',
      kind: 'number',
      label: { bn: 'সময় (মিনিট)', en: 'Duration (minutes)' },
      min: 1,
      max: 1440,
      step: 1,
      defaultValue: 30,
    },
  ],
  example: { inputs: { activity: 'running', weightKg: 70, durationMinutes: 30 }, headline: '343' },
  compute: (inputs) => {
    const activity = typeof inputs.activity === 'string' ? inputs.activity : inputs.activity == null ? 'running' : '';
    // Own-property check: 'constructor'/'__proto__' previously resolved
    // through the prototype chain and headlined NaN with ok:true.
    const met = Object.prototype.hasOwnProperty.call(METS, activity) ? METS[activity] : undefined;
    const weight = num(inputs.weightKg);
    const minutes = num(inputs.durationMinutes);
    if (met === undefined || !Number.isFinite(weight) || !Number.isFinite(minutes) || weight < 1 || weight > 300 || minutes < 1 || minutes > 1440) {
      return {
        ok: false,
        error: {
          bn: 'ব্যায়াম, ওজন ও সময় ঠিকভাবে বসান।',
          en: 'Enter the activity, weight and duration correctly.',
        },
      };
    }
    const hours = minutes / 60;
    const kcal = met * weight * hours;
    const perHour = met * weight;
    return {
      ok: true,
      headline: fmt(kcal),
      headlineLabel: { bn: 'পোড়া ক্যালরি (কিলোক্যালরি)', en: 'Calories burned (kcal)' },
      tiles: [
        { label: { bn: 'এমইটি মান', en: 'MET value' }, value: fmt(met) },
        { label: { bn: 'সময়', en: 'Duration' }, value: `${fmt(minutes)} মিনিট` },
        { label: { bn: 'প্রতি ঘণ্টায়', en: 'Calories per hour' }, value: `${fmt(perHour)} kcal` },
      ],
      note: {
        bn: `সূত্র: ক্যালরি = এমইটি × ওজন × ঘণ্টা। আসল খরচ ফিটনেস, গতি ও ভূখণ্ড অনুযায়ী ভিন্ন হতে পারে।`,
        en: `Formula: calories = MET × weight × hours. Actual burn varies with fitness, pace and terrain.`,
      },
      copyText: `${activity}: ${fmt(met)} MET x ${fmt(weight)} kg x ${fmt(minutes)} min = ${fmt(kcal)} kcal`,
    };
  },
};
