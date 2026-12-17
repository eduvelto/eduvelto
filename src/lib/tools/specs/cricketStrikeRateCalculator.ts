// Eduvelto — Cricket Strike Rate Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Strike rate = runs scored ÷ balls faced × 100.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth19A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const cricketStrikeRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'cricket-strike-rate-calculator',
  category: 'utility',
  titleBn: 'ক্রিকেট স্ট্রাইক রেট ক্যালকুলেটর',
  titleEn: 'Cricket Strike Rate Calculator',
  descriptionBn: 'রান ও খেলা বল বসিয়ে ব্যাটসম্যানের স্ট্রাইক রেট বের করুন।',
  descriptionEn: 'Enter the runs scored and balls faced to work out a batter’s strike rate.',
  crumbBn: 'ক্রিকেট স্ট্রাইক রেট',
  crumbEn: 'Cricket Strike Rate',
  relatedSlugs: ['percentage-calculator', 'median-mode-calculator', 'average-calculator'],
  icon: 'medal',
  keywords: [
    'cricket strike rate calculator', 'batting strike rate formula', 'runs per 100 balls',
    'ক্রিকেট স্ট্রাইক রেট ক্যালকুলেটর', 'ব্যাটসম্যানের স্ট্রাইক রেট',
  ],
  sourceNote: {
    bn: 'সূত্র: স্ট্রাইক রেট = রান ÷ খেলা বল × ১০০ — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: strike rate = runs scored ÷ balls faced × 100, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'runsScored',
      kind: 'number',
      label: { bn: 'রান', en: 'Runs scored' },
      min: 0,
      max: 500,
      step: 1,
      defaultValue: 65,
    },
    {
      key: 'ballsFaced',
      kind: 'number',
      label: { bn: 'খেলা বল', en: 'Balls faced' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 42,
    },
  ],
  example: { inputs: { runsScored: 65, ballsFaced: 42 }, headline: '154.76' },
  compute: (inputs) => {
    const runs = num(inputs.runsScored);
    const balls = num(inputs.ballsFaced);
    if (!Number.isFinite(runs) || !Number.isFinite(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ও খেলা বল ঠিকভাবে বসান।',
          en: 'Enter the runs scored and balls faced correctly.',
        },
      };
    }
    if (runs < 0 || runs > 500 || balls < 1 || balls > 600 || !Number.isInteger(runs) || !Number.isInteger(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ০ থেকে ৫০০-এর মধ্যে এবং খেলা বল ১ থেকে ৬০০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Runs must be between 0 and 500, and balls faced a whole number between 1 and 600.',
        },
      };
    }
    const strikeRate = (runs / balls) * 100;
    return {
      ok: true,
      headline: fmt(strikeRate),
      headlineLabel: { bn: 'স্ট্রাইক রেট', en: 'Strike rate' },
      tiles: [
        { label: { bn: 'স্ট্রাইক রেট', en: 'Strike rate' }, value: fmt(strikeRate) },
        { label: { bn: 'রান', en: 'Runs' }, value: fmt(runs) },
        { label: { bn: 'খেলা বল', en: 'Balls faced' }, value: fmt(balls) },
      ],
      note: {
        bn: '১০০ মানে প্রতি বলে গড়ে এক রান। সীমিত ওভারের ক্রিকেটে ১০০-এর উপরে আক্রমণাত্মক ব্যাটিং ধরা হয়।',
        en: '100 means one run per ball on average. Above 100 is attacking batting in limited-overs cricket.',
      },
      copyText: `Strike rate: ${fmt(runs)} runs off ${fmt(balls)} balls → ${fmt(strikeRate)}.`,
    };
  },
};
