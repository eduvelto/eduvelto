// Eduvelto — Hourly to Salary Converter (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Yearly salary from hourly rate × hours per week × weeks per year.
// Gross figures before tax — tax depends on total income.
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


export const hourlyToSalaryConverterSpec: GeneratedToolSpec = {
  slug: 'hourly-to-salary-converter',
  category: 'finance',
  titleBn: 'ঘণ্টাপ্রতি থেকে বেতন',
  titleEn: 'Hourly to Salary Converter',
  descriptionBn: 'ঘণ্টাপ্রতি হার, সাপ্তাহিক কর্মঘণ্টা ও বছরের সপ্তাহ থেকে বার্ষিক, মাসিক ও সাপ্তাহিক বেতন হিসাব করুন।',
  descriptionEn: 'Work out yearly, monthly and weekly salary from an hourly rate, hours per week and weeks per year.',
  crumbBn: 'ঘণ্টা থেকে বেতন',
  crumbEn: 'Hourly to Salary',
  relatedSlugs: ['salary-to-hourly-converter', 'freelancer-hourly-rate-calculator', 'overtime-pay-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'hourly to salary converter', 'hourly wage to yearly salary', 'hourly rate to annual salary',
    'hourly pay calculator', 'ঘণ্টাপ্রতি থেকে বেতন', 'ঘণ্টার হার থেকে বেতন',
  ],
  sourceNote: {
    bn: 'করের আগের মোট অঙ্ক — কর মোট আয়ের ওপর নির্ভর করে।',
    en: 'Gross figures before tax — tax depends on total income.',
  },
  fields: [
    {
      key: 'hourlyRate',
      kind: 'number',
      label: { bn: 'ঘণ্টাপ্রতি হার (৳)', en: 'Hourly rate (৳)' },
      min: 0,
      step: 1,
      defaultValue: 500,
    },
    {
      key: 'hoursPerWeek',
      kind: 'number',
      label: { bn: 'সপ্তাহে কর্মঘণ্টা', en: 'Hours per week' },
      min: 0,
      max: 168,
      step: 1,
      defaultValue: 40,
    },
    {
      key: 'weeksPerYear',
      kind: 'number',
      label: { bn: 'বছরে সপ্তাহ', en: 'Weeks per year' },
      min: 0,
      max: 52,
      step: 1,
      defaultValue: 52,
    },
  ],
  example: { inputs: { hourlyRate: 500, hoursPerWeek: 40, weeksPerYear: 52 }, headline: '৳1,040,000' },
  compute: (inputs) => {
    const rate = num(inputs.hourlyRate);
    const hours = num(inputs.hoursPerWeek);
    const weeks = num(inputs.weeksPerYear);
    if (![rate, hours, weeks].every(Number.isFinite) || rate < 0 || hours < 0 || hours > 168
      || weeks < 0 || weeks > 52) {
      return {
        ok: false,
        error: {
          bn: 'মানগুলো ঠিকভাবে বসান — সপ্তাহে সর্বোচ্চ ১৬৮ ঘণ্টা, বছরে সর্বোচ্চ ৫২ সপ্তাহ।',
          en: 'Enter the values correctly — at most 168 hours a week and 52 weeks a year.',
        },
      };
    }
    const yearly = rate * hours * weeks;
    if (!Number.isFinite(yearly) || !Number.isFinite(yearly / 12) || !Number.isFinite(rate * hours)) return { ok: false, error: TOO_LARGE };
    const monthly = yearly / 12;
    const weekly = rate * hours;
    return {
      ok: true,
      headline: `৳${fmt(yearly)}`,
      headlineLabel: { bn: 'বার্ষিক বেতন', en: 'Yearly salary' },
      tiles: [
        { label: { bn: 'মাসিক বেতন', en: 'Monthly salary' }, value: `৳${fmt(monthly)}` },
        { label: { bn: 'সাপ্তাহিক বেতন', en: 'Weekly salary' }, value: `৳${fmt(weekly)}` },
      ],
      note: {
        bn: 'এই অঙ্ক করের আগের মোট বেতন — হাতে কত আসবে তা মোট আয়ের ওপর করের ওপর নির্ভর করে।',
        en: 'These are gross figures before tax — take-home pay depends on tax on total income.',
      },
      copyText: `৳${fmt(rate)}/hour x ${fmt(hours)} hours/week x ${fmt(weeks)} weeks/year = ৳${fmt(yearly)} per year`,
    };
  },
};
