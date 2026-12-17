// Eduvelto — APR Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Effective annual rate from a nominal annual rate and compounding
// frequency: EAR = (1 + r/n)^n − 1. The rate itself is user-entered;
// only the formula is fixed.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero rates keep 6 decimals so they never headline as 0% (depth17A).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const aprCalculatorSpec: GeneratedToolSpec = {
  slug: 'apr-calculator',
  category: 'finance',
  titleBn: 'এপিআর ক্যালকুলেটর',
  titleEn: 'APR Calculator',
  descriptionBn: 'নামমাত্র বার্ষিক সুদের হার ও চক্রবৃদ্ধির ধরন থেকে কার্যকর বার্ষিক হার (এপিআর) হিসাব করুন।',
  descriptionEn: 'Work out the effective annual rate (APR) from a nominal annual rate and how often it compounds.',
  crumbBn: 'এপিআর',
  crumbEn: 'APR',
  relatedSlugs: ['compound-interest-calculator', 'loan-emi-calculator', 'mortgage-calculator'],
  icon: 'receipt',
  keywords: [
    'apr calculator', 'effective annual rate calculator', 'nominal to effective rate',
    'ear calculator', 'এপিআর ক্যালকুলেটর', 'কার্যকর সুদের হার',
  ],
  sourceNote: {
    bn: 'শুধু সূত্রের হিসাব — সুদের হার আপনার দেওয়া, কোনো ব্যাংকের হার ব্যবহার করা হয় না।',
    en: 'Formula only — the rate is user-entered; no bank rate is used.',
  },
  fields: [
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'নামমাত্র বার্ষিক হার (%)', en: 'Nominal annual rate (%)' },
      min: 0,
      max: 100,
      step: 0.01,
      defaultValue: 12,
    },
    {
      key: 'frequency',
      kind: 'select',
      label: { bn: 'চক্রবৃদ্ধি কতবার', en: 'Compounding frequency' },
      options: [
        { value: '12', label: { bn: 'মাসিক (১২ বার)', en: 'Monthly (12 times)' } },
        { value: '4', label: { bn: 'ত্রৈমাসিক (৪ বার)', en: 'Quarterly (4 times)' } },
        { value: '2', label: { bn: 'অর্ধবার্ষিক (২ বার)', en: 'Half-yearly (2 times)' } },
        { value: '1', label: { bn: 'বার্ষিক (১ বার)', en: 'Yearly (once)' } },
        { value: '365', label: { bn: 'দৈনিক (৩৬৫ বার)', en: 'Daily (365 times)' } },
      ],
    },
  ],
  example: { inputs: { rate: 12, frequency: '12' }, headline: '12.68%' },
  compute: (inputs) => {
    const rate = num(inputs.rate);
    const n = num(inputs.frequency);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100 || ![1, 2, 4, 12, 365].includes(n)) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০–১০০ এর মধ্যে বসান আর চক্রবৃদ্ধির ধরন বাছুন।',
          en: 'Enter a rate between 0 and 100 and pick a compounding frequency.',
        },
      };
    }
    const r = rate / 100;
    const ear = (Math.pow(1 + r / n, n) - 1) * 100;
    const monthlyEq = (Math.pow(1 + r / n, n / 12) - 1) * 100;
    return {
      ok: true,
      headline: `${fmt(ear)}%`,
      headlineLabel: { bn: 'কার্যকর বার্ষিক হার (এপিআর)', en: 'Effective annual rate (APR)' },
      tiles: [
        { label: { bn: 'নামমাত্র হার', en: 'Nominal rate' }, value: `${fmt(rate)}%` },
        { label: { bn: 'বছরে চক্রবৃদ্ধি', en: 'Periods per year' }, value: fmt(n) },
        { label: { bn: 'মাসিক সমতুল্য হার', en: 'Monthly-equivalent rate' }, value: `${fmt(monthlyEq)}%` },
      ],
      note: {
        bn: `সূত্র: (১ + r ÷ ${fmt(n)})^${fmt(n)} − ১, যেখানে r হলো ${fmt(rate)}% দশমিকে। হার শূন্যের বেশি হলে চক্রবৃদ্ধি যত ঘন ঘন, কার্যকর হার তত বেশি; হার শূন্য হলে কার্যকর হারও শূন্য।`,
        en: `Formula: (1 + r ÷ ${fmt(n)})^${fmt(n)} − 1, where r is ${fmt(rate)}% as a decimal. For a rate above zero, the more often interest compounds, the higher the effective rate; at a zero rate the effective rate is also zero.`,
      },
      copyText: `Nominal ${fmt(rate)}% compounded ${fmt(n)} times a year ≈ ${fmt(ear)}% effective annual rate (APR)`,
    };
  },
};
