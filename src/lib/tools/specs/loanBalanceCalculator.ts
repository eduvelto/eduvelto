// Eduvelto — Loan Balance Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Remaining principal on a fixed-rate instalment loan after k of n
// monthly EMI payments: B = P·[(1+r)^n − (1+r)^k] / [(1+r)^n − 1],
// with r the monthly rate. A 0% rate pays the principal down evenly:
// B = P·(1 − k/n). Assumes on-time payments and no prepayment.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const loanBalanceCalculatorSpec: GeneratedToolSpec = {
  slug: 'loan-balance-calculator',
  category: 'finance',
  titleBn: 'ঋণের বাকি টাকা ক্যালকুলেটর',
  titleEn: 'Loan Balance Calculator',
  descriptionBn: 'কিস্তি ঋণের কয়েকটি কিস্তি দেওয়ার পর এখনো কত টাকা বাকি আছে, তা হিসাব করুন।',
  descriptionEn: 'Work out how much principal is still left on an instalment loan after a number of payments.',
  crumbBn: 'বাকি ঋণ',
  crumbEn: 'Loan Balance',
  relatedSlugs: ['loan-emi-calculator', 'mortgage-calculator', 'loan-emi-comparison-calculator'],
  icon: 'vault',
  keywords: [
    'loan balance calculator', 'remaining loan balance', 'loan balance after payments',
    'ঋণের বাকি টাকা', 'লোন ব্যালেন্স ক্যালকুলেটর', 'outstanding loan balance',
  ],
  sourceNote: {
    bn: 'সূত্র: কিস্তি ঋণের অবশিষ্ট ব্যালান্সের মানক সূত্র — B = P·[(1+r)^n − (1+r)^k] ÷ [(1+r)^n − 1] (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the standard amortising-loan balance formula — B = P·[(1+r)^n − (1+r)^k] ÷ [(1+r)^n − 1] (December 2026).',
  },
  fields: [
    {
      key: 'principal',
      kind: 'number',
      label: { bn: 'ঋণের আসল টাকা (৳)', en: 'Loan principal (৳)' },
      min: 0,
      step: 1000,
      defaultValue: 1000000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 100,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'totalMonths',
      kind: 'number',
      label: { bn: 'মোট কিস্তি (মাস)', en: 'Total instalments (months)' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'paidMonths',
      kind: 'number',
      label: { bn: 'দেওয়া হয়েছে (মাস)', en: 'Payments made (months)' },
      min: 0,
      max: 600,
      step: 1,
      defaultValue: 24,
    },
  ],
  example: { inputs: { principal: 1000000, annualRate: 12, totalMonths: 60, paidMonths: 24 }, headline: '৳669,724.82' },
  compute: (inputs) => {
    const principal = Number(inputs.principal);
    const annualRate = Number(inputs.annualRate);
    const n = Number(inputs.totalMonths);
    const k = Number(inputs.paidMonths);
    if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || !Number.isFinite(n) || !Number.isFinite(k)) {
      return {
        ok: false,
        error: {
          bn: 'সব সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    if (principal <= 0) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের আসল টাকা ০-এর বেশি হতে হবে।',
          en: 'The loan principal must be greater than 0.',
        },
      };
    }
    if (n <= 0 || n > 600 || k < 0 || k > n || !Number.isInteger(n) || !Number.isInteger(k)) {
      return {
        ok: false,
        error: {
          bn: 'দেওয়া কিস্তির সংখ্যা ০ থেকে মোট কিস্তির মধ্যে হতে হবে।',
          en: 'Payments made must be between 0 and the total number of instalments.',
        },
      };
    }
    if (annualRate < 0 || annualRate > 100) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ঋণাত্মক হতে পারবে না।',
          en: 'The interest rate cannot be negative.',
        },
      };
    }
    const r = annualRate / 100 / 12;
    let emi: number;
    let balance: number;
    if (r === 0) {
      emi = principal / n;
      balance = principal * (1 - k / n);
    } else {
      emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      balance = (principal * (Math.pow(1 + r, n) - Math.pow(1 + r, k))) / (Math.pow(1 + r, n) - 1);
    }
    return {
      ok: true,
      headline: `৳${fmt(balance)}`,
      headlineLabel: { bn: 'অবশিষ্ট ঋণের ব্যালান্স', en: 'Remaining loan balance' },
      tiles: [
        { label: { bn: 'মাসিক কিস্তি (EMI)', en: 'Monthly payment (EMI)' }, value: `৳${fmt(emi)}` },
        { label: { bn: 'শোধ হয়েছে (আসল)', en: 'Principal repaid' }, value: `৳${fmt(Math.max(0, principal - balance))}` },
        { label: { bn: 'বাকি কিস্তি', en: 'Payments left' }, value: fmt(n - k) },
      ],
      note: {
        bn: `নির্দিষ্ট হারে, সময়মতো কিস্তি দেওয়া ধরে হিসাব — বাড়তি শোধ, বিলম্ব ফি বা সুদের হারের পরিবর্তন আসল ব্যালান্স বদলে দেবে।`,
        en: `Calculated for a fixed rate with on-time payments — extra payments, late fees or a rate change will move the real balance.`,
      },
      copyText: `Loan balance after ${fmt(k)} of ${fmt(n)} payments: ৳${fmt(balance)} (EMI ৳${fmt(emi)})`,
    };
  },
};
