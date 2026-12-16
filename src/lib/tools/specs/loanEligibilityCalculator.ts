// Eduvelto — Loan Eligibility Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly income, existing monthly EMIs, max EMI share %, annual interest %
// and tenure -> maximum eligible loan via the EMI formula
// P = EMI x ((1+r)^n - 1) / (r(1+r)^n). Estimate only — banks apply their
// own debt-to-income caps and credit checks.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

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
    const income = Number(inputs.monthlyIncome);
    const existing = Number(inputs.existingEmi);
    const share = Number(inputs.maxEmiPct);
    const rate = Number(inputs.annualRate);
    const years = Number(inputs.tenureYears);
    if (
      !Number.isFinite(income) || !Number.isFinite(existing) || !Number.isFinite(share)
      || !Number.isFinite(rate) || !Number.isFinite(years)
      || income < 0 || existing < 0 || share <= 0 || share > 100 || rate < 0 || rate > 40 || years <= 0 || years > 30
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান — কিস্তির অংশ ১–১০০% এর মধ্যে হতে হবে।',
          en: 'Enter all values correctly — the EMI share must be between 1% and 100%.',
        },
      };
    }
    const capacity = (income * share) / 100 - existing;
    if (capacity <= 0) {
      return {
        ok: false,
        error: {
          bn: 'আপনার আয় থেকে চলমান কিস্তি বাদ দিলে নতুন কিস্তির জায়গা নেই — নতুন ঋণের কিস্তি দেওয়ার মতো আয় বাকি নেই।',
          en: 'After your existing EMIs there is no room for a new EMI in your income — no loan fits this EMI share.',
        },
      };
    }
    const months = Math.round(years * 12);
    const r = rate / 100 / 12;
    const principal = r === 0
      ? capacity * months
      : capacity * ((Math.pow(1 + r, months) - 1) / (r * Math.pow(1 + r, months)));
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
