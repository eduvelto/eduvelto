// Eduvelto — CAGR Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Compound annual growth rate: the single steady yearly rate that
// takes a starting value to an ending value over a number of years —
// (end / start)^(1 / years) − 1. A smoothed average, not a forecast.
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

export const cagrCalculatorSpec: GeneratedToolSpec = {
  slug: 'cagr-calculator',
  category: 'finance',
  titleBn: 'সিএজিআর ক্যালকুলেটর',
  titleEn: 'CAGR Calculator',
  descriptionBn: 'শুরুর মান থেকে শেষের মান পর্যন্ত বছরে গড়ে কত শতাংশ হারে বেড়েছে, সেই চক্রবৃদ্ধি হার হিসাব করুন।',
  descriptionEn: 'Work out the average yearly growth rate that takes a starting value to its ending value.',
  crumbBn: 'সিএজিআর',
  crumbEn: 'CAGR',
  relatedSlugs: ['compound-interest-calculator', 'roi-calculator', 'inflation-calculator'],
  icon: 'growth',
  keywords: [
    'cagr calculator', 'compound annual growth rate', 'cagr formula',
    'সিএজিআর ক্যালকুলেটর', 'বার্ষিক বৃদ্ধির হার', 'investment growth rate calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: উইকিপিডিয়ার CAGR নিবন্ধ অনুযায়ী — (শেষের মান ÷ শুরুর মান)^(১ ÷ বছর) − ১ (ডিসেম্বর ২০২৬)।',
    en: 'Formula: per the Wikipedia CAGR article — (end value ÷ start value)^(1 ÷ years) − 1 (December 2026).',
  },
  fields: [
    {
      key: 'start',
      kind: 'number',
      label: { bn: 'শুরুর মান (৳)', en: 'Starting value (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 10000,
    },
    {
      key: 'end',
      kind: 'number',
      label: { bn: 'শেষের মান (৳)', en: 'Ending value (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 18000,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'বছর', en: 'Years' },
      min: 0,
      step: 0.1,
      defaultValue: 6,
    },
  ],
  example: { inputs: { start: 10000, end: 18000, years: 6 }, headline: '10.29%' },
  compute: (inputs) => {
    const start = num(inputs.start);
    const end = num(inputs.end);
    const years = num(inputs.years);
    if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    if (start <= 0 || end <= 0) {
      return {
        ok: false,
        error: {
          bn: 'শুরুর ও শেষের মান দুটোই ০-এর বেশি হতে হবে — নাহলে CAGR-এর সংজ্ঞা প্রযোজ্য নয়।',
          en: 'The starting and ending values must both be greater than 0 — otherwise CAGR is not defined.',
        },
      };
    }
    if (years <= 0) {
      return {
        ok: false,
        error: {
          bn: 'বছরের সংখ্যা ০-এর বেশি হতে হবে।',
          en: 'The number of years must be greater than 0.',
        },
      };
    }
    const cagr = (Math.pow(end / start, 1 / years) - 1) * 100;
    const totalGrowth = ((end - start) / start) * 100;
    if (
      !Number.isFinite(cagr) ||
      !Number.isFinite(totalGrowth) ||
      !Number.isFinite(end / start) ||
      start > 1e15 ||
      end > 1e15 ||
      years > 200
    ) {
      return {
        ok: false,
        error: {
          bn: 'মানগুলো অনেক বড় বা মেয়াদ অনেক ছোট — বাস্তবসম্মত মান বসান।',
          en: 'The values are too large or the period too short — enter realistic values.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(cagr)}%`,
      headlineLabel: { bn: 'চক্রবৃদ্ধি বার্ষিক বৃদ্ধির হার (CAGR)', en: 'Compound annual growth rate (CAGR)' },
      tiles: [
        { label: { bn: 'মোট বৃদ্ধি', en: 'Total growth' }, value: `${fmt(totalGrowth)}%` },
        { label: { bn: 'বৃদ্ধির গুণক', en: 'Growth factor' }, value: `${fmt(end / start)}×` },
        { label: { bn: 'শেষের মান', en: 'Ending value' }, value: `৳${fmt(end)}` },
      ],
      note: {
        bn: `CAGR হলো গড় হার — ধরে নেওয়া হয় প্রত্যেক বছর একই হারে বেড়েছে। আসল বছরে ওঠানামা থাকতে পারে; এটি ভবিষ্যতের পূর্বাভাস নয়।`,
        en: `CAGR is a smoothed average — it assumes the same rate every year. Real years vary, and it is not a forecast of the future.`,
      },
      copyText: `CAGR from ৳${fmt(start)} to ৳${fmt(end)} over ${fmt(years)} years = ${fmt(cagr)}%`,
    };
  },
};
