// Eduvelto — Credit Card EMI Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Reducing-balance EMI = P·r·(1+r)^n / ((1+r)^n − 1),
// with r = annual rate / 12 / 100 and n = months.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as
  // 0, and values just off 1 keep 6 so a 1.0001x factor is not "1x" (depth18A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : n !== 1 && a > 0.99 && a < 1.01
        ? 6
        : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const creditCardEmiCalculatorSpec: GeneratedToolSpec = {
  slug: 'credit-card-emi-calculator',
  category: 'finance',
  titleBn: 'ক্রেডিট কার্ড ইএমআই ক্যালকুলেটর',
  titleEn: 'Credit Card EMI Calculator',
  descriptionBn: 'ক্রেডিট কার্ডের কেনাকাটা ইএমআইতে নিলে মাসিক কিস্তি, মোট খরচ ও সুদ কত হবে তা বের করুন।',
  descriptionEn: 'Work out the monthly instalment, total payment and interest when you convert a credit card purchase into EMI.',
  crumbBn: 'কার্ড ইএমআই',
  crumbEn: 'Card EMI',
  relatedSlugs: ['credit-card-payoff-calculator', 'credit-card-validator', 'loan-emi-calculator'],
  icon: 'card',
  keywords: [
    'credit card emi calculator', 'card purchase emi monthly instalment', 'credit card instalment calculator',
    'ক্রেডিট কার্ড ইএমআই ক্যালকুলেটর', 'কার্ডের কিস্তি হিসাব', 'ক্রেডিট কার্ড কিস্তি',
  ],
  sourceNote: {
    bn: 'সূত্র: হ্রাসমান জেরে ইএমআই — আপনার দেওয়া অঙ্ক ও হার দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: reducing-balance EMI, calculated from the amount and rate you enter (December 2026).',
  },
  fields: [
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'কেনাকাটার অঙ্ক (৳)', en: 'Purchase amount (৳)' },
      min: 1000,
      max: 1000000,
      step: 1000,
      defaultValue: 50000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 36,
      step: 0.5,
      defaultValue: 24,
    },
    {
      key: 'months',
      kind: 'number',
      label: { bn: 'মেয়াদ (মাস)', en: 'Tenure (months)' },
      min: 3,
      max: 24,
      step: 1,
      defaultValue: 12,
    },
  ],
  example: { inputs: { amount: 50000, annualRate: 24, months: 12 }, headline: '৳4,727.98' },
  compute: (inputs) => {
    const principal = num(inputs.amount);
    const rate = num(inputs.annualRate);
    const months = num(inputs.months);
    if (!Number.isFinite(principal) || !Number.isFinite(rate) || !Number.isFinite(months)) {
      return {
        ok: false,
        error: {
          bn: 'অঙ্ক, সুদের হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the amount, interest rate and tenure correctly.',
        },
      };
    }
    if (principal < 1000 || principal > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'অঙ্ক ১,০০০ থেকে ১০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The amount must be between ৳1,000 and ৳1,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 36) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক সুদের হার ০% থেকে ৩৬%-এর মধ্যে হতে হবে। ০% ইএমআই অফারের জন্য হার ০ বসান।',
          en: 'The annual interest rate must be between 0% and 36%. Enter 0 for a 0% EMI offer.',
        },
      };
    }
    if (months < 3 || months > 24 || !Number.isInteger(months)) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ৩ থেকে ২৪ মাসের মধ্যে হতে হবে।',
          en: 'The tenure must be between 3 and 24 months.',
        },
      };
    }
    const r = rate / 1200;
    // 0% EMI offer: no interest, the amount is split evenly.
    const emi = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const total = emi * months;
    const interest = total - principal;
    return {
      ok: true,
      headline: `৳${fmt(emi)}`,
      headlineLabel: { bn: 'মাসিক কিস্তি (ইএমআই)', en: 'Monthly instalment (EMI)' },
      tiles: [
        { label: { bn: 'মোট পরিশোধ', en: 'Total payment' }, value: `৳${fmt(total)}` },
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(interest)}` },
        { label: { bn: 'কেনাকাটার অঙ্ক', en: 'Purchase amount' }, value: `৳${fmt(principal)}` },
      ],
      note: {
        bn: 'কিস্তি হ্রাসমান জেরে হিসাব করা হয়েছে — প্রতিমাসে আসলের ওপর সুদ কমে আসে। ব্যাংকের প্রসেসিং ফি বা চার্জ থাকলে মোট খরচ আরও বাড়বে।',
        en: 'The instalment uses a reducing balance — interest falls each month as the principal shrinks. Any bank processing fee or charge would add to the total cost.',
      },
      copyText: `Credit card EMI: ৳${fmt(principal)} at ${fmt(rate)}% for ${fmt(months)} months → EMI ৳${fmt(emi)}, total ৳${fmt(total)}, interest ৳${fmt(interest)}.`,
    };
  },
};
