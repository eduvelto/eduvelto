// Eduvelto — Marks Percentage Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Percentage = obtained marks / total marks × 100.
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

export const marksPercentageCalculatorSpec: GeneratedToolSpec = {
  slug: 'marks-percentage-calculator',
  category: 'education',
  titleBn: 'নম্বরের শতাংশ ক্যালকুলেটর',
  titleEn: 'Marks Percentage Calculator',
  descriptionBn: 'প্রাপ্ত নম্বর ও মোট নম্বর বসিয়ে শতাংশ বের করুন — পরীক্ষার ফল দ্রুত হিসাবের সহজ উপায়।',
  descriptionEn: 'Enter the marks you obtained and the total marks to work out your percentage in seconds.',
  crumbBn: 'নম্বরের শতাংশ',
  crumbEn: 'Marks Percentage',
  relatedSlugs: ['percentage-calculator', 'exam-marks-needed-calculator', 'final-grade-calculator'],
  icon: 'countDoc',
  keywords: [
    'marks percentage calculator', 'percentage of marks obtained', 'exam percentage calculator',
    'নম্বরের শতাংশ ক্যালকুলেটর', 'পরীক্ষার শতাংশ বের করা',
  ],
  sourceNote: {
    bn: 'সূত্র: শতাংশ = প্রাপ্ত নম্বর ÷ মোট নম্বর × ১০০ — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: percentage = obtained marks ÷ total marks × 100, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'obtainedMarks',
      kind: 'number',
      label: { bn: 'প্রাপ্ত নম্বর', en: 'Marks obtained' },
      min: 0,
      max: 10000,
      step: 0.5,
      defaultValue: 425,
    },
    {
      key: 'totalMarks',
      kind: 'number',
      label: { bn: 'মোট নম্বর', en: 'Total marks' },
      min: 1,
      max: 10000,
      step: 0.5,
      defaultValue: 500,
    },
  ],
  example: { inputs: { obtainedMarks: 425, totalMarks: 500 }, headline: '85%' },
  compute: (inputs) => {
    const obtained = num(inputs.obtainedMarks);
    const total = num(inputs.totalMarks);
    if (!Number.isFinite(obtained) || !Number.isFinite(total)) {
      return {
        ok: false,
        error: {
          bn: 'প্রাপ্ত নম্বর ও মোট নম্বর ঠিকভাবে বসান।',
          en: 'Enter the marks obtained and the total marks correctly.',
        },
      };
    }
    if (total <= 0 || total > 10000) {
      return {
        ok: false,
        error: {
          bn: 'মোট নম্বর ০-এর বেশি ও সর্বোচ্চ ১০,০০০ হতে হবে।',
          en: 'Total marks must be more than 0 and at most 10,000.',
        },
      };
    }
    if (obtained < 0 || obtained > total) {
      return {
        ok: false,
        error: {
          bn: 'প্রাপ্ত নম্বর ০ থেকে মোট নম্বরের মধ্যে হতে হবে।',
          en: 'Marks obtained must be between 0 and the total marks.',
        },
      };
    }
    const percentage = (obtained / total) * 100;
    return {
      ok: true,
      headline: `${fmt(percentage)}%`,
      headlineLabel: { bn: 'শতাংশ', en: 'Percentage' },
      tiles: [
        { label: { bn: 'প্রাপ্ত নম্বর', en: 'Marks obtained' }, value: fmt(obtained) },
        { label: { bn: 'মোট নম্বর', en: 'Total marks' }, value: fmt(total) },
        { label: { bn: 'হারানো নম্বর', en: 'Marks lost' }, value: fmt(total - obtained) },
      ],
      note: {
        bn: 'শতাংশ = প্রাপ্ত নম্বর ÷ মোট নম্বর × ১০০। একই হিসাব যেকোনো বিষয় বা পরীক্ষার জন্য প্রযোজ্য।',
        en: 'Percentage = obtained marks ÷ total marks × 100. The same calculation works for any subject or exam.',
      },
      copyText: `Marks percentage: ${fmt(obtained)} out of ${fmt(total)} = ${fmt(percentage)}%.`,
    };
  },
};
