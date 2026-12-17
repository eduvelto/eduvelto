// Eduvelto — Savings Rate Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Savings rate = (income − expenses) ÷ income × 100. Example:
// (৳60,000 − ৳45,000) ÷ ৳60,000 × 100 = 25%. A common target is
// saving at least 20% of income — the 50/30/20 rule (50% needs,
// 30% wants, 20% savings), popularised by Warren & Tyagi in
// "All Your Worth" (2005).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const savingsRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'savings-rate-calculator',
  category: 'finance',
  titleBn: 'সঞ্চয় হার ক্যালকুলেটর',
  titleEn: 'Savings Rate Calculator',
  descriptionBn: 'মাসিক আয় ও খরচ থেকে আপনার সঞ্চয়ের হার কত শতাংশ, তা হিসাব করুন।',
  descriptionEn: 'Work out what percentage of your monthly income you actually save, from your income and spending.',
  crumbBn: 'সঞ্চয় হার',
  crumbEn: 'Savings Rate',
  relatedSlugs: ['emergency-fund-calculator', 'sip-calculator', 'compound-interest-calculator'],
  icon: 'pie',
  keywords: [
    'savings rate calculator', 'how much should i save', '50 30 20 rule',
    'সঞ্চয় হার ক্যালকুলেটর', 'কত শতাংশ সঞ্চয় করব', '৫০ ৩০ ২০ নিয়ম',
  ],
  sourceNote: {
    bn: 'সাধারণ লক্ষ্য: আয়ের অন্তত ২০% সঞ্চয় — ৫০/৩০/২০ নিয়ম (Warren ও Tyagi, "All Your Worth", ২০০৫)।',
    en: 'Common target: save at least 20% of income — the 50/30/20 rule (Warren & Tyagi, "All Your Worth", 2005).',
  },
  fields: [
    {
      key: 'monthlyIncome',
      kind: 'number',
      label: { bn: 'মাসিক আয় (টাকা)', en: 'Monthly income (BDT)' },
      min: 1,
      max: 100000000,
      step: 1000,
      defaultValue: 60000,
    },
    {
      key: 'monthlyExpenses',
      kind: 'number',
      label: { bn: 'মাসিক খরচ (টাকা)', en: 'Monthly expenses (BDT)' },
      min: 0,
      max: 100000000,
      step: 1000,
      defaultValue: 45000,
    },
  ],
  example: { inputs: { monthlyIncome: 60000, monthlyExpenses: 45000 }, headline: '25%' },
  compute: (inputs) => {
    const income = num(inputs.monthlyIncome);
    const expenses = num(inputs.monthlyExpenses);
    if (!Number.isFinite(income) || !Number.isFinite(expenses)) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক আয় ও খরচ ঠিকভাবে বসান।',
          en: 'Enter the monthly income and expenses correctly.',
        },
      };
    }
    if (income < 1 || income > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক আয় ১ থেকে ১০,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Monthly income must be between ৳1 and ৳100,000,000.',
        },
      };
    }
    if (expenses < 0 || expenses > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক খরচ ০ থেকে ১০,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'Monthly expenses must be between ৳0 and ৳100,000,000.',
        },
      };
    }
    const saved = income - expenses;
    const rate = (saved / income) * 100;
    // Epsilon: saving exactly 20% can compute as 19.999999999999996
    // (income 3, expenses 2.4) and must not read "20% / Below target"
    // (depth21C). Overspending follows the sign of the saving itself.
    const assessment =
      rate >= 20 - 1e-9 ? 'লক্ষ্য পূরণ / On target' : saved >= 0 ? 'লক্ষ্যের নিচে / Below target' : 'অতিরিক্ত খরচ / Overspending';
    return {
      ok: true,
      headline: `${fmt(rate)}%`,
      headlineLabel: { bn: 'সঞ্চয়ের হার', en: 'Savings rate' },
      tiles: [
        { label: { bn: 'মাসিক সঞ্চয়', en: 'Monthly savings' }, value: `৳${fmt(saved)}` },
        { label: { bn: '২০% লক্ষ্য হলে সঞ্চয়', en: 'Savings at the 20% target' }, value: `৳${fmt(income * 0.2)}` },
        { label: { bn: 'মূল্যায়ন', en: 'Assessment' }, value: assessment },
      ],
      note: {
        bn: 'সাধারণ লক্ষ্য আয়ের অন্তত ২০% সঞ্চয় করা (৫০/৩০/২০ নিয়ম)। হার ঋণাত্মক হলে খরচ আয়ের চেয়ে বেশি — আগে খরচের হিসাব দেখুন।',
        en: 'A common target is saving at least 20% of income (the 50/30/20 rule). A negative rate means spending is more than income — review expenses first.',
      },
      copyText: `Savings rate: ${fmt(rate)}% — saving ৳${fmt(saved)} of ৳${fmt(income)} income a month.`,
    };
  },
};
