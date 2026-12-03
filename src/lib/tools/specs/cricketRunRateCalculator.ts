// Eduvelto — Cricket Run Rate Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Required run rate = runs needed ÷ overs remaining; overs = balls ÷ 6.
// Balls are the input — no ambiguous decimal overs.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const cricketRunRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'cricket-run-rate-calculator',
  category: 'utility',
  titleBn: 'ক্রিকেট রান রেট ক্যালকুলেটর',
  titleEn: 'Cricket Run Rate Calculator',
  descriptionBn: 'দরকারি রান ও বাকি বল বসিয়ে জিততে প্রতি ওভারে কত রান দরকার তা বের করুন।',
  descriptionEn: 'Enter the runs needed and balls remaining to find the required run rate per over.',
  crumbBn: 'ক্রিকেট রান রেট',
  crumbEn: 'Cricket Run Rate',
  relatedSlugs: ['average-calculator', 'ratio-calculator', 'percentage-calculator'],
  icon: 'trophy',
  keywords: [
    'cricket run rate calculator', 'required run rate calculator', 'runs per over needed',
    'ক্রিকেট রান রেট ক্যালকুলেটর', 'জিততে কত রান রেট দরকার',
  ],
  sourceNote: {
    bn: 'সূত্র: দরকারি রান রেট = দরকারি রান ÷ বাকি ওভার; ওভার = বল ÷ ৬ — আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: required run rate = runs needed ÷ overs remaining; overs = balls ÷ 6, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'runsNeeded',
      kind: 'number',
      label: { bn: 'দরকারি রান', en: 'Runs needed' },
      min: 0,
      max: 500,
      step: 1,
      defaultValue: 120,
    },
    {
      key: 'ballsRemaining',
      kind: 'number',
      label: { bn: 'বাকি বল', en: 'Balls remaining' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 90,
    },
  ],
  example: { inputs: { runsNeeded: 120, ballsRemaining: 90 }, headline: '8.00' },
  compute: (inputs) => {
    const runs = Number(inputs.runsNeeded);
    const balls = Number(inputs.ballsRemaining);
    if (!Number.isFinite(runs) || !Number.isFinite(balls)) {
      return {
        ok: false,
        error: {
          bn: 'দরকারি রান ও বাকি বল ঠিকভাবে বসান।',
          en: 'Enter the runs needed and balls remaining correctly.',
        },
      };
    }
    if (runs < 0 || runs > 500 || balls < 1 || balls > 600 || !Number.isInteger(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ০ থেকে ৫০০-এর মধ্যে এবং বাকি বল ১ থেকে ৬০০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Runs must be between 0 and 500, and balls remaining a whole number between 1 and 600.',
        },
      };
    }
    const overs = balls / 6;
    const rate = runs / overs;
    return {
      ok: true,
      headline: rate.toFixed(2),
      headlineLabel: { bn: 'দরকারি রান রেট (প্রতি ওভার)', en: 'Required run rate (per over)' },
      tiles: [
        { label: { bn: 'দরকারি রান রেট', en: 'Required run rate' }, value: `${rate.toFixed(2)} runs per over` },
        { label: { bn: 'দরকারি রান', en: 'Runs needed' }, value: fmt(runs) },
        { label: { bn: 'বাকি বল', en: 'Balls remaining' }, value: fmt(balls) },
        { label: { bn: 'বাকি ওভার', en: 'Overs remaining' }, value: fmt(overs) },
      ],
      note: {
        bn: 'প্রতি ওভারে এই হারে রান করলে বাকি বলেই লক্ষ্যে পৌঁছানো যাবে। উইকেট হাতে থাকার বিষয়টি এই হিসাবে ধরা হয় না।',
        en: 'Scoring at this rate per over reaches the target in the balls left. Wickets in hand are not part of this calculation.',
      },
      copyText: `Required run rate: ${fmt(runs)} runs needed off ${fmt(balls)} balls (${fmt(overs)} overs) → ${rate.toFixed(2)} runs per over.`,
    };
  },
};
