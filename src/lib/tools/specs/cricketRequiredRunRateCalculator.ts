// Eduvelto — Cricket Required Run Rate Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Required run rate = (runs needed / balls remaining) × 6. One
// over is six balls, so multiplying by six turns the per-ball rate
// into a per-over rate.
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

export const cricketRequiredRunRateCalculatorSpec: GeneratedToolSpec = {
  slug: 'cricket-required-run-rate-calculator',
  category: 'utility',
  titleBn: 'ক্রিকেট প্রয়োজনীয় রান রেট ক্যালকুলেটর',
  titleEn: 'Cricket Required Run Rate Calculator',
  descriptionBn: 'বাকি রান ও বলের সংখ্যা বসিয়ে জিততে প্রয়োজনীয় রান রেট বের করুন।',
  descriptionEn: 'Enter the runs needed and balls left to work out the run rate required to win.',
  crumbBn: 'প্রয়োজনীয় রান রেট',
  crumbEn: 'Required Run Rate',
  relatedSlugs: ['cricket-run-rate-calculator', 'cricket-strike-rate-calculator', 'probability-calculator'],
  icon: 'medal',
  keywords: [
    'cricket required run rate calculator', 'required run rate', 'runs needed balls remaining',
    'ক্রিকেট প্রয়োজনীয় রান রেট', 'জিততে কত রান রেট লাগবে',
  ],
  sourceNote: {
    bn: 'সূত্র: ব্যবহারকারীর দেওয়া বাকি রান ও বল — প্রয়োজনীয় রান রেট = (বাকি রান ÷ বাকি বল) × ৬ (ডিসেম্বর ২০২৬)।',
    en: 'Formula: user-entered runs needed and balls remaining — required run rate = (runs needed ÷ balls remaining) × 6 (December 2026).',
  },
  fields: [
    {
      key: 'runsNeeded',
      kind: 'number',
      label: { bn: 'বাকি রান', en: 'Runs needed' },
      min: 1,
      max: 500,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'ballsRemaining',
      kind: 'number',
      label: { bn: 'বাকি বল', en: 'Balls remaining' },
      min: 1,
      max: 600,
      step: 1,
      defaultValue: 36,
    },
  ],
  example: { inputs: { runsNeeded: 60, ballsRemaining: 36 }, headline: '10.00' },
  compute: (inputs) => {
    const runs = num(inputs.runsNeeded);
    const balls = num(inputs.ballsRemaining);
    if (!Number.isFinite(runs) || !Number.isFinite(balls)) {
      return {
        ok: false,
        error: {
          bn: 'বাকি রান ও বলের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the runs needed and balls remaining correctly.',
        },
      };
    }
    if (runs < 1 || runs > 500 || balls < 1 || balls > 600 || !Number.isInteger(runs) || !Number.isInteger(balls)) {
      return {
        ok: false,
        error: {
          bn: 'বাকি রান ১–৫০০ এবং বাকি বল ১–৬০০-এর মধ্যে হতে হবে।',
          en: 'Runs needed must be between 1 and 500, and balls remaining between 1 and 600.',
        },
      };
    }
    const required = (runs / balls) * 6;
    return {
      ok: true,
      headline: required.toFixed(2),
      headlineLabel: { bn: 'প্রয়োজনীয় রান রেট', en: 'Required run rate' },
      tiles: [
        { label: { bn: 'প্রয়োজনীয় রান রেট', en: 'Required run rate' }, value: required.toFixed(2) },
        { label: { bn: 'বাকি রান', en: 'Runs needed' }, value: fmt(runs) },
        { label: { bn: 'বাকি বল', en: 'Balls remaining' }, value: fmt(balls) },
      ],
      note: {
        bn: 'প্রয়োজনীয় রান রেট মানে প্রতি ওভারে গড়ে কত রান নিতে হবে। যত বল কমবে, রান রেট তত বাড়বে — তাই শেষ দিকে এই সংখ্যাটি দ্রুত বদলায়।',
        en: 'The required run rate is the average runs needed per over. As balls run out, the rate climbs — so this number changes fast near the end.',
      },
      copyText: `Cricket required run rate: ${required.toFixed(2)} (${fmt(runs)} runs needed off ${fmt(balls)} balls).`,
    };
  },
};
