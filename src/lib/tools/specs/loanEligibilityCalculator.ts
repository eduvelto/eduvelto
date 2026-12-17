// Eduvelto — Loan Eligibility Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly income, existing monthly EMIs, max EMI share %, annual interest %
// and tenure -> maximum eligible loan via the EMI formula
// P = EMI x ((1+r)^n - 1) / (r(1+r)^n). Estimate only — banks apply their
// own debt-to-income caps and credit checks.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};

export const loanEligibilityCalculatorSpec: GeneratedToolSpec = {
  slug: 'loan-eligibility-calculator',
  category: 'finance',
  titleBn: 'ঋণ যোগ্যতা ক্যালকুলেটর',
  titleEn: 'Loan Eligibility Calculator',
  descriptionBn: 'আয়, কিস্তি ও সুদের হার থেকে কত টাকা ঋণ পেতে পারেন তা হিসাব করুন।',
  descriptionEn: 'Estimate the maximum loan you can afford from your income, EMIs and interest rate.',
  crumbBn: 'ঋণ যোগ্যতা',
  crumbEn: 'Loan Eligibility',
  relatedSlugs: ['loan-emi-calculator', 'mortgage-calculator', 'loan-emi-comparison-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'loan eligibility calculator bangladesh', 'how much loan can i get', 'loan amount calculator',
    'ঋণ যোগ্যতা ক্যালকুলেটর', 'কত টাকা ঋণ পাব', 'লোন হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু অনুমান — ব্যাংক নিজস্ব ডিটিআই সীমা, ক্রেডিট ইতিহাস ও নীতিমালা অনুযায়ী ঋণ দেয়; আসল যোগ্যতা ব্যাংকই জানাবে।',
    en: 'Estimate only — banks lend under their own debt-to-income caps, credit history and policies; only the bank can confirm your real eligibility.',
  },
  fields: [
    {
      key: 'monthlyIncome',
      kind: 'number',
      label: { bn: 'মাসিক আয় (৳)', en: 'Monthly income (৳)' },
      min: 0,
      step: 1,
      defaultValue: 60000,
    },
    {
      key: 'existingEmi',
      kind: 'number',
      label: { bn: 'চলমান মাসিক কিস্তি (৳)', en: 'Existing monthly EMIs (৳)' },
      min: 0,
      step: 1,
      defaultValue: 5000,
    },
    {
      key: 'maxEmiPct',
      kind: 'number',
      label: { bn: 'কিস্তির সর্বোচ্চ অংশ (%)', en: 'Max EMI share of income (%)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 50,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0,
      max: 40,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'tenureYears',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' },
      min: 1,
      max: 30,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { monthlyIncome: 60000, existingEmi: 5000, maxEmiPct: 50, annualRate: 12, tenureYears: 5 }, headline: '৳1,123,875.96' },
  compute: (inputs) => {
    const income = num(inputs.monthlyIncome);
    const existing = num(inputs.existingEmi);
    const share = num(inputs.maxEmiPct);
    const rate = num(inputs.annualRate);
    const years = num(inputs.tenureYears);
    if (
      !Number.isFinite(income) || !Number.isFinite(existing) || !Number.isFinite(share)
      || !Number.isFinite(rate) || !Number.isFinite(years)
      || income < 0 || existing < 0 || share < 1 || share > 100 || rate < 0 || rate > 40
      || years < 1 || years > 30 || !Number.isInteger(years)
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান — কিস্তির অংশ ১–১০০%, হার ০–৪০% ও মেয়াদ ১–৩০ পুরো বছর হতে হবে।',
          en: 'Enter all values correctly — the EMI share must be 1–100%, the rate 0–40% and the tenure a whole number of years from 1 to 30.',
        },
      };
    }
    const capacity = income * (share / 100) - existing;
    if (capacity <= 0) {
      return {
        ok: false,
        error: {
          bn: 'আপনার আয় থেকে চলমান কিস্তি বাদ দিলে নতুন কিস্তির জায়গা নেই — নতুন ঋণের কিস্তি দেওয়ার মতো আয় বাকি নেই।',
          en: 'After your existing EMIs there is no room for a new EMI in your income — no loan fits this EMI share.',
        },
      };
    }
    const months = years * 12;
    const r = rate / 100 / 12;
    // Stable present-value factor (1 − (1+r)^−n) / r (depth20A).
    const principal = r === 0
      ? capacity * months
      : capacity * (-Math.expm1(-months * Math.log1p(r)) / r);
    if (!Number.isFinite(capacity) || !Number.isFinite(principal)) {
      return { ok: false, error: TOO_LARGE };
    }
    return {
      ok: true,
      headline: `৳${fmt(principal)}`,
      headlineLabel: { bn: 'সর্বোচ্চ ঋণের পরিমাণ', en: 'Maximum eligible loan' },
      tiles: [
        { label: { bn: 'মাসিক কিস্তির সীমা', en: 'Max monthly EMI' }, value: `৳${fmt(capacity)}` },
        { label: { bn: 'মেয়াদ', en: 'Tenure' }, value: `${fmt(years)} বছর` },
        { label: { bn: 'সুদের হার', en: 'Interest rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: `মাসিক আয়ের ${fmt(share)}% থেকে চলমান কিস্তি বাদ দিয়ে কিস্তির সীমা ${fmt(capacity)} টাকা ধরা হয়েছে। ব্যাংকের নিজস্ব সীমা ও ক্রেডিট যাচাইয়ে আসল পরিমাণ ভিন্ন হতে পারে।`,
        en: `The EMI limit of ৳${fmt(capacity)} is ${fmt(share)}% of monthly income minus existing EMIs. The bank\u2019s own limits and credit checks may give a different amount.`,
      },
      copyText: `Loan eligibility: max EMI ৳${fmt(capacity)} for ${years} years at ${fmt(rate)}% = up to ৳${fmt(principal)}`,
    };
  },
};
