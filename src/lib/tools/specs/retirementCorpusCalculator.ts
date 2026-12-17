// Eduvelto — Retirement Corpus Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Corpus = yearly spending ÷ withdrawal rate. At the 4% rule the
// corpus is 25× yearly spending: ৳600,000 a year needs ৳15,000,000.
// The 4% rule comes from Bengen (Journal of Financial Planning,
// 1994) and the Trinity study (AAII Journal, 1998), tested on US
// stock and bond data for a 30-year retirement.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const retirementCorpusCalculatorSpec: GeneratedToolSpec = {
  slug: 'retirement-corpus-calculator',
  category: 'finance',
  titleBn: 'অবসর তহবিল ক্যালকুলেটর',
  titleEn: 'Retirement Corpus Calculator',
  descriptionBn: 'বছরে কত খরচ করবেন, সেই হিসেবে অবসরে কত টাকার তহবিল দরকার তা ৪% নিয়মে বের করুন।',
  descriptionEn: 'Work out how big your retirement corpus needs to be from your yearly spending, using the 4% rule.',
  crumbBn: 'অবসর তহবিল',
  crumbEn: 'Retirement Corpus',
  relatedSlugs: ['retirement-savings-planner', 'compound-interest-calculator', 'emergency-fund-calculator'],
  icon: 'vault',
  keywords: [
    'retirement corpus calculator', 'how much do i need to retire', '4 percent rule',
    'অবসর তহবিল ক্যালকুলেটর', 'অবসরের জন্য কত টাকা দরকার', '৪ শতাংশ নিয়ম',
  ],
  sourceNote: {
    bn: 'নিয়ম: বার্ষিক খরচ ÷ ৪% — Bengen (১৯৯৪) ও Trinity study (১৯৯৮); ৩০ বছরের অবসরের জন্য যুক্তরাষ্ট্রের বাজারের তথ্যে পরীক্ষিত।',
    en: 'Rule: yearly spending ÷ 4% — Bengen (1994) and the Trinity study (1998), tested on US market data for a 30-year retirement.',
  },
  fields: [
    {
      key: 'annualExpenses',
      kind: 'number',
      label: { bn: 'বার্ষিক খরচ (টাকা)', en: 'Yearly spending (BDT)' },
      min: 1000,
      max: 100000000,
      step: 10000,
      defaultValue: 600000,
    },
    {
      key: 'withdrawalRate',
      kind: 'number',
      label: { bn: 'বার্ষিক উত্তোলনের হার (%)', en: 'Yearly withdrawal rate (%)' },
      hint: { bn: '৪% নিয়ম অনুযায়ী ৪% — কম হার মানে বেশি নিরাপদ তহবিল।', en: '4% under the 4% rule — a lower rate means a safer, larger corpus.' },
      min: 3,
      max: 6,
      step: 0.1,
      defaultValue: 4,
    },
  ],
  example: { inputs: { annualExpenses: 600000, withdrawalRate: 4 }, headline: '৳15,000,000' },
  compute: (inputs) => {
    const expenses = num(inputs.annualExpenses);
    const rate = num(inputs.withdrawalRate);
    if (!Number.isFinite(expenses) || !Number.isFinite(rate)) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক খরচ ও উত্তোলনের হার ঠিকভাবে বসান।',
          en: 'Enter the yearly spending and withdrawal rate correctly.',
        },
      };
    }
    if (expenses < 1000 || expenses > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক খরচ ১,০০০ থেকে ১০,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Yearly spending must be between ৳1,000 and ৳100,000,000.',
        },
      };
    }
    if (rate < 3 || rate > 6) {
      return {
        ok: false,
        error: {
          bn: 'উত্তোলনের হার ৩% থেকে ৬%-এর মধ্যে হতে হবে।',
          en: 'The withdrawal rate must be between 3% and 6%.',
        },
      };
    }
    const corpus = expenses / (rate / 100);
    const multiple = 100 / rate;
    return {
      ok: true,
      headline: `৳${fmt(corpus)}`,
      headlineLabel: { bn: 'প্রয়োজনীয় অবসর তহবিল', en: 'Retirement corpus needed' },
      tiles: [
        { label: { bn: 'মাসিক খরচ', en: 'Monthly spending' }, value: `৳${fmt(expenses / 12)}` },
        { label: { bn: 'বার্ষিক খরচের গুণিতক', en: 'Multiple of yearly spending' }, value: `${fmt(multiple)}×` },
        { label: { bn: 'উত্তোলনের হার', en: 'Withdrawal rate' }, value: `${fmt(rate)}%` },
      ],
      // Name the rate actually chosen — at 3% or 6% the note must
      // not still talk about the 4% rule (depth21B).
      note: {
        bn: `${toBanglaDigits(fmt(rate))}% উত্তোলনের হার একটি অভিজ্ঞতালব্ধ ধারণা, নিশ্চয়তা নয় — মূল্যস্ফীতি, কর ও বাজারের ওঠানামা হিসাবে ধরা হয়নি।`,
        en: `A ${fmt(rate)}% withdrawal rate is a rule of thumb, not a guarantee — inflation, tax and market swings are not counted here.`,
      },
      copyText: `Retirement corpus: ৳${fmt(corpus)} for ৳${fmt(expenses)}/year spending at a ${fmt(rate)}% withdrawal rate (${fmt(multiple)}× yearly spending).`,
    };
  },
};
