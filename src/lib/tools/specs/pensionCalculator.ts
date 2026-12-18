// Eduvelto — Pension Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Government-service formula: gross monthly pension = last basic pay ×
// pension rate (90% for 25 or more years of service). Half of the gross
// pension is surrendered for a one-time gratuity, at a rate per taka
// that depends on service length (265 for under 10 years, 260 for
// 10–15, 245 for 15–20, 230 for 20 or more); the other half is paid
// every month for life. The pension rate is user-entered because the
// exact rate comes from the pension table for the service length.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const pensionCalculatorSpec: GeneratedToolSpec = {
  slug: 'pension-calculator',
  category: 'finance',
  titleBn: 'পেনশন ক্যালকুলেটর',
  titleEn: 'Pension Calculator',
  descriptionBn: 'শেষ মূল বেতন ও চাকরির মেয়াদ বসিয়ে মাসিক পেনশন ও এককালীন টাকা বের করুন।',
  descriptionEn: 'Enter your last basic pay and years of service to work out the monthly pension and lump sum.',
  crumbBn: 'পেনশন',
  crumbEn: 'Pension',
  relatedSlugs: ['gratuity-calculator', 'provident-fund-calculator', 'retirement-corpus-calculator'],
  icon: 'vault',
  keywords: [
    'pension calculator Bangladesh', 'government pension calculator', 'pension gratuity calculator',
    'পেনশন ক্যালকুলেটর', 'সরকারি পেনশন হিসাব',
  ],
  sourceNote: {
    bn: 'উৎস: অর্থ বিভাগ, অর্থ মন্ত্রণালয় — সরকারি পেনশন বিধি: ২৫ বছর বা বেশি চাকরিতে মোট পেনশন শেষ মূল বেতনের ৯০%; অর্ধেক সমর্পণের বিনিময়ে আনুতোষিকের হার প্রতি টাকায় — ৫ থেকে ১০ বছরের কম চাকরিতে ২৬৫, ১০ থেকে ১৫ বছরের কমে ২৬০, ১৫ থেকে ২০ বছরের কমে ২৪৫, ২০ বছর বা বেশিতে ২৩০ টাকা (১ জুলাই ২০২৬ থেকে কার্যকর গেজেটে হার অপরিবর্তিত; ১৮ ডিসেম্বর ২০২৬-এ যাচাই)।',
    en: 'Source: Finance Division, Ministry of Finance — government pension rules: 25 or more years of service gives a gross pension of 90% of last basic pay; half is surrendered for gratuity at, per taka surrendered, ৳265 (5 to under 10 years), ৳260 (10 to under 15), ৳245 (15 to under 20) and ৳230 (20 or more) — rates unchanged in the gazette effective 1 July 2026 (verified 18 Dec 2026).',
  },
  fields: [
    {
      key: 'lastBasicPay',
      kind: 'number',
      label: { bn: 'শেষ মূল বেতন (টাকা)', en: 'Last basic pay (taka)' },
      min: 1000,
      max: 1000000,
      step: 1,
      defaultValue: 50000,
    },
    {
      key: 'serviceYears',
      kind: 'number',
      label: { bn: 'চাকরির মেয়াদ (বছর)', en: 'Years of service' },
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 25,
    },
    {
      key: 'pensionRatePercent',
      kind: 'number',
      label: { bn: 'পেনশনের হার (%)', en: 'Pension rate (%)' },
      hint: { bn: '২৫ বছর বা বেশি চাকরিতে এই হার ৯০% হয়।', en: 'The rate is 90% for 25 or more years of service.' },
      min: 10,
      max: 90,
      step: 1,
      defaultValue: 90,
    },
  ],
  example: { inputs: { lastBasicPay: 50000, serviceYears: 25, pensionRatePercent: 90 }, headline: '৳22,500' },
  compute: (inputs) => {
    const basic = num(inputs.lastBasicPay);
    const years = num(inputs.serviceYears);
    const rate = num(inputs.pensionRatePercent);
    if (!Number.isFinite(basic) || !Number.isFinite(years) || !Number.isFinite(rate)) {
      return {
        ok: false,
        error: {
          bn: 'শেষ মূল বেতন, চাকরির মেয়াদ ও পেনশনের হার ঠিকভাবে বসান।',
          en: 'Enter the last basic pay, years of service and pension rate correctly.',
        },
      };
    }
    if (basic < 1000 || basic > 1000000 || years < 1 || years > 50 || !Number.isInteger(years) || rate < 10 || rate > 90) {
      return {
        ok: false,
        error: {
          bn: 'মূল বেতন ১,০০০ থেকে ১০,০০,০০০ টাকার মধ্যে, চাকরির মেয়াদ ১ থেকে ৫০ বছরের মধ্যে পূর্ণ সংখ্যা ও পেনশনের হার ১০ থেকে ৯০%-এর মধ্যে হতে হবে।',
          en: 'Basic pay must be between 1,000 and 1,000,000 taka, service a whole number between 1 and 50 years, and the pension rate between 10% and 90%.',
        },
      };
    }
    const gross = (basic * rate) / 100;
    const surrendered = gross / 2;
    const net = gross - surrendered;
    const gratuityRate = years < 10 ? 265 : years < 15 ? 260 : years < 20 ? 245 : 230;
    const gratuity = surrendered * gratuityRate;
    return {
      ok: true,
      headline: `৳${fmt(net)}`,
      headlineLabel: { bn: 'মাসিক পেনশন', en: 'Monthly pension' },
      tiles: [
        { label: { bn: 'মোট পেনশন', en: 'Gross pension' }, value: `৳${fmt(gross)}` },
        { label: { bn: 'মাসিক পেনশন', en: 'Monthly pension' }, value: `৳${fmt(net)}` },
        { label: { bn: 'এককালীন আনুতোষিক', en: 'One-time gratuity' }, value: `৳${fmt(gratuity)}` },
      ],
      note: {
        bn: 'এটি সরকারি চাকরির পেনশন হিসাব — মোট পেনশনের অর্ধেক সমর্পণ করে এককালীন আনুতোষিক নেওয়া হয়, বাকি অর্ধেক মাসে মাসে পাওয়া যায়। চিকিৎসা ভাতা এখানে ধরা হয়নি। বেসরকারি খাতের নিয়ম আলাদা; চূড়ান্ত হিসাব সরকারি হিসাবের সঙ্গে মিলিয়ে নিন।',
        en: 'This is the government-service pension calculation — half of the gross pension is surrendered for the one-time gratuity and the other half is paid monthly. Medical allowance is not included. Private-sector rules differ; match the final figure with the official accounts.',
      },
      copyText: `Pension: gross ৳${fmt(gross)} per month, net monthly pension ৳${fmt(net)}, one-time gratuity ৳${fmt(gratuity)} (rate ৳${fmt(gratuityRate)} per taka).`,
    };
  },
};
