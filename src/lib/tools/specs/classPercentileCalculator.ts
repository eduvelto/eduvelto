// Eduvelto — Class Percentile Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Percentile from class rank: percentile = (total students − your rank)
// ÷ total students × 100. A percentile of 91.67 means about 91.67% of the
// class scored below you. Note on the brief: its worked example said
// "rank 5 of 60 → 93.33", but the brief's own formula gives 91.67 —
// (60 − 5) ÷ 60 × 100 = 91.67 — so 91.67 is used here.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero percentiles never display as a fake 0, and a rank-1
  // percentile just under 100 never rounds up to a fake 100 (depth19A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : n < 100 && n > 99.99
        ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(100 - n)) + 1))
        : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const classPercentileCalculatorSpec: GeneratedToolSpec = {
  slug: 'class-percentile-calculator',
  category: 'education',
  titleBn: 'ক্লাস পারসেন্টাইল ক্যালকুলেটর',
  titleEn: 'Class Percentile Calculator',
  descriptionBn: 'ক্লাসে আপনার র‍্যাংক ও মোট শিক্ষার্থীর সংখ্যা থেকে আপনার পারসেন্টাইল বের করুন।',
  descriptionEn: 'Work out your percentile in class from your rank and the total number of students.',
  crumbBn: 'ক্লাস পারসেন্টাইল',
  crumbEn: 'Class Percentile',
  relatedSlugs: ['cgpa-to-percentage-converter', 'grade-analyzer', 'exam-marks-needed-calculator'],
  icon: 'trophy',
  keywords: [
    'class percentile calculator', 'rank to percentile', 'percentile from rank',
    'ক্লাস পারসেন্টাইল ক্যালকুলেটর', 'র‍্যাংক থেকে পারসেন্টাইল', 'percentile formula',
  ],
  sourceNote: {
    bn: 'সূত্র: পারসেন্টাইল = (মোট শিক্ষার্থী − আপনার র‍্যাংক) ÷ মোট শিক্ষার্থী × ১০০; সংখ্যাগুলো আপনার নিজের দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: percentile = (total students − your rank) ÷ total students × 100; the figures are your own entries (December 2026).',
  },
  fields: [
    {
      key: 'rank',
      kind: 'number',
      label: { bn: 'আপনার র‍্যাংক', en: 'Your rank' },
      min: 1,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'total',
      kind: 'number',
      label: { bn: 'মোট শিক্ষার্থী', en: 'Total students' },
      min: 1,
      step: 1,
      defaultValue: 60,
    },
  ],
  example: { inputs: { rank: 5, total: 60 }, headline: '91.67' },
  compute: (inputs) => {
    const rank = num(inputs.rank);
    const total = num(inputs.total);
    if (!Number.isFinite(rank) || !Number.isFinite(total)) {
      return {
        ok: false,
        error: {
          bn: 'র‍্যাংক ও মোট শিক্ষার্থীর সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter your rank and the total number of students correctly.',
        },
      };
    }
    if (total <= 0 || total > 1000000000) {
      return {
        ok: false,
        error: {
          bn: 'মোট শিক্ষার্থীর সংখ্যা ১ থেকে ১,০০,০০,০০,০০০-এর মধ্যে হতে হবে।',
          en: 'The total number of students must be between 1 and 1,000,000,000.',
        },
      };
    }
    if (!Number.isInteger(rank) || !Number.isInteger(total) || rank < 1 || rank > total) {
      return {
        ok: false,
        error: {
          bn: 'র‍্যাংক ১ থেকে মোট শিক্ষার্থীর সংখ্যার মধ্যে পূর্ণসংখ্যা হতে হবে।',
          en: 'Your rank must be a whole number between 1 and the total number of students.',
        },
      };
    }
    const percentile = ((total - rank) / total) * 100;
    const below = total - rank;
    const ahead = rank - 1;
    return {
      ok: true,
      headline: fmt(percentile),
      headlineLabel: { bn: 'পারসেন্টাইল', en: 'Percentile' },
      tiles: [
        { label: { bn: 'আপনার নিচে', en: 'Students below you' }, value: fmt(below) },
        { label: { bn: 'আপনার উপরে', en: 'Students ahead of you' }, value: fmt(ahead) },
        { label: { bn: 'আপনার র‍্যাংক', en: 'Your rank' }, value: fmt(rank) },
      ],
      note: {
        bn: `পারসেন্টাইল ${fmt(percentile)}-এর অর্থ: ক্লাসের প্রায় ${fmt(percentile)}% শিক্ষার্থী আপনার নিচে আছে। এটি শতকরা নম্বর নয় — র‍্যাংকের অবস্থান বোঝায়।`,
        en: `A percentile of ${fmt(percentile)} means about ${fmt(percentile)}% of the class is below you. It is not a percentage score — it shows your position by rank.`,
      },
      copyText: `Rank ${fmt(rank)} of ${fmt(total)} students = ${fmt(percentile)} percentile`,
    };
  },
};
