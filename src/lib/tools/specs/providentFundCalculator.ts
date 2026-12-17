// Eduvelto — Provident Fund Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly basic pay, employee + employer contribution %, annual interest %
// (user-editable assumption, not a declared rate) and years -> fund balance
// with monthly compounding. Labour Act 2006 s.264 sets the employee share
// at 7-8% (employer matches); market practice is commonly 10% + 10%.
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

export const providentFundCalculatorSpec: GeneratedToolSpec = {
  slug: 'provident-fund-calculator',
  category: 'finance',
  titleBn: 'ভবিষ্যৎ তহবিল ক্যালকুলেটর',
  titleEn: 'Provident Fund Calculator',
  descriptionBn: 'মাসিক জমা, সুদ ও মেয়াদ থেকে ভবিষ্যৎ তহবিলের মোট হিসাব করুন।',
  descriptionEn: 'Work out your provident fund balance from monthly contributions, interest and years.',
  crumbBn: 'ভবিষ্যৎ তহবিল',
  crumbEn: 'Provident Fund',
  relatedSlugs: ['retirement-savings-planner', 'compound-interest-calculator', 'bank-emi-dps-fdr-calculator'],
  icon: 'vault',
  keywords: [
    'provident fund calculator bangladesh', 'pf calculator', 'provident fund maturity calculator',
    'ভবিষ্যৎ তহবিল ক্যালকুলেটর', 'পিএফ হিসাব', 'প্রভিডেন্ট ফান্ড ক্যালকুলেটর',
  ],
  sourceNote: {
    bn: 'শ্রম আইন ২০০৬, ধারা ২৬৪ অনুযায়ী কর্মচারীর অংশ ৭–৮% (নিয়োগকর্তা সমপরিমাণ দেন); বাজারে সাধারণত ১০% + ১০% প্রচলিত। সুদের হার ধারণা মাত্র — ঘোষিত হার নয়, নিজের তহবিলের হার বসান।',
    en: 'Under Labour Act 2006 s.264 the employee share is 7–8% (the employer pays an equal amount); market practice is commonly 10% + 10%. The interest rate is an assumption, not a declared rate — enter your own fund\u2019s rate.',
  },
  fields: [
    {
      key: 'monthlyBasic',
      kind: 'number',
      label: { bn: 'মাসিক মূল বেতন (৳)', en: 'Monthly basic salary (৳)' },
      min: 0,
      step: 1,
      defaultValue: 30000,
    },
    {
      key: 'employeePct',
      kind: 'number',
      label: { bn: 'কর্মচারীর জমা (%)', en: 'Employee contribution (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'employerPct',
      kind: 'number',
      label: { bn: 'নিয়োগকর্তার জমা (%)', en: 'Employer contribution (%)' },
      min: 0,
      max: 100,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'annualRate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%) — ধারণা', en: 'Annual interest rate (%) — assumption' },
      min: 0,
      max: 30,
      step: 0.1,
      defaultValue: 8,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Duration (years)' },
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: 8, years: 10 }, headline: '৳1,097,676.21' },
  compute: (inputs) => {
    const basic = num(inputs.monthlyBasic);
    const empPct = num(inputs.employeePct);
    const emprPct = num(inputs.employerPct);
    const rate = num(inputs.annualRate);
    const years = num(inputs.years);
    if (
      !Number.isFinite(basic) || !Number.isFinite(empPct) || !Number.isFinite(emprPct)
      || !Number.isFinite(rate) || !Number.isFinite(years)
      || basic < 0 || empPct < 0 || empPct > 100 || emprPct < 0 || emprPct > 100
      || rate < 0 || rate > 30 || !Number.isInteger(years) || years < 1 || years > 40
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান — জমার হার ০–১০০%, সুদ ০–৩০% ও মেয়াদ পূর্ণ বছরে ১–৪০ বছর হতে হবে।',
          en: 'Enter all values correctly — contributions 0–100%, interest 0–30% and duration 1–40 whole years.',
        },
      };
    }
    const monthly = (basic * (empPct + emprPct)) / 100;
    const months = years * 12;
    const r = rate / 100 / 12;
    const balance = r === 0 ? monthly * months : monthly * ((Math.pow(1 + r, months) - 1) / r);
    const contributed = monthly * months;
    const interest = balance - contributed;
    if (!Number.isFinite(balance) || !Number.isFinite(monthly)
      || !Number.isFinite(contributed) || !Number.isFinite(interest)) {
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
      headline: `৳${fmt(balance)}`,
      headlineLabel: { bn: 'তহবিলের মোট', en: 'Fund balance' },
      tiles: [
        { label: { bn: 'মাসিক জমা', en: 'Monthly contribution' }, value: `৳${fmt(monthly)}` },
        { label: { bn: 'মোট জমা', en: 'Total contributed' }, value: `৳${fmt(contributed)}` },
        { label: { bn: 'সুদের আয়', en: 'Interest earned' }, value: `৳${fmt(interest)}` },
      ],
      note: {
        bn: `মাসিক জমা ${fmt(monthly)} টাকা, ${fmt(rate)}% বার্ষিক সুদে মাসিক চক্রবৃদ্ধি ধরা হয়েছে। সুদের হার অনুমান মাত্র — আসল হার তহবিলের নিয়ম অনুযায়ী ভিন্ন হবে।`,
        en: `Monthly contribution ৳${fmt(monthly)}, compounded monthly at ${fmt(rate)}% a year. The rate is an assumption — the actual rate follows your fund\u2019s rules.`,
      },
      copyText: `Provident fund: ৳${fmt(monthly)}/month for ${fmt(years)} years at ${fmt(rate)}% = ৳${fmt(balance)}`,
    };
  },
};
