// Eduvelto — Cricket Run Rate Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Current run rate = runs scored ÷ overs bowled; overs = balls ÷ 6.
// Balls are the input — no ambiguous decimal overs. (Repurposed
// 16 Dec 2026: it duplicated the required-run-rate tool; the
// current-rate intent was served by neither.)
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

/** Cricket overs notation: 25 balls is "4.1" (4 overs, 1 ball), not 4.17 (depth19A). */
function oversText(balls: number): string {
  const overs = Math.floor(balls / 6);
  const rest = balls % 6;
  return rest === 0 ? `${overs}` : `${overs}.${rest}`;
}


export const cricketRunRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'cricket-run-rate-calculator',
  category: 'utility',
  titleBn: 'ক্রিকেট রান রেট ক্যালকুলেটর',
  titleEn: 'Cricket Run Rate Calculator',
  descriptionBn: 'করা রান ও হয়ে যাওয়া বল বসিয়ে এখন পর্যন্ত প্রতি ওভারে গড় রান রেট বের করুন।',
  descriptionEn: 'Enter the runs scored and balls bowled to find the current run rate per over so far.',
  crumbBn: 'ক্রিকেট রান রেট',
  crumbEn: 'Cricket Run Rate',
  relatedSlugs: ['cricket-required-run-rate-calculator', 'cricket-strike-rate-calculator', 'cricket-economy-rate-calculator'],
  icon: 'trophy',
  keywords: [
    'cricket run rate calculator', 'current run rate calculator', 'runs per over scored',
    'ক্রিকেট রান রেট ক্যালকুলেটর', 'বর্তমান রান রেট',
  ],
  sourceNote: {
    bn: 'সূত্র: বর্তমান রান রেট = করা রান ÷ হয়ে যাওয়া ওভার; ওভার = বল ÷ ৬ — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: current run rate = runs scored ÷ overs bowled; overs = balls ÷ 6, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'runsScored',
      kind: 'number',
      label: { bn: 'করা রান', en: 'Runs scored' },
      min: 0,
      max: 500,
      step: 1,
      defaultValue: 150,
    },
    {
      key: 'ballsBowled',
      kind: 'number',
      label: { bn: 'হয়ে যাওয়া বল', en: 'Balls bowled' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 120,
    },
  ],
  example: { inputs: { runsScored: 150, ballsBowled: 120 }, headline: '7.50' },
  compute: (inputs) => {
    const runs = num(inputs.runsScored);
    const balls = num(inputs.ballsBowled);
    if (!Number.isFinite(runs) || !Number.isFinite(balls)) {
      return {
        ok: false,
        error: {
          bn: 'করা রান ও হয়ে যাওয়া বল ঠিকভাবে বসান।',
          en: 'Enter the runs scored and balls bowled correctly.',
        },
      };
    }
    if (runs < 0 || runs > 500 || balls < 1 || balls > 600 || !Number.isInteger(runs) || !Number.isInteger(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ০ থেকে ৫০০-এর মধ্যে এবং হয়ে যাওয়া বল ১ থেকে ৬০০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Runs must be between 0 and 500, and balls bowled a whole number between 1 and 600.',
        },
      };
    }
    const overs = balls / 6;
    const rate = runs / overs;
    return {
      ok: true,
      headline: rate.toFixed(2),
      headlineLabel: { bn: 'বর্তমান রান রেট (প্রতি ওভার)', en: 'Current run rate (per over)' },
      tiles: [
        { label: { bn: 'বর্তমান রান রেট', en: 'Current run rate' }, value: `${rate.toFixed(2)} runs per over` },
        { label: { bn: 'করা রান', en: 'Runs scored' }, value: fmt(runs) },
        { label: { bn: 'হয়ে যাওয়া বল', en: 'Balls bowled' }, value: fmt(balls) },
        { label: { bn: 'হয়ে যাওয়া ওভার', en: 'Overs bowled' }, value: oversText(balls) },
      ],
      note: {
        bn: 'এটি এখন পর্যন্ত গড় রান রেট। জিততে প্রতি ওভারে কত দরকার তা জানতে প্রয়োজনীয় রান রেট ক্যালকুলেটর ব্যবহার করুন। ওভার ক্রিকেটের নিয়মে লেখা হয়: 4.1 মানে ৪ ওভার ১ বল, দশমিক নয়।',
        en: 'This is the average scoring rate so far. For the rate needed to win, use the Required Run Rate Calculator. Overs use cricket notation: 4.1 means 4 overs and 1 ball, not a decimal.',
      },
      copyText: `Current run rate: ${fmt(runs)} runs scored off ${fmt(balls)} balls (${oversText(balls)} overs) → ${rate.toFixed(2)} runs per over.`,
    };
  },
};
