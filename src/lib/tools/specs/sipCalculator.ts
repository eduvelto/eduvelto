// Eduvelto — SIP Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Systematic Investment Plan maturity value (annuity due): monthly
// instalments paid at the start of each month, compounded monthly —
// FV = P × ((1+i)^n − 1) ÷ i × (1+i), i = annual return ÷ 12 ÷ 100,
// n = years × 12. An estimate, not a forecast: real returns vary.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const sipCalculatorSpec: GeneratedToolSpec = {
  slug: 'sip-calculator',
  category: 'finance',
  titleBn: 'এসআইপি ক্যালকুলেটর',
  titleEn: 'SIP Calculator',
  descriptionBn: 'মাসিক কিস্তি, প্রত্যাশিত বার্ষিক রিটার্ন ও মেয়াদের ভিত্তিতে এসআইপির ম্যাচিউরিটি মূল্য হিসাব করুন।',
  descriptionEn: 'Work out the maturity value of a monthly SIP from the monthly amount, expected annual return and years.',
  crumbBn: 'এসআইপি',
  crumbEn: 'SIP',
  relatedSlugs: ['compound-interest-calculator', 'retirement-savings-planner', 'cagr-calculator'],
  icon: 'growth',
  keywords: [
    'sip calculator', 'systematic investment plan', 'sip maturity value',
    'এসআইপি ক্যালকুলেটর', 'মাসিক সঞ্চয় হিসাব', 'sip return calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: মাসিক কিস্তির চক্রবৃদ্ধি সুদের মানক সূত্র (annuity due) — ভবিষ্যৎ মূল্য = কিস্তি × ((১+i)^n − ১) ÷ i × (১+i) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the standard annuity-due formula for monthly instalments — FV = P × ((1+i)^n − 1) ÷ i × (1+i) (December 2026).',
  },
  fields: [
    {
      key: 'monthly',
      kind: 'number',
      label: { bn: 'মাসিক কিস্তি (৳)', en: 'Monthly instalment (৳)' },
      min: 1,
      max: 1000000000,
      step: 1,
      defaultValue: 5000,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'প্রত্যাশিত বার্ষিক রিটার্ন (%)', en: 'Expected annual return (%)' },
      min: 0,
      max: 100,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'মেয়াদ (বছর)', en: 'Duration (years)' },
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { monthly: 5000, rate: 12, years: 10 }, headline: '৳1,161,695.38' },
  compute: (inputs) => {
    const monthly = num(inputs.monthly);
    const rate = num(inputs.rate);
    const years = num(inputs.years);
    if (!Number.isFinite(monthly) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    // Whole taka and whole years: a fractional year would mean a
    // fractional number of monthly instalments (depth22C).
    if (!Number.isInteger(monthly) || monthly <= 0 || monthly > 1000000000) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক কিস্তি পুরো টাকায় ১ থেকে ১,০০,০০,০০,০০০-এর মধ্যে বসান।',
          en: 'Enter the monthly instalment as a whole number, from 1 to 1,000,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 100) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক রিটার্ন ০% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'The annual return must be between 0% and 100%.',
        },
      };
    }
    if (!Number.isInteger(years) || years <= 0 || years > 50) {
      return {
        ok: false,
        error: {
          bn: 'মেয়াদ পুরো বছরে ১ থেকে ৫০ বছরের মধ্যে বসান।',
          en: 'Enter the duration in whole years, from 1 to 50.',
        },
      };
    }
    const i = rate / 12 / 100;
    const n = years * 12;
    const invested = monthly * n;
    // expm1/log1p form: (1+i)^n - 1 catastrophically cancels at a
    // tiny rate — at 0.000000000001% it invented ~৳39,488 of fake
    // returns on ৳5,000/month over 10 years (depth22C).
    const fv = i === 0 ? invested : monthly * (Math.expm1(n * Math.log1p(i)) / i) * (1 + i);
    const returns = fv - invested;
    if (!Number.isFinite(fv) || !Number.isFinite(invested) || !Number.isFinite(returns)) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক জমা, হার ও মেয়াদ ঠিকভাবে বসান।',
          en: 'Enter the monthly amount, rate and duration correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(fv)}`,
      headlineLabel: { bn: 'ম্যাচিউরিটি মূল্য (আনুমানিক)', en: 'Maturity value (estimated)' },
      tiles: [
        { label: { bn: 'মোট বিনিয়োগ', en: 'Total invested' }, value: `৳${fmt(invested)}` },
        { label: { bn: 'আনুমানিক রিটার্ন', en: 'Estimated returns' }, value: `৳${fmt(returns)}` },
        { label: { bn: 'বৃদ্ধির গুণক', en: 'Growth multiple' }, value: `${fmt(fv / invested)}×` },
      ],
      note: {
        bn: 'এটি একটি আনুমানিক হিসাব — আসল রিটার্ন বাজারের ওঠানামায় কমবেশি হতে পারে; এটি ভবিষ্যতের পূর্বাভাস নয়। কর ও ফি এই হিসাবে ধরা হয়নি।',
        en: 'This is an estimate — real returns rise and fall with the market; it is not a forecast of the future. Tax and fees are not included.',
      },
      copyText: `SIP of ৳${fmt(monthly)}/month at ${fmt(rate)}% for ${fmt(years)} years = maturity value ৳${fmt(fv)} (invested ৳${fmt(invested)}, returns ৳${fmt(returns)})`,
    };
  },
};
