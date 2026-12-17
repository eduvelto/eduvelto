// Eduvelto — Bike Loan EMI Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Reducing-balance EMI: EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1),
// r = annual rate ÷ 12 ÷ 100, n = tenure in months. Standard EMI
// formula used by banks for two-wheeler loans (tenure usually 1–5 years,
// smaller principals than car loans).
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

export const bikeLoanEmiCalculatorSpec: GeneratedToolSpec = {
  slug: 'bike-loan-emi-calculator',
  category: 'finance',
  titleBn: 'বাইক ঋণ ইএমআই ক্যালকুলেটর',
  titleEn: 'Bike Loan EMI Calculator',
  descriptionBn: 'মোটরবাইক ঋণের পরিমাণ, সুদের হার ও মেয়াদ থেকে মাসিক ইএমআই ও মোট সুদ হিসাব করুন।',
  descriptionEn: 'Work out the monthly EMI and total interest on a bike loan from the amount, rate and tenure.',
  crumbBn: 'বাইক ঋণ ইএমআই',
  crumbEn: 'Bike Loan EMI',
  relatedSlugs: ['auto-loan-calculator', 'loan-emi-calculator', 'loan-eligibility-calculator'],
  icon: 'bolt',
  keywords: [
    'bike loan emi calculator', 'motorcycle loan monthly payment', 'two wheeler loan emi',
    'বাইক ঋণ ইএমআই ক্যালকুলেটর', 'মোটরবাইক লোন কিস্তি', 'বাইক লোন হিসাব',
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
      max: 1000000,
      step: 5000,
      defaultValue: 180000,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 30,
      step: 0.1,
      defaultValue: 13,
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
  example: { inputs: { loanAmount: 180000, annualRate: 13, tenureYears: 3 }, headline: '৳6,064.91' },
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
    if (loan <= 0 || loan > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'ঋণের পরিমাণ ০ টাকার বেশি ও ১০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The loan amount must be more than ৳0 and up to ৳1,000,000.',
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
    if (years < 1 || years > 5 || !Number.isInteger(years)) {
      return {
        ok: false,
        error: {
          bn: 'বাইক ঋণের মেয়াদ ১ থেকে ৫ বছরের মধ্যে হতে হবে।',
          en: 'A bike loan tenure must be between 1 and 5 years.',
        },
      };
    }
    const months = years * 12;
    const r = rate / 12 / 100;
    const emi = r === 0 ? loan / months : (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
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
        bn: 'ডাউন পেমেন্ট বেশি দিলে ঋণ ও ইএমআই কমে যায়। বাইকের দামের সঙ্গে রেজিস্ট্রেশন ও বীমার খরচও হিসাবে রাখুন — সেগুলো সাধারণত ঋণে ধরা হয় না।',
        en: 'A bigger down payment means a smaller loan and EMI. Remember registration and insurance costs on top of the bike’s price — they are usually not part of the loan.',
      },
      copyText: `Bike loan EMI: ৳${fmt(emi)}/month — ৳${fmt(loan)} at ${fmt(rate)}% for ${fmt(years)} years (total interest ৳${fmt(totalInterest)}, total repayment ৳${fmt(totalPaid)}).`,
    };
  },
};
