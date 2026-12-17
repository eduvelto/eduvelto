// Eduvelto — Fixed Deposit Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Compound interest: A = P × (1 + r/n)^(n·t), where P is the deposit,
// r the annual rate as a decimal, n the compounding frequency per year
// and t the tenure in years. Standard compound-interest formula
// (Investopedia / standard financial mathematics).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as 0 (depth19B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const fixedDepositCalculatorSpec: GeneratedToolSpec = {
  slug: 'fixed-deposit-calculator',
  category: 'finance',
  titleBn: 'ফিক্সড ডিপোজিট ক্যালকুলেটর',
  titleEn: 'Fixed Deposit Calculator',
  descriptionBn: 'জমা টাকা, সুদের হার ও মেয়াদ বসিয়ে ফিক্সড ডিপোজিটের মেয়াদপূর্তির টাকা বের করুন।',
  descriptionEn: 'Enter your deposit, interest rate and tenure to see what your fixed deposit will be worth at maturity.',
  crumbBn: 'ফিক্সড ডিপোজিট',
  crumbEn: 'Fixed Deposit',
  relatedSlugs: ['compound-interest-calculator', 'savings-goal-calculator', 'bank-emi-dps-fdr-calculator'],
  icon: 'vault',
  keywords: [
    'fixed deposit calculator', 'fd maturity calculator', 'fdr interest calculator',
    'ফিক্সড ডিপোজিট ক্যালকুলেটর', 'এফডিআর হিসাব', 'মেয়াদি জমা হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: A = P(1 + r/n)^(n·t) — চক্রবৃদ্ধি সুদ; হার ও মেয়াদ আপনার দেওয়া, ব্যাংকের আসল হারের সঙ্গে মিলিয়ে নিন (ডিসেম্বর ২০২৬)।',
    en: 'Formula: A = P(1 + r/n)^(n·t) — compound interest; the rate and tenure are yours, so check them against your bank’s actual rate (December 2026).',
  },
  fields: [
    {
      key: 'principal',
      kind: 'number',
      label: { bn: 'জমার পরিমাণ (টাকা)', en: 'Deposit amount (BDT)' },
      min: 1000,
      max: 100000000,
      step: 1000,
      defaultValue: 100000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 20,
      step: 0.1,
      defaultValue: 8,
    },
    {
      key: 'tenureYears',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' },
      min: 1,
      max: 10,
      step: 1,
      defaultValue: 3,
    },
    {
      key: 'compounding',
      kind: 'select',
      label: { bn: 'সুদ জমার হার', en: 'Compounding frequency' },
      options: [
        { value: '1', label: { bn: 'বছরে একবার', en: 'Yearly' } },
        { value: '2', label: { bn: 'ছয় মাসে একবার', en: 'Half-yearly' } },
        { value: '4', label: { bn: 'তিন মাসে একবার', en: 'Quarterly' } },
        { value: '12', label: { bn: 'মাসে একবার', en: 'Monthly' } },
      ],
    },
  ],
  example: { inputs: { principal: 100000, annualRate: 8, tenureYears: 3, compounding: '4' }, headline: '৳126,824.18' },
  compute: (inputs) => {
    const principal = num(inputs.principal);
    const rate = num(inputs.annualRate);
    const years = num(inputs.tenureYears);
    const n = num(inputs.compounding);
    if (!Number.isFinite(principal) || !Number.isFinite(rate) || !Number.isFinite(years) || !Number.isFinite(n)) {
      return {
        ok: false,
        error: {
          bn: 'জমা, সুদের হার, মেয়াদ ও সুদ জমার হার ঠিকভাবে বসান।',
          en: 'Enter the deposit, interest rate, tenure and compounding frequency correctly.',
        },
      };
    }
    if (principal < 1000 || principal > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'জমার পরিমাণ ১,০০০ টাকা থেকে সর্বোচ্চ ১০ কোটি টাকার মধ্যে হতে হবে।',
          en: 'The deposit amount must be between ৳1,000 and ৳100,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 20) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০% থেকে ২০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0% and 20%.',
        },
      };
    }
    if (years < 1 || years > 10) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ ১ থেকে ১০ বছরের মধ্যে হতে হবে।',
          en: 'The tenure must be between 1 and 10 years.',
        },
      };
    }
    if (![1, 2, 4, 12].includes(n)) {
      return {
        ok: false,
        error: {
          bn: 'সুদ জমার হার ঠিকভাবে বেছে নিন।',
          en: 'Choose the compounding frequency correctly.',
        },
      };
    }
    const r = rate / 100;
    const maturity = principal * Math.pow(1 + r / n, n * years);
    const interest = maturity - principal;
    return {
      ok: true,
      headline: `৳${fmt(maturity)}`,
      headlineLabel: { bn: 'মেয়াদপূর্তির টাকা', en: 'Maturity value' },
      tiles: [
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(interest)}` },
        { label: { bn: 'জমা', en: 'Deposit' }, value: `৳${fmt(principal)}` },
        { label: { bn: 'বার্ষিক হার', en: 'Annual rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: 'সুদ যত ঘন ঘন জমে, মেয়াদপূর্তির টাকা তত বেশি হয় — কারণ জমা সুদের ওপরও সুদ ধরে। ব্যাংক সুদের ওপর উৎসে কর কাটতে পারে, তাই হাতে পাওয়া টাকা কিছু কম হতে পারে।',
        en: 'The more often interest compounds, the higher the maturity value — because interest itself earns interest. Your bank may deduct source tax on the interest, so what you receive may be a little less.',
      },
      copyText: `Fixed deposit: ৳${fmt(principal)} at ${fmt(rate)}% for ${fmt(years)} years, compounded ${n === 1 ? 'yearly' : n === 2 ? 'half-yearly' : n === 4 ? 'quarterly' : 'monthly'} → maturity ৳${fmt(maturity)} (interest ৳${fmt(interest)}).`,
    };
  },
};
