// Eduvelto — Exam Marks Needed Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Total marks, marks obtained so far and marks in remaining exams -> marks
// needed + needed % in the remaining exams. If the needed marks exceed the
// remaining marks, the target is impossible and compute returns ok:false.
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

/** Needed marks/% round UP to 2 decimals so the shown figure is enough (depth19B). */
function fmtCeil(n: number): string {
  return fmt(Math.max(0, Math.ceil(n * 100 - 1e-7)) / 100);
}

export const examMarksNeededCalculatorSpec: GeneratedToolSpec = {
  slug: 'exam-marks-needed-calculator',
  category: 'education',
  titleBn: 'পরীক্ষায় নম্বর ক্যালকুলেটর',
  titleEn: 'Exam Marks Needed Calculator',
  descriptionBn: 'লক্ষ্য নম্বর পেতে বাকি পরীক্ষায় কত নম্বর দরকার তা হিসাব করুন।',
  descriptionEn: 'Work out the marks you still need in remaining exams to reach your target score.',
  crumbBn: 'নম্বর দরকার',
  crumbEn: 'Marks Needed',
  relatedSlugs: ['grade-analyzer', 'ssc-hsc-gpa-calculator', 'pass-fail-analyzer'],
  icon: 'gradCap',
  keywords: [
    'exam marks needed calculator', 'marks needed calculator', 'target score calculator',
    'পরীক্ষায় নম্বর ক্যালকুলেটর', 'কত নম্বর দরকার', 'লক্ষ্য নম্বর হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'totalMarks',
      kind: 'number',
      label: { bn: 'মোট নম্বর', en: 'Total marks' },
      min: 1,
      step: 1,
      defaultValue: 1000,
    },
    {
      key: 'obtainedSoFar',
      kind: 'number',
      label: { bn: 'এখন পর্যন্ত পাওয়া নম্বর', en: 'Marks obtained so far' },
      min: 0,
      step: 1,
      defaultValue: 320,
    },
    {
      key: 'remainingMarks',
      kind: 'number',
      label: { bn: 'বাকি পরীক্ষার নম্বর', en: 'Marks in remaining exams' },
      min: 0,
      step: 1,
      defaultValue: 500,
    },
    {
      key: 'targetPct',
      kind: 'number',
      label: { bn: 'লক্ষ্য (%)', en: 'Target (%)' },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 80,
    },
  ],
  example: { inputs: { totalMarks: 1000, obtainedSoFar: 320, remainingMarks: 500, targetPct: 80 }, headline: '96%' },
  compute: (inputs) => {
    const total = num(inputs.totalMarks);
    const obtained = num(inputs.obtainedSoFar);
    const remaining = num(inputs.remainingMarks);
    const targetPct = num(inputs.targetPct);
    if (
      !Number.isFinite(total) || !Number.isFinite(obtained) || !Number.isFinite(remaining)
      || !Number.isFinite(targetPct) || total <= 0 || obtained < 0 || remaining < 0
      || targetPct < 0 || targetPct > 100
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো নম্বর ঠিকভাবে বসান — লক্ষ্য ০–১০০% এর মধ্যে হতে হবে।',
          en: 'Enter all marks correctly — the target must be between 0% and 100%.',
        },
      };
    }
    // Obtained marks come from finished exams and remaining marks are
    // still to come, so together they cannot exceed the total (depth19B).
    if (obtained > total || remaining > total || obtained + remaining > total * (1 + 1e-9)) {
      return {
        ok: false,
        error: {
          bn: 'পাওয়া নম্বর ও বাকি পরীক্ষার নম্বর মিলিয়ে মোট নম্বরের বেশি হতে পারে না।',
          en: 'Marks obtained plus marks remaining cannot be more than the total marks.',
        },
      };
    }
    const targetMarks = total * (targetPct / 100);
    if (!Number.isFinite(targetMarks) || total > 1e15) {
      return {
        ok: false,
        error: {
          bn: 'সংখ্যাগুলো এত বড় যে ঠিকভাবে হিসাব করা যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
          en: 'These numbers are too large to calculate exactly — try smaller numbers.',
        },
      };
    }
    const needed = targetMarks - obtained;
    if (needed <= 0) {
      return {
        ok: true,
        headline: '0%',
        headlineLabel: { bn: 'বাকি পরীক্ষায় দরকার', en: 'Needed in remaining exams' },
        tiles: [
          { label: { bn: 'দরকার নম্বর', en: 'Marks needed' }, value: '0' },
          { label: { bn: 'বাকি পরীক্ষার নম্বর', en: 'Remaining marks' }, value: fmt(remaining) },
          { label: { bn: 'লক্ষ্য নম্বর', en: 'Target marks' }, value: fmt(targetMarks) },
        ],
        note: {
          bn: `লক্ষ্য ${fmt(targetMarks)} নম্বর ইতিমধ্যে পেরিয়ে গেছে — বাকি পরীক্ষায় আর নম্বর দরকার নেই।`,
          en: `You have already passed the target of ${fmt(targetMarks)} marks — no more marks are needed.`,
        },
        copyText: `Target ${fmt(targetPct)}% of ${fmt(total)} = ${fmt(targetMarks)} marks; already have ${fmt(obtained)}, so 0 more needed.`,
      };
    }
    if (needed > remaining) {
      return {
        ok: false,
        error: {
          bn: `এই লক্ষ্য সম্ভব নয় — দরকার ${fmtCeil(needed)} নম্বর, কিন্তু বাকি পরীক্ষায় আছে মাত্র ${fmt(remaining)} নম্বর। লক্ষ্য কমান বা মোট নম্বর ঠিক করুন।`,
          en: `This target is not possible — you need ${fmtCeil(needed)} marks, but only ${fmt(remaining)} marks remain. Lower the target or check the totals.`,
        },
      };
    }
    const neededPct = (needed / remaining) * 100;
    return {
      ok: true,
      headline: `${fmtCeil(neededPct)}%`,
      headlineLabel: { bn: 'বাকি পরীক্ষায় দরকার', en: 'Needed in remaining exams' },
      tiles: [
        { label: { bn: 'দরকার নম্বর', en: 'Marks needed' }, value: fmtCeil(needed) },
        { label: { bn: 'বাকি পরীক্ষার নম্বর', en: 'Remaining marks' }, value: fmt(remaining) },
        { label: { bn: 'লক্ষ্য নম্বর', en: 'Target marks' }, value: fmt(targetMarks) },
      ],
      note: {
        bn: `লক্ষ্য ${fmt(targetPct)}% মানে মোট ${fmt(targetMarks)} নম্বর; এখন পর্যন্ত পেয়েছেন ${fmt(obtained)}। বাকি ${fmt(remaining)} নম্বরের মধ্যে অন্তত ${fmtCeil(needed)} নম্বর (${fmtCeil(neededPct)}%) পেতে হবে।`,
        en: `A ${fmt(targetPct)}% target means ${fmt(targetMarks)} marks in total; you have ${fmt(obtained)} so far. You need at least ${fmtCeil(needed)} of the remaining ${fmt(remaining)} marks (${fmtCeil(neededPct)}%).`,
      },
      copyText: `Need at least ${fmtCeil(needed)} of ${fmt(remaining)} remaining marks (${fmtCeil(neededPct)}%) to reach ${fmt(targetPct)}% of ${fmt(total)}`,
    };
  },
};
