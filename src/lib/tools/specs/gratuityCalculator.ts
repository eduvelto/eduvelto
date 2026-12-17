// Eduvelto — Gratuity Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Bangladesh Labour Act 2006, s.2(10): gratuity is at least 30 days' wages
// for each completed year of service (or part over six months), and 45 days'
// wages per year where service exceeds ten years, at the last drawn wage.
// End-of-service payment needs at least one year of continuous service.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth19C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};


export const gratuityCalculatorSpec: GeneratedToolSpec = {
  slug: 'gratuity-calculator',
  category: 'finance',
  titleBn: 'গ্র্যাচুইটি ক্যালকুলেটর',
  titleEn: 'Gratuity Calculator',
  descriptionBn: 'চাকরির মেয়াদ ও শেষ মূল বেতন থেকে প্রাপ্য গ্র্যাচুইটি হিসাব করুন।',
  descriptionEn: 'Work out the gratuity due from your last basic pay and years of service.',
  crumbBn: 'গ্র্যাচুইটি',
  crumbEn: 'Gratuity',
  relatedSlugs: ['retirement-savings-planner', 'salary-to-hourly-converter', 'overtime-pay-calculator'],
  icon: 'medal',
  keywords: [
    'gratuity calculator bangladesh', 'gratuity calculation', 'labour act gratuity',
    'গ্র্যাচুইটি ক্যালকুলেটর', 'গ্র্যাচুইটি হিসাব', 'অবসর ভাতা হিসাব',
  ],
  sourceNote: {
    bn: 'বাংলাদেশ শ্রম আইন ২০০৬, ধারা ২(১০): প্রতি পূর্ণ বছরে অন্তত ৩০ দিনের মজুরি, ১০ বছরের বেশি চাকরিতে প্রতি বছরে ৪৫ দিন; চাকরি শেষের অর্থ পেতে অন্তত ১ বছর একটানা চাকরি থাকতে হয়। নির্দেশক হিসাব — আইনি পরামর্শ নয়।',
    en: 'Bangladesh Labour Act 2006, s.2(10): at least 30 days\u2019 wages for each completed year of service, 45 days per year where service exceeds ten years; at least one year of continuous service is needed for the end-of-service payment. Indicative estimate — not legal advice.',
  },
  fields: [
    {
      key: 'monthlyBasic',
      kind: 'number',
      label: { bn: 'মাসিক মূল বেতন / মজুরি (৳)', en: 'Monthly basic / wages (৳)' },
      min: 0,
      step: 1,
      defaultValue: 30000,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'চাকরির বছর (ভগ্নাংশসহ)', en: 'Years of service (fractions allowed)' },
      min: 0,
      max: 60,
      step: 1,
      defaultValue: 12,
    },
  ],
  example: { inputs: { monthlyBasic: 30000, years: 12 }, headline: '৳540,000' },
  compute: (inputs) => {
    const basic = num(inputs.monthlyBasic);
    // Labour Act: a part of a year over six months counts as a full year.
    const rawYears = num(inputs.years);
    const years = Math.floor(rawYears) + (rawYears - Math.floor(rawYears) > 0.5 ? 1 : 0);
    if (!Number.isFinite(basic) || !Number.isFinite(rawYears) || basic < 0 || rawYears < 0 || rawYears > 60) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক মূল বেতন ও চাকরির বছর ঠিকভাবে বসান।',
          en: 'Enter your monthly basic pay and years of service correctly.',
        },
      };
    }
    if (years < 1) {
      return {
        ok: false,
        error: {
          bn: 'গ্র্যাচুইটি পেতে অন্তত ১ বছর একটানা চাকরি থাকতে হয় — আপনার মেয়াদ ১ বছরের কম।',
          en: 'At least one year of continuous service is needed for gratuity — your service is under one year.',
        },
      };
    }
    const daysPerYear = years > 10 ? 45 : 30;
    const perYear = (basic * daysPerYear) / 30;
    const total = perYear * years;
    if (!Number.isFinite(total) || !Number.isFinite(perYear)) return { ok: false, error: TOO_LARGE };
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'প্রাপ্য গ্র্যাচুইটি', en: 'Gratuity amount' },
      tiles: [
        { label: { bn: 'প্রতি বছরে', en: 'Per year' }, value: `৳${fmt(perYear)}` },
        { label: { bn: 'চাকরির বছর', en: 'Years of service' }, value: fmt(years) },
        { label: { bn: 'হার', en: 'Rate' }, value: `${fmt(daysPerYear)} দিন/বছর` },
      ],
      note: {
        bn: years > 10
          ? `চাকরি ১০ বছরের বেশি হওয়ায় প্রতি বছরে ৪৫ দিনের মজুরি ধরা হয়েছে। শেষ মাসের মূল বেতনের ভিত্তিতে হিসাব।`
          : `প্রতি বছরে ৩০ দিনের মজুরি ধরা হয়েছে; চাকরি ১০ বছরের বেশি হলে হার ৪৫ দিন হয়। শেষ মাসের মূল বেতনের ভিত্তিতে হিসাব।`,
        en: years > 10
          ? `Service exceeds ten years, so 45 days\u2019 wages per year are used. Based on the last drawn monthly basic pay.`
          : `30 days\u2019 wages per year are used; the rate rises to 45 days once service exceeds ten years. Based on the last drawn monthly basic pay.`,
      },
      copyText: `Gratuity: ৳${fmt(perYear)} per year x ${years} years = ৳${fmt(total)}`,
    };
  },
};
