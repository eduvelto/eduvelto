// Eduvelto — Salary Growth Projector (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Future monthly salary = current salary × (1 + increment)^years
// (compound growth). ৳50,000 at 8% a year for 5 years:
// 50,000 × 1.08^5 = ৳73,466.40 — shown as ৳73,466.4 because JS
// toLocaleString trims the trailing zero (same trap as the
// child-education headline in batch 03).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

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

export const salaryGrowthProjectorSpec: GeneratedToolSpec = {
  slug: 'salary-growth-projector',
  category: 'finance',
  titleBn: 'ভবিষ্যৎ বেতন ক্যালকুলেটর',
  titleEn: 'Salary Growth Projector',
  descriptionBn: 'বার্ষিক বেতন বৃদ্ধির হারে কয়েক বছর পর আপনার মাসিক বেতন কত দাঁড়াবে, তা দেখুন।',
  descriptionEn: 'See what your monthly salary will grow to in a few years at your annual increment rate.',
  crumbBn: 'ভবিষ্যৎ বেতন',
  crumbEn: 'Future Salary',
  relatedSlugs: ['salary-increment-calculator', 'real-salary-increase-calculator', 'inflation-calculator'],
  icon: 'growth',
  keywords: [
    'salary growth projector', 'future salary calculator', 'salary after increment',
    'ভবিষ্যৎ বেতন ক্যালকুলেটর', 'বেতন বৃদ্ধি হিসাব', 'কয়েক বছর পর বেতন কত',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া সংখ্যা দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি।',
    en: 'Calculated only from the figures you enter — no outside data is used.',
  },
  fields: [
    {
      key: 'currentSalary',
      kind: 'number',
      label: { bn: 'বর্তমান মাসিক বেতন (টাকা)', en: 'Current monthly salary (BDT)' },
      min: 1000,
      max: 10000000,
      step: 1000,
      defaultValue: 50000,
    },
    {
      key: 'incrementPct',
      kind: 'number',
      label: { bn: 'বার্ষিক বৃদ্ধির হার (%)', en: 'Annual increment rate (%)' },
      min: 0,
      max: 50,
      step: 0.5,
      defaultValue: 8,
    },
    {
      key: 'years',
      kind: 'number',
      label: { bn: 'কত বছর পর', en: 'Years from now' },
      min: 1,
      max: 40,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { currentSalary: 50000, incrementPct: 8, years: 5 }, headline: '৳73,466.4' },
  compute: (inputs) => {
    const salary = num(inputs.currentSalary);
    const rate = num(inputs.incrementPct);
    const years = num(inputs.years);
    if (!Number.isFinite(salary) || !Number.isFinite(rate) || !Number.isFinite(years)) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান বেতন, বৃদ্ধির হার ও বছরের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the current salary, increment rate and number of years correctly.',
        },
      };
    }
    if (salary < 1000 || salary > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান বেতন ১,০০০ থেকে ১,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The current salary must be between ৳1,000 and ৳10,000,000.',
        },
      };
    }
    if (rate < 0 || rate > 50) {
      return {
        ok: false,
        error: {
          bn: 'বৃদ্ধির হার ০% থেকে ৫০%-এর মধ্যে হতে হবে।',
          en: 'The increment rate must be between 0% and 50%.',
        },
      };
    }
    if (!Number.isInteger(years) || years < 1 || years > 40) {
      return {
        ok: false,
        error: {
          bn: 'বছরের সংখ্যা ১ থেকে ৪০-এর মধ্যে হতে হবে।',
          en: 'The number of years must be between 1 and 40.',
        },
      };
    }
    const future = salary * Math.pow(1 + rate / 100, years);
    const growthPct = (Math.pow(1 + rate / 100, years) - 1) * 100;
    return {
      ok: true,
      headline: `৳${fmt(future)}`,
      headlineLabel: {
        bn: `${toBanglaDigits(fmt(years))} বছর পর মাসিক বেতন`,
        en: `Monthly salary in ${fmt(years)} year${years === 1 ? '' : 's'}`,
      },
      tiles: [
        { label: { bn: 'বৃদ্ধির পরিমাণ', en: 'Total increase' }, value: `৳${fmt(future - salary)}` },
        { label: { bn: 'মোট বৃদ্ধি', en: 'Total growth' }, value: `${fmt(growthPct)}%` },
        { label: { bn: 'বার্ষিক বেতন তখন', en: 'Yearly salary then' }, value: `৳${fmt(future * 12)}` },
      ],
      note: {
        bn: 'ধরা হয়েছে প্রতি বছর একই হারে বেতন বাড়বে। মূল্যস্ফীতি হিসাবে ধরা হয়নি — আসল ক্রয়ক্ষমতা এর চেয়ে কম হবে।',
        en: 'This assumes the same increment every year. Inflation is not counted — the real purchasing power will be lower.',
      },
      copyText: `Salary in ${fmt(years)} year${years === 1 ? '' : 's'}: ৳${fmt(future)}/month (from ৳${fmt(salary)} at ${fmt(rate)}% a year).`,
    };
  },
};
