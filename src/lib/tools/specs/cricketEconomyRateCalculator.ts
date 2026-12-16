// Eduvelto — Cricket Economy Rate Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Economy rate = runs conceded / (balls bowled / 6). One over is
// six balls, so balls bowled divided by six gives the overs bowled.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const cricketEconomyRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'cricket-economy-rate-calculator',
  category: 'utility',
  titleBn: 'ক্রিকেট ইকোনমি রেট ক্যালকুলেটর',
  titleEn: 'Cricket Economy Rate Calculator',
  descriptionBn: 'দেওয়া রান ও বলের সংখ্যা বসিয়ে বোলারের ইকোনমি রেট বের করুন।',
  descriptionEn: "Enter the runs conceded and balls bowled to work out a bowler's economy rate.",
  crumbBn: 'ইকোনমি রেট',
  crumbEn: 'Economy Rate',
  relatedSlugs: ['cricket-run-rate-calculator', 'cricket-strike-rate-calculator', 'pace-speed-calculator'],
  icon: 'trophy',
  keywords: [
    'cricket economy rate calculator', 'bowler economy rate', 'runs per over calculator',
    'ক্রিকেট ইকোনমি রেট', 'বোলার ইকোনমি রেট',
  ],
  sourceNote: {
    bn: 'সূত্র: ব্যবহারকারীর দেওয়া রান ও বল — ইকোনমি রেট = দেওয়া রান ÷ (বল ÷ ৬) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: user-entered runs and balls — economy rate = runs conceded ÷ (balls ÷ 6) (December 2026).',
  },
  fields: [
    {
      key: 'runsConceded',
      kind: 'number',
      label: { bn: 'দেওয়া রান', en: 'Runs conceded' },
      min: 0,
      max: 500,
      step: 1,
      defaultValue: 30,
    },
    {
      key: 'ballsBowled',
      kind: 'number',
      label: { bn: 'বল করা হয়েছে', en: 'Balls bowled' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 24,
    },
  ],
  example: { inputs: { runsConceded: 30, ballsBowled: 24 }, headline: '7.50' },
  compute: (inputs) => {
    const runs = Number(inputs.runsConceded);
    const balls = Number(inputs.ballsBowled);
    if (!Number.isFinite(runs) || !Number.isFinite(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ও বলের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the runs and balls correctly.',
        },
      };
    }
    if (runs < 0 || runs > 500 || balls < 1 || balls > 600 || !Number.isInteger(runs) || !Number.isInteger(balls)) {
      return {
        ok: false,
        error: {
          bn: 'রান ০–৫০০ এবং বল ১–৬০০-এর মধ্যে হতে হবে।',
          en: 'Runs must be between 0 and 500, and balls between 1 and 600.',
        },
      };
    }
    const overs = balls / 6;
    const economy = runs / overs;
    return {
      ok: true,
      headline: economy.toFixed(2),
      headlineLabel: { bn: 'ইকোনমি রেট', en: 'Economy rate' },
      tiles: [
        { label: { bn: 'ইকোনমি রেট', en: 'Economy rate' }, value: economy.toFixed(2) },
        { label: { bn: 'দেওয়া রান', en: 'Runs conceded' }, value: fmt(runs) },
        { label: { bn: 'ওভার', en: 'Overs bowled' }, value: `${fmt(overs)} overs` },
      ],
      note: {
        bn: 'ইকোনমি রেট যত কম, বোলার তত কৃপণ — প্রতি ওভারে গড়ে কত রান দিয়েছেন, সেটাই এই সংখ্যা।',
        en: 'The lower the economy rate, the tighter the bowling — this number is the average runs given away per over.',
      },
      copyText: `Cricket economy rate: ${economy.toFixed(2)} (${fmt(runs)} runs in ${fmt(overs)} overs).`,
    };
  },
};
