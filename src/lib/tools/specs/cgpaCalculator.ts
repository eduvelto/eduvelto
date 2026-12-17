// Eduvelto — CGPA Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// CGPA = Σ(credit × grade point) / Σ(credit), on the 4.00 scale,
// for three courses.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const cgpaCalculatorSpec: GeneratedToolSpec = {
  slug: 'cgpa-calculator',
  category: 'education',
  titleBn: 'সিজিপিএ ক্যালকুলেটর',
  titleEn: 'CGPA Calculator',
  descriptionBn: 'তিনটি কোর্সের ক্রেডিট ও গ্রেড পয়েন্ট বসিয়ে ৪.০০ স্কেলে সিজিপিএ বের করুন।',
  descriptionEn: 'Enter credits and grade points for three courses to work out your CGPA on the 4.00 scale.',
  crumbBn: 'সিজিপিএ',
  crumbEn: 'CGPA',
  relatedSlugs: ['nu-cgpa-calculator', 'cgpa-to-percentage-converter', 'cgpa-target-planner'],
  icon: 'certificate',
  keywords: [
    'CGPA calculator', 'calculate CGPA 4.00 scale', 'credit grade point average',
    'সিজিপিএ ক্যালকুলেটর', 'সিজিপিএ বের করা',
  ],
  sourceNote: {
    bn: 'সূত্র: সিজিপিএ = Σ(ক্রেডিট × গ্রেড পয়েন্ট) ÷ Σ(ক্রেডিট), ৪.০০ স্কেলে — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: CGPA = Σ(credit × grade point) ÷ Σ(credit), on the 4.00 scale, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'credits1',
      kind: 'number',
      label: { bn: 'কোর্স ১ — ক্রেডিট', en: 'Course 1 — credits' },
      min: 0.5,
      max: 6,
      step: 0.5,
      defaultValue: 3,
    },
    {
      key: 'grade1',
      kind: 'number',
      label: { bn: 'কোর্স ১ — গ্রেড পয়েন্ট (০–৪)', en: 'Course 1 — grade point (0–4)' },
      min: 0,
      max: 4,
      step: 0.25,
      defaultValue: 4,
    },
    {
      key: 'credits2',
      kind: 'number',
      label: { bn: 'কোর্স ২ — ক্রেডিট', en: 'Course 2 — credits' },
      min: 0.5,
      max: 6,
      step: 0.5,
      defaultValue: 3,
    },
    {
      key: 'grade2',
      kind: 'number',
      label: { bn: 'কোর্স ২ — গ্রেড পয়েন্ট (০–৪)', en: 'Course 2 — grade point (0–4)' },
      min: 0,
      max: 4,
      step: 0.25,
      defaultValue: 3.5,
    },
    {
      key: 'credits3',
      kind: 'number',
      label: { bn: 'কোর্স ৩ — ক্রেডিট', en: 'Course 3 — credits' },
      min: 0.5,
      max: 6,
      step: 0.5,
      defaultValue: 2,
    },
    {
      key: 'grade3',
      kind: 'number',
      label: { bn: 'কোর্স ৩ — গ্রেড পয়েন্ট (০–৪)', en: 'Course 3 — grade point (0–4)' },
      min: 0,
      max: 4,
      step: 0.25,
      defaultValue: 3,
    },
  ],
  example: {
    inputs: { credits1: 3, grade1: 4, credits2: 3, grade2: 3.5, credits3: 2, grade3: 3 },
    headline: '3.56',
  },
  compute: (inputs) => {
    const credits = [num(inputs.credits1), num(inputs.credits2), num(inputs.credits3)];
    const grades = [num(inputs.grade1), num(inputs.grade2), num(inputs.grade3)];
    if (credits.some((c) => !Number.isFinite(c)) || grades.some((g) => !Number.isFinite(g))) {
      return {
        ok: false,
        error: {
          bn: 'সব কোর্সের ক্রেডিট ও গ্রেড পয়েন্ট ঠিকভাবে বসান।',
          en: 'Enter the credits and grade points for all courses correctly.',
        },
      };
    }
    if (credits.some((c) => c < 0.5 || c > 6) || grades.some((g) => g < 0 || g > 4)) {
      return {
        ok: false,
        error: {
          bn: 'ক্রেডিট ০.৫ থেকে ৬-এর মধ্যে এবং গ্রেড পয়েন্ট ০ থেকে ৪-এর মধ্যে হতে হবে।',
          en: 'Credits must be between 0.5 and 6, and grade points between 0 and 4.',
        },
      };
    }
    const totalCredits = credits[0] + credits[1] + credits[2];
    const totalPoints = credits[0] * grades[0] + credits[1] * grades[1] + credits[2] * grades[2];
    const cgpa = totalPoints / totalCredits;
    return {
      ok: true,
      headline: fmt(cgpa),
      headlineLabel: { bn: 'সিজিপিএ (৪.০০ স্কেল)', en: 'CGPA (4.00 scale)' },
      tiles: [
        { label: { bn: 'সিজিপিএ', en: 'CGPA' }, value: fmt(cgpa) },
        { label: { bn: 'মোট ক্রেডিট', en: 'Total credits' }, value: fmt(totalCredits) },
        { label: { bn: 'মোট গ্রেড পয়েন্ট', en: 'Total grade points' }, value: fmt(totalPoints) },
      ],
      note: {
        bn: '৪.০০ স্কেলের সিজিপিএ। সব বিশ্ববিদ্যালয়ের জন্য CGPA টুলে নিজের বিশ্ববিদ্যালয় বাছুন — সেই বিশ্ববিদ্যালয়ের স্কেলেই হিসাব হবে।',
        en: 'CGPA on the 4.00 scale. For any university, choose your university in the CGPA tool — it calculates on that university\'s scale.',
      },
      copyText: `CGPA: (${fmt(credits[0])}×${fmt(grades[0])} + ${fmt(credits[1])}×${fmt(grades[1])} + ${fmt(credits[2])}×${fmt(grades[2])}) / ${fmt(totalCredits)} = ${fmt(cgpa)}.`,
    };
  },
};
