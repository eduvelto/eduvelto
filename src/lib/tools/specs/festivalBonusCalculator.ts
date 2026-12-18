// Eduvelto — Festival Bonus Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Monthly basic salary x bonuses per year -> per-bonus amount + yearly
// total. Government employees get two festival bonuses a year (Eid-ul-Fitr
// and Eid-ul-Azha), each equal to one month's basic pay; the Labour Rules
// 2015 cap each bonus at one month's basic. Private-sector practice varies.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as 0 (depth19B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const TOO_LARGE = {
  bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।',
  en: 'The result is too large to show exactly — try smaller numbers.',
};


export const festivalBonusCalculatorSpec: GeneratedToolSpec = {
  slug: 'festival-bonus-calculator',
  category: 'finance',
  titleBn: 'উৎসব ভাতা ক্যালকুলেটর',
  titleEn: 'Festival Bonus Calculator',
  descriptionBn: 'মাসিক মূল বেতন থেকে বছরে উৎসব ভাতার পরিমাণ ও মোট হিসাব করুন।',
  descriptionEn: 'Work out each festival bonus and the yearly total from your monthly basic salary.',
  crumbBn: 'উৎসব ভাতা',
  crumbEn: 'Festival Bonus',
  relatedSlugs: ['salary-to-hourly-converter', 'overtime-pay-calculator', 'savings-goal-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'festival bonus calculator bangladesh', 'eid bonus calculator', 'festival allowance calculator',
    'উৎসব ভাতা ক্যালকুলেটর', 'ঈদ বোনাস হিসাব', 'বোনাস ক্যালকুলেটর',
  ],
  sourceNote: {
    bn: 'বাংলাদেশ শ্রম বিধিমালা ২০১৫-এর বিধি ১১১(৫) অনুযায়ী এক বছর চাকরির পর বছরে ২টি উৎসব ভাতা প্রাপ্য, প্রতিটি মূল বেতনের সমান পর্যন্ত; সরকারি কর্মচারীরা ঈদুল ফিতর ও ঈদুল আজহায় মূল বেতনের ১০০% পান। বেসরকারি খাতে নিয়ম ভিন্ন হতে পারে — বর্তমান বিধি ও নিজের প্রতিষ্ঠানের নীতির সঙ্গে মিলিয়ে নিন।',
    en: 'Under rule 111(5) of the Bangladesh Labour Rules 2015, after one year of service a worker is entitled to 2 festival bonuses a year, each up to one month\u2019s basic pay; government employees receive 100% of basic pay for Eid-ul-Fitr and Eid-ul-Azha. Private-sector practice varies — check the current rules and your workplace policy.',
  },
  fields: [
    {
      key: 'monthlyBasic',
      kind: 'number',
      label: { bn: 'মাসিক মূল বেতন (৳)', en: 'Monthly basic salary (৳)' },
      min: 0,
      step: 1,
      defaultValue: 20000,
    },
    {
      key: 'bonusesPerYear',
      kind: 'select',
      label: { bn: 'বছরে বোনাস কয়টি', en: 'Bonuses per year' },
      options: [
        { value: '2', label: { bn: '২টি', en: '2' } },
        { value: '1', label: { bn: '১টি', en: '1' } },
        { value: '3', label: { bn: '৩টি', en: '3' } },
      ],
    },
  ],
  example: { inputs: { monthlyBasic: 20000, bonusesPerYear: '2' }, headline: '৳40,000' },
  compute: (inputs) => {
    const basic = num(inputs.monthlyBasic);
    const count = num(inputs.bonusesPerYear);
    if (!Number.isFinite(basic) || basic < 0 || ![1, 2, 3].includes(count)) {
      return {
        ok: false,
        error: {
          bn: 'মাসিক মূল বেতন ও বছরে বোনাসের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter your monthly basic salary and the number of bonuses per year correctly.',
        },
      };
    }
    const perBonus = basic;
    const yearlyTotal = basic * count;
    if (!Number.isFinite(yearlyTotal) || basic > 1e15) return { ok: false, error: TOO_LARGE };
    return {
      ok: true,
      headline: `৳${fmt(yearlyTotal)}`,
      headlineLabel: { bn: 'বছরে মোট উৎসব ভাতা', en: 'Yearly festival bonus total' },
      tiles: [
        { label: { bn: 'প্রতি বোনাস', en: 'Per bonus' }, value: `৳${fmt(perBonus)}` },
        { label: { bn: 'বছরে বোনাস', en: 'Bonuses per year' }, value: fmt(count) },
        { label: { bn: 'মাসিক মূল বেতন', en: 'Monthly basic' }, value: `৳${fmt(basic)}` },
      ],
      note: {
        bn: `প্রতিটি বোনাস মূল বেতনের সমান ধরা হয়েছে। এক বছর চাকরি পূর্ণ হলে এই ভাতা প্রাপ্য হয়; বেসরকারি প্রতিষ্ঠানে হার ভিন্ন হতে পারে।`,
        en: `Each bonus is taken as equal to one month\u2019s basic pay. The bonus applies after one year of service; private employers may pay a different rate.`,
      },
      copyText: `Festival bonus: ৳${fmt(perBonus)} per bonus x ${count} = ৳${fmt(yearlyTotal)} per year`,
    };
  },
};
