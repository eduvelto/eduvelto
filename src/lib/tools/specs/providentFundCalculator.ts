// Eduvelto — Provident Fund Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly basic pay, employee + employer contribution %, annual interest %
// (user-editable assumption, not a declared rate) and years -> fund balance
// with monthly compounding. Labour Act 2006 s.264 sets the employee share
// at 7-8% (employer matches); market practice is commonly 10% + 10%.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
    const basic = Number(inputs.monthlyBasic);
    const empPct = Number(inputs.employeePct);
    const emprPct = Number(inputs.employerPct);
    const rate = Number(inputs.annualRate);
    const years = Number(inputs.years);
    if (
      !Number.isFinite(basic) || !Number.isFinite(empPct) || !Number.isFinite(emprPct)
      || !Number.isFinite(rate) || !Number.isFinite(years)
      || basic < 0 || empPct < 0 || empPct > 100 || emprPct < 0 || emprPct > 100
      || rate < 0 || rate > 30 || years < 1 || years > 40
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান — মেয়াদ ০ বছরের বেশি হতে হবে।',
          en: 'Enter all values correctly — the duration must be more than 0 years.',
        },
      };
    }
    const monthly = (basic * (empPct + emprPct)) / 100;
    const months = Math.round(years * 12);
    const r = rate / 100 / 12;
    const balance = r === 0 ? monthly * months : monthly * ((Math.pow(1 + r, months) - 1) / r);
    if (!Number.isFinite(balance) || !Number.isFinite(monthly)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান — মেয়াদ ০ বছরের বেশি হতে হবে।',
          en: 'Enter all values correctly — the duration must be more than 0 years.',
        },
      };
    }
    const contributed = monthly * months;
    const interest = balance - contributed;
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
      copyText: `Provident fund: ৳${fmt(monthly)}/month for ${years} years at ${fmt(rate)}% = ৳${fmt(balance)}`,
    };
  },
};
