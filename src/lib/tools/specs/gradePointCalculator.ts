// Eduvelto — Grade Point Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Bangladesh education board grade table (SSC/HSC): 80+ A+ (5.00),
// 70–79 A (4.00), 60–69 A− (3.50), 50–59 B (3.00), 40–49 C (2.00),
// 33–39 D (1.00), 0–32 F (0.00). Per-subject grade point only.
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

function gradeFor(marks: number): { grade: string; point: number } {
  if (marks >= 80) return { grade: 'A+', point: 5 };
  if (marks >= 70) return { grade: 'A', point: 4 };
  if (marks >= 60) return { grade: 'A−', point: 3.5 };
  if (marks >= 50) return { grade: 'B', point: 3 };
  if (marks >= 40) return { grade: 'C', point: 2 };
  if (marks >= 33) return { grade: 'D', point: 1 };
  return { grade: 'F', point: 0 };
}

export const gradePointCalculatorSpec: GeneratedToolSpec = {
  slug: 'grade-point-calculator',
  category: 'education',
  titleBn: 'গ্রেড পয়েন্ট ক্যালকুলেটর',
  titleEn: 'Grade Point Calculator',
  descriptionBn: 'নম্বর বসিয়ে বাংলাদেশের বোর্ড গ্রেড টেবিল অনুযায়ী লেটার গ্রেড ও গ্রেড পয়েন্ট বের করুন।',
  descriptionEn: 'Enter your marks to find the letter grade and grade point from the Bangladesh board grade table.',
  crumbBn: 'গ্রেড পয়েন্ট',
  crumbEn: 'Grade Point',
  relatedSlugs: ['ssc-hsc-gpa-calculator', 'grade-analyzer', 'exam-marks-needed-calculator'],
  icon: 'gradCap',
  keywords: [
    'grade point calculator', 'marks to grade point Bangladesh', 'SSC HSC grade table',
    'গ্রেড পয়েন্ট ক্যালকুলেটর', 'নম্বর থেকে গ্রেড',
  ],
  sourceNote: {
    bn: 'উৎস: বাংলাদেশ শিক্ষা বোর্ডের গ্রেড টেবিল — ৮০+ A+ (৫.০০), ৭০–৭৯ A (৪.০০), ৬০–৬৯ A− (৩.৫০), ৫০–৫৯ B (৩.০০), ৪০–৪৯ C (২.০০), ৩৩–৩৯ D (১.০০), ০–৩২ F (০.০০) (ডিসেম্বর ২০২৬)।',
    en: 'Source: Bangladesh education board grade table — 80+ A+ (5.00), 70–79 A (4.00), 60–69 A− (3.50), 50–59 B (3.00), 40–49 C (2.00), 33–39 D (1.00), 0–32 F (0.00) (December 2026).',
  },
  fields: [
    {
      key: 'marks',
      kind: 'number',
      label: { bn: 'নম্বর (০–১০০)', en: 'Marks (0–100)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 72,
    },
  ],
  example: { inputs: { marks: 72 }, headline: 'A (4.00)' },
  compute: (inputs) => {
    const marks = num(inputs.marks);
    if (!Number.isFinite(marks)) {
      return {
        ok: false,
        error: {
          bn: 'নম্বর ঠিকভাবে বসান।',
          en: 'Enter the marks correctly.',
        },
      };
    }
    if (marks < 0 || marks > 100) {
      return {
        ok: false,
        error: {
          bn: 'নম্বর ০ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'Marks must be between 0 and 100.',
        },
      };
    }
    const { grade, point } = gradeFor(marks);
    const pointText = point.toFixed(2);
    return {
      ok: true,
      headline: `${grade} (${pointText})`,
      headlineLabel: { bn: 'লেটার গ্রেড ও গ্রেড পয়েন্ট', en: 'Letter grade and grade point' },
      tiles: [
        { label: { bn: 'লেটার গ্রেড', en: 'Letter grade' }, value: grade },
        { label: { bn: 'গ্রেড পয়েন্ট', en: 'Grade point' }, value: pointText },
        { label: { bn: 'নম্বর', en: 'Marks' }, value: fmt(marks) },
      ],
      note: {
        bn: 'এটি এক বিষয়ের গ্রেড পয়েন্ট। জিপিএ হলো সব বিষয়ের গ্রেড পয়েন্টের গড়।',
        en: 'This is the grade point for one subject. GPA is the average of the grade points across subjects.',
      },
      copyText: `Grade point: ${fmt(marks)} marks → grade ${grade}, point ${pointText}.`,
    };
  },
};
