// Eduvelto — Child Education Fund Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Future yearly cost = current cost × (1 + education inflation)^years.
// Monthly SIP needed (annuity due) = FV × i ÷ ((1+i)^n − 1) ÷ (1+i),
// i = expected return ÷ 12 ÷ 100, n = years × 12. Both the inflation
// rate and the return are assumptions, not forecasts.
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

export const childEducationFundCalculatorSpec: GeneratedToolSpec = {
  slug: 'child-education-fund-calculator',
  category: 'finance',
  titleBn: 'শিশুর শিক্ষা তহবিল ক্যালকুলেটর',
  titleEn: 'Child Education Fund Calculator',
  descriptionBn: 'আজকের শিক্ষা খরচ, ভর্তি পর্যন্ত সময় ও মূল্যবৃদ্ধি থেকে ভবিষ্যতের খরচ ও মাসিক সঞ্চয় হিসাব করুন।',
  descriptionEn: 'Project the future cost of your child’s education and the monthly saving needed to fund it.',
  crumbBn: 'শিক্ষা তহবিল',
  crumbEn: 'Education Fund',
  relatedSlugs: ['savings-goal-calculator', 'inflation-calculator', 'compound-interest-calculator'],
  icon: 'gradCap',
  keywords: [
    'child education fund calculator', 'education cost planning', 'school fees future cost',
    'শিশুর শিক্ষা তহবিল ক্যালকুলেটর', 'শিক্ষা খরচ হিসাব', 'সন্তানের পড়াশোনার সঞ্চয়',
  ],
  sourceNote: {
    bn: 'সূত্র: ভবিষ্যৎ খরচ = বর্তমান খরচ × (১+মূল্যবৃদ্ধি)^বছর; মাসিক সঞ্চয় annuity-due সূত্রে (ডিসেম্বর ২০২৬)।',
    en: 'Formula: future cost = current cost × (1+inflation)^years; monthly saving by the annuity-due formula (December 2026).',
  },
  fields: [
    {
      key: 'cost',
      kind: 'number',
      label: { bn: 'বর্তমান বার্ষিক শিক্ষা খরচ (৳)', en: 'Current yearly education cost (৳)' },
      min: 0,
      step: 1,
      defaultValue: 100000,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'ভর্তি পর্যন্ত বছর', en: 'Years until admission' },
      min: 0,
      max: 25,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'inflation',
      kind: 'number',
      label: { bn: 'শিক্ষা খরচের মূল্যবৃদ্ধি (%)', en: 'Education inflation (%)' },
      min: 0,
      max: 30,
      step: 0.5,
      defaultValue: 8,
    },
    {
      key: 'ret',
      kind: 'number',
      label: { bn: 'প্রত্যাশিত বার্ষিক রিটার্ন (%)', en: 'Expected annual return (%)' },
      min: 0,
      max: 30,
      step: 0.5,
      defaultValue: 10,
    },
  ],
  example: { inputs: { cost: 100000, years: 10, inflation: 8, ret: 10 }, headline: '৳215,892.5' },
  compute: (inputs) => {
    const cost = num(inputs.cost);
    const years = num(inputs.years);
    const inflation = num(inputs.inflation);
    const ret = num(inputs.ret);
    if (!Number.isFinite(cost) || !Number.isFinite(years) || !Number.isFinite(inflation) || !Number.isFinite(ret)) {
      return {
        ok: false,
        error: {
          bn: 'চারটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all four numbers correctly.',
        },
      };
    }
    if (cost <= 0 || cost > 1e12) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান শিক্ষা খরচ ০-এর বেশি হতে হবে এবং অস্বাভাবিক বড় অঙ্ক দেওয়া যাবে না।',
          en: 'The current education cost must be greater than 0 and not implausibly large.',
        },
      };
    }
    if (years <= 0 || years > 25 || !Number.isInteger(years)) {
      return {
        ok: false,
        error: {
          bn: 'ভর্তি পর্যন্ত সময় পূর্ণ বছরে ০-এর বেশি ও ২৫ বছরের মধ্যে হতে হবে।',
          en: 'The years until admission must be a whole number of years, more than 0 and up to 25.',
        },
      };
    }
    if (inflation < 0 || inflation > 30 || ret < 0 || ret > 30) {
      return {
        ok: false,
        error: {
          bn: 'মূল্যবৃদ্ধি ও রিটার্ন ০% থেকে ৩০%-এর মধ্যে হতে হবে।',
          en: 'Inflation and return must each be between 0% and 30%.',
        },
      };
    }
    const fv = cost * Math.pow(1 + inflation / 100, years);
    const i = ret / 12 / 100;
    const n = years * 12;
    const sip = i === 0 ? fv / n : (fv * i) / ((Math.pow(1 + i, n) - 1) * (1 + i));
    const invested = sip * n;
    return {
      ok: true,
      headline: `৳${fmt(fv)}`,
      headlineLabel: { bn: 'ভবিষ্যতের বার্ষিক খরচ', en: 'Future yearly cost' },
      tiles: [
        { label: { bn: 'মাসিক সঞ্চয় দরকার', en: 'Monthly saving needed' }, value: `৳${fmt(sip)}` },
        { label: { bn: 'মোট জমা হবে', en: 'Total you will save' }, value: `৳${fmt(invested)}` },
        { label: { bn: 'খরচ বাড়বে', en: 'Cost increase' }, value: `${fmt(((fv - cost) / cost) * 100)}%` },
      ],
      note: {
        bn: 'মূল্যবৃদ্ধি ও রিটার্নের হার ধরে নেওয়া মান — আসল খরচ ও রিটার্ন আলাদা হতে পারে; এটি ভবিষ্যতের পূর্বাভাস নয়।',
        en: 'Inflation and return are assumed rates — the real cost and return may differ; this is not a forecast of the future.',
      },
      copyText: `Education in ${fmt(years)} years: yearly cost ৳${fmt(fv)} (from ৳${fmt(cost)} now) — save ৳${fmt(sip)}/month at ${fmt(ret)}% return`,
    };
  },
};
