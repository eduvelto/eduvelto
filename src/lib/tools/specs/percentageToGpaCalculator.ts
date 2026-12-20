// Eduvelto — Percentage to GPA Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Simple linear conversion: GPA (5.00 scale) = percentage ÷ 20;
// GPA (4.00 scale) = percentage ÷ 25. An approximation — institutions
// use different conversion tables.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** GPA values always show two decimals (5.00, 3.40 — depth-7: a
 *  top score used to read "5" and 85% showed 3.4, not 3.40). */
function fmtGpa(n: number): string {
  return n.toFixed(2);
}

export const percentageToGpaCalculatorSpec: GeneratedToolSpec = {
  slug: 'percentage-to-gpa-calculator',
  category: 'education',
  titleBn: 'শতাংশ থেকে জিপিএ ক্যালকুলেটর',
  titleEn: 'Percentage to GPA Calculator',
  descriptionBn: 'শতাংশ নম্বরকে ৫.০০ স্কেলের জিপিএতে রূপান্তর করুন — সঙ্গে ৪.০০ স্কেলের মানও দেখুন।',
  descriptionEn: 'Convert a percentage score to GPA on the 5.00 scale, with the 4.00-scale value shown too.',
  crumbBn: 'শতাংশ থেকে জিপিএ',
  crumbEn: 'Percentage to GPA',
  relatedSlugs: ['cgpa-to-percentage-converter', 'international-gpa-calculator', 'ssc-hsc-gpa-calculator'],
  icon: 'openBook',
  keywords: [
    'percentage to GPA calculator', 'convert percentage to GPA 5.00 scale', 'percentage to GPA 4.00',
    'শতাংশ থেকে জিপিএ ক্যালকুলেটর', 'পার্সেন্টেজ থেকে জিপিএ',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: সরল রৈখিক রূপান্তর — জিপিএ (৫.০০ স্কেল) = শতাংশ ÷ ২০ (ডিসেম্বর ২০২৬)।',
    en: 'Method: simple linear conversion — GPA (5.00 scale) = percentage ÷ 20 (December 2026).',
  },
  fields: [
    {
      key: 'percentage',
      kind: 'number',
      label: { bn: 'শতাংশ (%)', en: 'Percentage (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 85,
    },
  ],
  example: { inputs: { percentage: 85 }, headline: '4.25' },
  compute: (inputs) => {
    const percentage = num(inputs.percentage);
    if (!Number.isFinite(percentage)) {
      return {
        ok: false,
        error: {
          bn: 'শতাংশ ঠিকভাবে বসান।',
          en: 'Enter the percentage correctly.',
        },
      };
    }
    if (percentage < 0 || percentage > 100) {
      return {
        ok: false,
        error: {
          bn: 'শতাংশ ০ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'Percentage must be between 0 and 100.',
        },
      };
    }
    const gpa5 = percentage / 20;
    const gpa4 = percentage / 25;
    return {
      ok: true,
      headline: fmtGpa(gpa5),
      headlineLabel: { bn: 'জিপিএ (৫.০০ স্কেল)', en: 'GPA (5.00 scale)' },
      tiles: [
        { label: { bn: 'জিপিএ (৫.০০ স্কেল)', en: 'GPA (5.00 scale)' }, value: fmtGpa(gpa5) },
        { label: { bn: 'জিপিএ (৪.০০ স্কেল)', en: 'GPA (4.00 scale)' }, value: fmtGpa(gpa4) },
        { label: { bn: 'শতাংশ', en: 'Percentage' }, value: `${fmt(percentage)}%` },
      ],
      note: {
        bn: 'এটি সরল রৈখিক পদ্ধতির আনুমানিক মান; প্রতিষ্ঠানভেদে রূপান্তরের টেবিল আলাদা হয়।',
        en: 'This is an approximate value from the simple linear method; institutions use different conversion tables.',
      },
      copyText: `Percentage to GPA: ${fmt(percentage)}% → ${fmtGpa(gpa5)} on the 5.00 scale, ${fmtGpa(gpa4)} on the 4.00 scale.`,
    };
  },
};
