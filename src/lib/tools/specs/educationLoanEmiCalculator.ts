// Eduvelto — Education Loan EMI Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// EMI = P' × r × (1+r)^n ÷ ((1+r)^n − 1), r = annual rate ÷ 12 ÷ 100,
// n = repayment tenure in months. P' is the principal when repayment
// starts: during the moratorium, SIMPLE interest accrues on the loan
// and is added to the principal once — P' = P × (1 + r × m),
// m = moratorium months. That is the standard education-loan practice
// of Indian banks (SBI, Bank of Baroda: simple interest during the
// course + moratorium, capitalised at the end).
//
// CORRECTION to the brief: the brief said P' = P × (1+r)^m (compound
// interest during the moratorium). Sources checked by search say
// otherwise — banks charge simple interest in the moratorium and
// capitalise it once. With the example figures the compound form
// would give P' = ৳552,356.53; the simple-interest form used here
// gives P' = ৳550,000 and EMI ৳11,685.87.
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

export const educationLoanEmiCalculatorSpec: GeneratedToolSpec = {
  slug: 'education-loan-emi-calculator',
  category: 'finance',
  titleBn: 'শিক্ষাঋণ ইএমআই ক্যালকুলেটর',
  titleEn: 'Education Loan EMI Calculator',
  descriptionBn: 'মোরাটোরিয়ামে জমা সুদসহ শিক্ষাঋণের আসল ইএমআই কত হবে, তা হিসাব করুন।',
  descriptionEn: 'Work out your education loan EMI after the moratorium, with the interest that built up during it.',
  crumbBn: 'শিক্ষাঋণ ইএমআই',
  crumbEn: 'Education Loan EMI',
  relatedSlugs: ['loan-emi-calculator', 'child-education-fund-calculator', 'tuition-fee-calculator'],
  icon: 'gradCap',
  keywords: [
    'education loan emi calculator', 'student loan moratorium interest', 'education loan emi after moratorium',
    'শিক্ষাঋণ ইএমআই ক্যালকুলেটর', 'শিক্ষাঋণ মোরাটোরিয়াম সুদ', 'স্টুডেন্ট লোন ইএমআই',
  ],
  sourceNote: {
    bn: 'মোরাটোরিয়ামে সরল সুদ জমে ও পরে মূলধনে যোগ হয় — ভারতীয় ব্যাংকগুলোর শিক্ষাঋণ নিয়ম (SBI, Bank of Baroda); নিজের ঋণদাতার শর্ত মিলিয়ে নিন।',
    en: 'Simple interest accrues during the moratorium and is added to the principal — the education-loan practice of Indian banks (SBI, Bank of Baroda); check your own lender’s terms.',
  },
  fields: [
    {
      key: 'loanAmount',
      kind: 'number',
      label: { bn: 'ঋণের পরিমাণ (টাকা)', en: 'Loan amount (BDT)' },
      min: 10000,
      max: 50000000,
      step: 10000,
      defaultValue: 500000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 30,
      step: 0.1,
      defaultValue: 10,
    },
    {
      key: 'moratoriumMonths',
      kind: 'number',
      label: { bn: 'মোরাটোরিয়াম (মাস)', en: 'Moratorium (months)' },
      hint: { bn: 'পড়াশোনা চলাকালীন ও তার পরের বিরতি — এই সময়ে ইএমআই দিতে হয় না, কিন্তু সুদ জমতে থাকে।', en: 'The study period plus the break after it — no EMI is due then, but interest keeps building.' },
      min: 0,
      max: 60,
      step: 1,
      defaultValue: 12,
    },
    {
      key: 'tenureMonths',
      kind: 'number',
      label: { bn: 'পরিশোধের মেয়াদ (মাস)', en: 'Repayment tenure (months)' },
      min: 6,
      max: 360,
      step: 1,
      defaultValue: 60,
    },
  ],
  example: { inputs: { loanAmount: 500000, annualRate: 10, moratoriumMonths: 12, tenureMonths: 60 }, headline: '৳11,685.87' },
  compute: (inputs) => {
    const loan = num(inputs.loanAmount);
    const rate = num(inputs.annualRate);
    const moratorium = num(inputs.moratoriumMonths);
    const tenure = num(inputs.tenureMonths);
    if (!Number.isFinite(loan) || !Number.isFinite(rate) || !Number.isFinite(moratorium) || !Number.isFinite(tenure)) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ, সুদের হার, মোরাটোরিয়াম ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the loan amount, interest rate, moratorium and tenure correctly.',
        },
      };
    }
    if (loan <= 0 || loan > 50000000) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ ০ টাকার বেশি ও ৫,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The loan amount must be more than ৳0 and up to ৳50,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 30) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০% থেকে ৩০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0% and 30%.',
        },
      };
    }
    if (moratorium < 0 || moratorium > 60 || !Number.isInteger(moratorium)) {
      return {
        ok: false,
        error: {
          bn: 'মোরাটোরিয়াম ০ থেকে ৬০ মাসের মধ্যে হতে হবে।',
          en: 'The moratorium must be between 0 and 60 months.',
        },
      };
    }
    if (tenure < 6 || tenure > 360 || !Number.isInteger(tenure)) {
      return {
        ok: false,
        error: {
          bn: 'পরিশোধের মেয়াদ ৬ থেকে ৩৬০ মাসের মধ্যে হতে হবে।',
          en: 'The repayment tenure must be between 6 and 360 months.',
        },
      };
    }
    const r = rate / 12 / 100;
    // Simple interest during the moratorium, capitalised once.
    const principalAtRepayment = loan * (1 + r * moratorium);
    const moratoriumInterest = principalAtRepayment - loan;
    const emi = r === 0
      ? principalAtRepayment / tenure
      : (principalAtRepayment * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1);
    const totalPaid = emi * tenure;
    return {
      ok: true,
      headline: `৳${fmt(emi)}`,
      headlineLabel: { bn: 'মাসিক ইএমআই', en: 'Monthly EMI' },
      tiles: [
        { label: { bn: 'পরিশোধ শুরুর মূলধন', en: 'Principal at repayment' }, value: `৳${fmt(principalAtRepayment)}` },
        { label: { bn: 'মোরাটোরিয়ামের সুদ', en: 'Moratorium interest' }, value: `৳${fmt(moratoriumInterest)}` },
        { label: { bn: 'মোট পরিশোধ', en: 'Total repayment' }, value: `৳${fmt(totalPaid)}` },
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(totalPaid - loan)}` },
      ],
      note: {
        bn: 'মোরাটোরিয়ামে সুদ সরল হারে জমে ও একবারে মূলধনে যোগ হয়। মোরাটোরিয়াম চলাকালীন সুদ দিয়ে দিলে মূলধন বাড়ে না, ইএমআইও কম হয়।',
        en: 'Moratorium interest accrues at a simple rate and is added to the principal once. Paying that interest during the moratorium keeps the principal — and the EMI — lower.',
      },
      copyText: `Education loan EMI: ৳${fmt(emi)}/month — ৳${fmt(loan)} at ${fmt(rate)}% with a ${fmt(moratorium)}-month moratorium (principal at repayment ৳${fmt(principalAtRepayment)}), ${fmt(tenure)} months.`,
    };
  },
};
