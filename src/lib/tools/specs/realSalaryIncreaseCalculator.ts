// Eduvelto — Real Salary Increase Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// A pay rise only counts after inflation: the Fisher equation gives
// real raise % = (1 + nominal) ÷ (1 + inflation) − 1, and the real
// new salary in today's taka = current salary × (1 + nominal) ÷
// (1 + inflation). When inflation beats the raise, real pay falls.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth21A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21A).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const realSalaryIncreaseCalculatorSpec: GeneratedToolSpec = {
  slug: 'real-salary-increase-calculator',
  category: 'finance',
  titleBn: 'আসল বেতন বৃদ্ধি ক্যালকুলেটর',
  titleEn: 'Real Salary Increase Calculator',
  descriptionBn: 'নামমাত্র বেতন বৃদ্ধি থেকে মূল্যস্ফীতি বাদ দিয়ে আজকের টাকায় আসল বৃদ্ধি কত, হিসাব করুন।',
  descriptionEn: 'Strip inflation out of a pay rise to see the real increase and the new salary in today’s money.',
  crumbBn: 'আসল বৃদ্ধি',
  crumbEn: 'Real Increase',
  relatedSlugs: ['salary-increment-calculator', 'inflation-calculator', 'salary-net-pay-calculator'],
  icon: 'calculator',
  keywords: [
    'real salary increase calculator', 'real pay rise after inflation', 'inflation adjusted salary',
    'আসল বেতন বৃদ্ধি ক্যালকুলেটর', 'মূল্যস্ফীতি বাদে বেতন', 'বেতন বৃদ্ধি হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: আসল বৃদ্ধি = (১+নামমাত্র) ÷ (১+মূল্যস্ফীতি) − ১ (Fisher সমীকরণ) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: real increase = (1+nominal) ÷ (1+inflation) − 1 (the Fisher equation) (December 2026).',
  },
  fields: [
    {
      key: 'salary',
      kind: 'number',
      label: { bn: 'বর্তমান মাসিক বেতন (৳)', en: 'Current monthly salary (৳)' },
      min: 0,
      step: 1,
      defaultValue: 50000,
    },
    {
      key: 'raise',
      kind: 'number',
      label: { bn: 'নামমাত্র বৃদ্ধি (%)', en: 'Nominal raise (%)' },
      min: -100,
      max: 1000,
      step: 0.1,
      defaultValue: 10,
    },
    {
      key: 'inflation',
      kind: 'number',
      label: { bn: 'মূল্যস্ফীতি (%)', en: 'Inflation (%)' },
      min: -90,
      max: 1000,
      step: 0.1,
      defaultValue: 8,
    },
  ],
  example: { inputs: { salary: 50000, raise: 10, inflation: 8 }, headline: '1.85%' },
  compute: (inputs) => {
    const salary = num(inputs.salary);
    const raise = num(inputs.raise);
    const inflation = num(inputs.inflation);
    if (!Number.isFinite(salary) || !Number.isFinite(raise) || !Number.isFinite(inflation)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    if (salary <= 0) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান বেতন ০-এর বেশি হতে হবে।',
          en: 'The current salary must be greater than 0.',
        },
      };
    }
    if (raise < -100 || raise > 1000) {
      return {
        ok: false,
        error: {
          bn: 'নামমাত্র বৃদ্ধি −১০০% থেকে ১০০০%-এর মধ্যে হতে হবে।',
          en: 'The nominal raise must be between −100% and 1000%.',
        },
      };
    }
    if (inflation < -90 || inflation > 1000) {
      return {
        ok: false,
        error: {
          bn: 'মূল্যস্ফীতি −৯০% থেকে ১০০০%-এর মধ্যে হতে হবে।',
          en: 'Inflation must be between −90% and 1000%.',
        },
      };
    }
    const realRaise = ((1 + raise / 100) / (1 + inflation / 100) - 1) * 100;
    const realSalary = (salary * (1 + raise / 100)) / (1 + inflation / 100);
    const nominalSalary = salary * (1 + raise / 100);
    if (!Number.isFinite(realRaise) || !Number.isFinite(realSalary) || !Number.isFinite(nominalSalary)) {
      return {
        ok: false,
        error: {
          bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
          en: 'The result is too large to show exactly — try smaller numbers.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(realRaise)}%`,
      headlineLabel: { bn: 'আসল বৃদ্ধি (মূল্যস্ফীতি বাদে)', en: 'Real raise (after inflation)' },
      tiles: [
        { label: { bn: 'আসল নতুন বেতন', en: 'Real new salary' }, value: `৳${fmt(realSalary)}` },
        { label: { bn: 'নামমাত্র নতুন বেতন', en: 'Nominal new salary' }, value: `৳${fmt(nominalSalary)}` },
        { label: { bn: 'ক্রয়ক্ষমতা বদল', en: 'Buying-power change' }, value: `৳${fmt(realSalary - salary)}/month` },
      ],
      note: {
        bn: 'মূল্যস্ফীতি বৃদ্ধির চেয়ে বেশি হলে আসল বেতন কমে যায় — হাতে টাকা বাড়লেও কেনার ক্ষমতা কমে।',
        en: 'When inflation beats the raise, real pay falls — the payslip grows but buying power shrinks.',
      },
      copyText: `Salary ৳${fmt(salary)} with a ${fmt(raise)}% raise and ${fmt(inflation)}% inflation = real raise ${fmt(realRaise)}%, real new salary ৳${fmt(realSalary)}`,
    };
  },
};
