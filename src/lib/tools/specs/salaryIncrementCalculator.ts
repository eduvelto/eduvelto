// Eduvelto — Salary Increment Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// New monthly salary after a percentage increment, with the monthly
// and annual rise. Pure arithmetic on gross salary — tax, provident
// fund and other deductions are not included.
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

export const salaryIncrementCalculatorSpec: GeneratedToolSpec = {
  slug: 'salary-increment-calculator',
  category: 'finance',
  titleBn: 'বেতন বৃদ্ধি ক্যালকুলেটর',
  titleEn: 'Salary Increment Calculator',
  descriptionBn: 'বেতন বৃদ্ধির শতাংশ দিলে নতুন মাসিক বেতন, মাসিক বৃদ্ধি ও বার্ষিক বৃদ্ধি হিসাব করুন।',
  descriptionEn: 'Enter your increment percentage to see your new monthly salary and the monthly and yearly rise.',
  crumbBn: 'বেতন বৃদ্ধি',
  crumbEn: 'Increment',
  relatedSlugs: ['salary-net-pay-calculator', 'hourly-to-salary-converter', 'overtime-pay-calculator'],
  icon: 'calculator',
  keywords: [
    'salary increment calculator', 'salary hike calculator', 'new salary after increment',
    'বেতন বৃদ্ধি ক্যালকুলেটর', 'বেতন বাড়লে কত হবে', 'pay rise calculator',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'oldSalary',
      kind: 'number',
      label: { bn: 'বর্তমান মাসিক বেতন (৳)', en: 'Current monthly salary (৳)' },
      min: 0,
      step: 100,
      defaultValue: 50000,
    },
    {
      key: 'percent',
      kind: 'number',
      label: { bn: 'বৃদ্ধির হার (%)', en: 'Increment (%)' },
      min: -100,
      max: 1000,
      step: 0.1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { oldSalary: 50000, percent: 10 }, headline: '৳55,000' },
  compute: (inputs) => {
    const oldSalary = num(inputs.oldSalary);
    const percent = num(inputs.percent);
    if (!Number.isFinite(oldSalary) || !Number.isFinite(percent)) {
      return {
        ok: false,
        error: {
          bn: 'বেতন ও বৃদ্ধির হার ঠিকভাবে বসান।',
          en: 'Enter the salary and increment rate correctly.',
        },
      };
    }
    if (oldSalary <= 0) {
      return {
        ok: false,
        error: {
          bn: 'বর্তমান বেতন ০-এর বেশি হতে হবে।',
          en: 'The current salary must be greater than 0.',
        },
      };
    }
    if (percent <= -100 || percent > 1000) {
      return {
        ok: false,
        error: {
          bn: 'বৃদ্ধির হার −১০০%-এর বেশি ও সর্বোচ্চ ১০০০% হতে হবে — নাহলে বেতন শূন্য বা ঋণাত্মক হয়ে যায়।',
          en: 'The increment must be above −100% and at most 1000% — otherwise the salary becomes zero or negative.',
        },
      };
    }
    const newSalary = oldSalary * (1 + percent / 100);
    const monthlyRise = newSalary - oldSalary;
    // A negative rate is a pay cut — label it a decrease, not an
    // "increase" of a negative amount (depth21B).
    const cut = percent < 0;
    if (!Number.isFinite(newSalary) || !Number.isFinite(newSalary * 12)) {
      return {
        ok: false,
        error: {
          bn: 'বেতন ও শতাংশ ঠিকভাবে বসান।',
          en: 'Enter the salary and percentage correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(newSalary)}`,
      headlineLabel: { bn: 'নতুন মাসিক বেতন', en: 'New monthly salary' },
      tiles: [
        {
          label: cut ? { bn: 'মাসিক কমতি', en: 'Monthly decrease' } : { bn: 'মাসিক বৃদ্ধি', en: 'Monthly increase' },
          value: `৳${fmt(cut ? -monthlyRise : monthlyRise)}`,
        },
        {
          label: cut ? { bn: 'বার্ষিক কমতি', en: 'Annual decrease' } : { bn: 'বার্ষিক বৃদ্ধি', en: 'Annual increase' },
          value: `৳${fmt(cut ? -monthlyRise * 12 : monthlyRise * 12)}`,
        },
        { label: { bn: 'নতুন বার্ষিক বেতন', en: 'New annual salary' }, value: `৳${fmt(newSalary * 12)}` },
      ],
      note: {
        bn: `নতুন বেতন = আগের বেতন × (১ + ${toBanglaDigits(fmt(percent))} ÷ ১০০)। এটি মোট (গ্রস) বেতন — কর, প্রভিডেন্ট ফান্ড ও অন্যান্য কাটা এতে ধরা হয়নি।`,
        en: `New salary = old salary × (1 + ${fmt(percent)} ÷ 100). This is gross salary — tax, provident fund and other deductions are not included.`,
      },
      copyText: cut
        ? `Salary change: ৳${fmt(oldSalary)} ${fmt(percent)}% = ৳${fmt(newSalary)} per month (−৳${fmt(-monthlyRise)})`
        : `Salary increment: ৳${fmt(oldSalary)} + ${fmt(percent)}% = ৳${fmt(newSalary)} per month (+৳${fmt(monthlyRise)})`,
    };
  },
};
