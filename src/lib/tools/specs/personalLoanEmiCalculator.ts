// Eduvelto — Personal Loan EMI Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Reducing-balance EMI: EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1),
// r = annual rate ÷ 12 ÷ 100, n = tenure in months. Standard EMI
// formula used by banks for personal loans (tenure usually 1–5 years,
// rates higher than secured loans because no collateral is taken).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20C).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const personalLoanEmiCalculatorSpec: GeneratedToolSpec = {
  slug: 'personal-loan-emi-calculator',
  category: 'finance',
  titleBn: 'ব্যক্তিগত ঋণ ইএমআই ক্যালকুলেটর',
  titleEn: 'Personal Loan EMI Calculator',
  descriptionBn: 'ব্যক্তিগত ঋণের পরিমাণ, সুদের হার ও মেয়াদ থেকে মাসিক ইএমআই ও মোট সুদ বের করুন।',
  descriptionEn: 'Work out the monthly EMI and total interest on a personal loan from the amount, rate and tenure.',
  crumbBn: 'ব্যক্তিগত ঋণ ইএমআই',
  crumbEn: 'Personal Loan EMI',
  relatedSlugs: ['loan-emi-calculator', 'loan-eligibility-calculator', 'loan-emi-comparison-calculator'],
  icon: 'card',
  keywords: [
    'personal loan emi calculator', 'unsecured loan monthly payment', 'personal loan interest',
    'ব্যক্তিগত ঋণ ইএমআই ক্যালকুলেটর', 'পার্সোনাল লোন কিস্তি', 'ব্যক্তিগত ঋণ হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: EMI = P·r·(1+r)^n ÷ ((1+r)^n − 1) — হ্রাসমান জের পদ্ধতি; পরিমাণ, হার ও মেয়াদ আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: EMI = P·r·(1+r)^n ÷ ((1+r)^n − 1) — reducing-balance method; the amount, rate and tenure are yours (December 2026).',
  },
  fields: [
    {
      key: 'loanAmount',
      kind: 'number',
      label: { bn: 'ঋণের পরিমাণ (টাকা)', en: 'Loan amount (BDT)' },
      min: 10000,
      max: 5000000,
      step: 5000,
      defaultValue: 500000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 30,
      step: 0.1,
      defaultValue: 14,
    },
    {
      key: 'tenureYears',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' },
      min: 1,
      max: 5,
      step: 1,
      defaultValue: 3,
    },
  ],
  example: { inputs: { loanAmount: 500000, annualRate: 14, tenureYears: 3 }, headline: '৳17,088.81' },
  compute: (inputs) => {
    const loan = num(inputs.loanAmount);
    const rate = num(inputs.annualRate);
    const years = num(inputs.tenureYears);
    if (!Number.isFinite(loan) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ, সুদের হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the loan amount, interest rate and tenure correctly.',
        },
      };
    }
    if (loan <= 0 || loan > 5000000) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ ০ টাকার বেশি ও সর্বোচ্চ ৫০ লাখ টাকা হতে হবে।',
          en: 'The loan amount must be more than ৳0 and at most ৳5,000,000.',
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
    // Tenure must land on whole months — 1.04 years is 12.48
    // instalments, which is not a real schedule (depth20C).
    if (years < 1 || years > 5 || Math.abs(years * 12 - Math.round(years * 12)) > 1e-9) {
      return {
        ok: false,
        error: {
          bn: 'ব্যক্তিগত ঋণের মেয়াদ ১ থেকে ৫ বছরের মধ্যে এবং পূর্ণ মাসে হতে হবে (যেমন ১.৫ বছর = ১৮ মাস)।',
          en: 'A personal loan tenure must be between 1 and 5 years, in whole months (e.g. 1.5 years = 18 months).',
        },
      };
    }
    const months = Math.round(years * 12);
    const r = rate / 12 / 100;
    // expm1/log1p avoids catastrophic cancellation at tiny rates,
    // where (1+r)^n − 1 loses most of its digits (depth20C).
    const growth = Math.expm1(months * Math.log1p(r));
    const emi = r === 0 ? loan / months : (loan * r * (1 + growth)) / growth;
    const totalPaid = emi * months;
    const totalInterest = totalPaid - loan;
    return {
      ok: true,
      headline: `৳${fmt(emi)}`,
      headlineLabel: { bn: 'মাসিক ইএমআই', en: 'Monthly EMI' },
      tiles: [
        { label: { bn: 'মোট সুদ', en: 'Total interest' }, value: `৳${fmt(totalInterest)}` },
        { label: { bn: 'মোট পরিশোধ', en: 'Total repayment' }, value: `৳${fmt(totalPaid)}` },
        { label: { bn: 'কিস্তির সংখ্যা', en: 'Instalments' }, value: `${fmt(months)}` },
      ],
      note: {
        bn: 'ব্যক্তিগত ঋণে কোনো জামানত লাগে না, তাই এর সুদের হার বাড়ি বা গাড়ির ঋণের চেয়ে বেশি হয়। মেয়াদ কম রাখলে মোট সুদ অনেক কমে যায়।',
        en: 'A personal loan needs no collateral, so its rate is higher than a home or car loan. A shorter tenure cuts the total interest a lot.',
      },
      copyText: `Personal loan EMI: ৳${fmt(emi)}/month — ৳${fmt(loan)} at ${fmt(rate)}% for ${fmt(years)} years (total interest ৳${fmt(totalInterest)}, total repayment ৳${fmt(totalPaid)}).`,
    };
  },
};
