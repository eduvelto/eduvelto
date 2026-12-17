// Eduvelto — Rule of 72 Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Years for money to double at a compound rate: 72 ÷ rate%. The
// rule is a handy approximation — the exact doubling time is
// ln(2) ÷ ln(1 + r), shown alongside for comparison.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const ruleOf72CalculatorSpec: GeneratedToolSpec = {
  slug: 'rule-of-72-calculator',
  category: 'finance',
  titleBn: '৭২-এর নিয়ম ক্যালকুলেটর',
  titleEn: 'Rule of 72 Calculator',
  descriptionBn: 'চক্রবৃদ্ধি সুদে আপনার টাকা দ্বিগুণ হতে কত বছর লাগবে, ৭২-এর নিয়মে তা হিসাব করুন।',
  descriptionEn: 'Estimate how many years your money takes to double at a given compound interest rate.',
  crumbBn: '৭২-এর নিয়ম',
  crumbEn: 'Rule of 72',
  relatedSlugs: ['compound-interest-calculator', 'simple-interest-calculator', 'savings-goal-calculator'],
  icon: 'calculator',
  keywords: [
    'rule of 72 calculator', 'how long to double money', '72 divided by interest rate',
    '৭২ এর নিয়ম ক্যালকুলেটর', 'টাকা দ্বিগুণ হতে কত বছর', 'doubling time calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: উইকিপিডিয়ার ৭২-এর নিয়ম নিবন্ধ অনুযায়ী — দ্বিগুণ হতে বছর ≈ ৭২ ÷ সুদের হার; সঠিক মান ln(2) ÷ ln(1 + r) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: per the Wikipedia Rule of 72 article — years to double ≈ 72 ÷ interest rate; exact value ln(2) ÷ ln(1 + r) (December 2026).',
  },
  fields: [
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 8,
      hint: { bn: 'বছরে চক্রবৃদ্ধি ধরে হিসাব করা হয়।', en: 'Calculated with yearly compounding.' },
    },
  ],
  example: { inputs: { rate: 8 }, headline: '9' },
  compute: (inputs) => {
    const rate = num(inputs.rate);
    if (!Number.isFinite(rate) || rate < 0.1 || rate > 100) {
      return {
        ok: false,
        error: {
          bn: 'সুদের হার ০.১% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'The interest rate must be between 0.1% and 100%.',
        },
      };
    }
    const rule72 = 72 / rate;
    const exact = Math.log(2) / Math.log(1 + rate / 100);
    return {
      ok: true,
      headline: fmt(rule72),
      headlineLabel: { bn: 'দ্বিগুণ হতে বছর (৭২-এর নিয়মে)', en: 'Years to double (Rule of 72)' },
      tiles: [
        { label: { bn: 'সঠিক মান (বছর)', en: 'Exact value (years)' }, value: fmt(exact) },
        { label: { bn: 'পার্থক্য (বছর)', en: 'Difference (years)' }, value: fmt(Math.abs(rule72 - exact)) },
        { label: { bn: 'সুদের হার', en: 'Interest rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: `৭২-এর নিয়ম একটি আসন্ন মান — ৬% থেকে ১০% হারের মধ্যে সবচেয়ে নির্ভুল। সঠিক দ্বিগুণ সময় ${fmt(exact)} বছর। উল্টোভাবেও চলে: হার ≈ ৭২ ÷ বছর।`,
        en: `The Rule of 72 is an approximation — most accurate for rates between 6% and 10%. The exact doubling time is ${fmt(exact)} years. It also works in reverse: rate ≈ 72 ÷ years.`,
      },
      copyText: `At ${fmt(rate)}% per year, money doubles in about ${fmt(rule72)} years (Rule of 72; exact ${fmt(exact)} years)`,
    };
  },
};
