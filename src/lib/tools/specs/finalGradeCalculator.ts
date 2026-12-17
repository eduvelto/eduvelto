// Eduvelto — Final Grade Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Required final = (desired − current × (1 − w)) / w, where w is the
// final exam's weight as a fraction of the total grade.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as 0 (depth19B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Needed score rounds UP to 2 decimals so the shown figure is enough (depth19B). */
function fmtCeil(n: number): string {
  return fmt(Math.max(0, Math.ceil(n * 100 - 1e-7)) / 100);
}

export const finalGradeCalculatorSpec: GeneratedToolSpec = {
  slug: 'final-grade-calculator',
  category: 'education',
  titleBn: 'ফাইনাল গ্রেড ক্যালকুলেটর',
  titleEn: 'Final Grade Calculator',
  descriptionBn: 'বর্তমান নম্বর, লক্ষ্য গ্রেড ও ফাইনাল পরীক্ষার ওজন বসিয়ে ফাইনালে কত নম্বর দরকার তা বের করুন।',
  descriptionEn: 'Enter your current grade, target grade and the final exam’s weight to find the score you need on the final.',
  crumbBn: 'ফাইনাল গ্রেড',
  crumbEn: 'Final Grade',
  relatedSlugs: ['exam-marks-needed-calculator', 'cgpa-target-planner', 'grade-analyzer'],
  icon: 'gradCap',
  keywords: [
    'final grade calculator', 'what score do I need on the final', 'final exam grade needed',
    'ফাইনাল গ্রেড ক্যালকুলেটর', 'ফাইনালে কত নম্বর দরকার',
  ],
  sourceNote: {
    bn: 'সূত্র: ফাইনালে দরকার = (লক্ষ্য − বর্তমান × (১ − ওজন)) ÷ ওজন — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: required on final = (target − current × (1 − weight)) ÷ weight, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'currentGrade',
      kind: 'number',
      label: { bn: 'বর্তমান নম্বর (%)', en: 'Current grade (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 80,
    },
    {
      key: 'desiredGrade',
      kind: 'number',
      label: { bn: 'লক্ষ্য গ্রেড (%)', en: 'Target grade (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 85,
    },
    {
      key: 'finalWeight',
      kind: 'number',
      label: { bn: 'ফাইনাল পরীক্ষার ওজন (%)', en: 'Final exam weight (%)' },
      min: 5,
      max: 100,
      step: 1,
      defaultValue: 40,
    },
  ],
  example: { inputs: { currentGrade: 80, desiredGrade: 85, finalWeight: 40 }, headline: '92.5%' },
  compute: (inputs) => {
    const current = num(inputs.currentGrade);
    const desired = num(inputs.desiredGrade);
    const weightPct = num(inputs.finalWeight);
    if (!Number.isFinite(current) || !Number.isFinite(desired) || !Number.isFinite(weightPct)) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান নম্বর, লক্ষ্য গ্রেড ও ফাইনালের ওজন ঠিকভাবে বসান।',
          en: 'Enter the current grade, target grade and final weight correctly.',
        },
      };
    }
    if (current < 0 || current > 100 || desired < 0 || desired > 100) {
      return {
        ok: false,
        error: {
          bn: 'নম্বর ০ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'Grades must be between 0 and 100.',
        },
      };
    }
    if (weightPct < 5 || weightPct > 100) {
      return {
        ok: false,
        error: {
          bn: 'ফাইনালের ওজন ৫% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'The final weight must be between 5% and 100%.',
        },
      };
    }
    const w = weightPct / 100;
    const required = (desired - current * (1 - w)) / w;
    if (required > 100) {
      return {
        ok: false,
        error: {
          bn: `এই লক্ষ্য পূরণ সম্ভব নয় — ফাইনালে ${fmt(required)}% দরকার হতো, যা ১০০%-এর বেশি।`,
          en: `This target cannot be reached — it would need ${fmt(required)}% on the final, above 100%.`,
        },
      };
    }
    const needed = Math.max(0, required);
    const currentWeighted = current * (1 - w);
    return {
      ok: true,
      headline: `${fmtCeil(needed)}%`,
      headlineLabel: { bn: 'ফাইনালে দরকার', en: 'Needed on the final' },
      tiles: [
        { label: { bn: 'বর্তমান নম্বরের অবদান', en: 'Current grade contributes' }, value: `${fmt(currentWeighted)} points` },
        { label: { bn: 'ফাইনালের ওজন', en: 'Final exam weight' }, value: `${fmt(weightPct)}%` },
        { label: { bn: 'লক্ষ্য গ্রেড', en: 'Target grade' }, value: `${fmt(desired)}%` },
      ],
      note:
        required <= 0
          ? {
              bn: 'বর্তমান নম্বরেই লক্ষ্য পূরণ হয়ে গেছে — ফাইনালে নম্বর না পেলেও লক্ষ্য থাকবে। তবু পরীক্ষায় অংশ নেওয়ার নিয়ম জেনে নিন।',
              en: 'Your current grade already meets the target even without marks on the final. Still check any rule about sitting the exam.',
            }
          : {
              bn: 'ফাইনালে অন্তত এই নম্বর পেলে মোট গ্রেড লক্ষ্যে পৌঁছাবে। লক্ষ্য বর্তমান গ্রেডের চেয়ে বেশি হলে ফাইনালের ওজন বেশি হলে দরকারি নম্বর কমে।',
              en: 'Scoring at least this on the final brings the total grade to your target. When the target is above your current grade, a heavier final lowers the score you need.',
            },
      copyText: `Final grade: current ${fmt(current)}%, target ${fmt(desired)}%, final weight ${fmt(weightPct)}% → need at least ${fmtCeil(needed)}% on the final.`,
    };
  },
};
