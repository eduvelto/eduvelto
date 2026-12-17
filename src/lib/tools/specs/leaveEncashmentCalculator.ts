// Eduvelto — Leave Encashment Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Encashment = (basic pay / 30) × unused leave days. One day of pay is
// one-thirtieth of the monthly basic pay.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const leaveEncashmentCalculatorSpec: GeneratedToolSpec = {
  slug: 'leave-encashment-calculator',
  category: 'finance',
  titleBn: 'ছুটির টাকা ক্যালকুলেটর',
  titleEn: 'Leave Encashment Calculator',
  descriptionBn: 'মূল বেতন ও অব্যবহৃত ছুটির দিন বসিয়ে ছুটির টাকার পরিমাণ বের করুন।',
  descriptionEn: 'Enter your basic pay and unused leave days to work out the leave encashment amount.',
  crumbBn: 'ছুটির টাকা',
  crumbEn: 'Leave Encashment',
  relatedSlugs: ['salary-net-pay-calculator', 'gratuity-calculator', 'overtime-pay-calculator'],
  icon: 'calendarCoin',
  keywords: [
    'leave encashment calculator', 'unused leave payment Bangladesh', 'leave salary calculator',
    'ছুটির টাকা ক্যালকুলেটর', 'অব্যবহৃত ছুটির টাকা',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — মূল বেতন ও অব্যবহৃত ছুটির দিন আপনার রেকর্ড অনুযায়ী বসান।',
    en: 'Source: user-entered — enter basic pay and unused leave days from your record.',
  },
  fields: [
    {
      key: 'basicPay',
      kind: 'number',
      label: { bn: 'মূল বেতন (টাকা)', en: 'Basic pay (taka)' },
      min: 1000,
      max: 1000000,
      step: 1,
      defaultValue: 30000,
    },
    {
      key: 'unusedDays',
      kind: 'number',
      label: { bn: 'অব্যবহৃত ছুটির দিন', en: 'Unused leave days' },
      min: 1,
      max: 365,
      step: 1,
      defaultValue: 30,
    },
  ],
  example: { inputs: { basicPay: 30000, unusedDays: 30 }, headline: '৳30,000' },
  compute: (inputs) => {
    const basic = num(inputs.basicPay);
    const days = num(inputs.unusedDays);
    if (!Number.isFinite(basic) || !Number.isFinite(days)) {
      return {
        ok: false,
        error: {
          bn: 'মূল বেতন ও অব্যবহৃত ছুটির দিন ঠিকভাবে বসান।',
          en: 'Enter the basic pay and unused leave days correctly.',
        },
      };
    }
    if (basic < 1000 || basic > 1000000 || days < 1 || days > 365 || !Number.isInteger(days)) {
      return {
        ok: false,
        error: {
          bn: 'মূল বেতন ১,০০০ থেকে ১০,০০,০০০ টাকার মধ্যে এবং ছুটির দিন ১ থেকে ৩৬৫-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Basic pay must be between 1,000 and 1,000,000 taka, and leave days a whole number between 1 and 365.',
        },
      };
    }
    const perDay = basic / 30;
    const encashment = perDay * days;
    return {
      ok: true,
      headline: `৳${fmt(encashment)}`,
      headlineLabel: { bn: 'ছুটির টাকা', en: 'Encashment amount' },
      tiles: [
        { label: { bn: 'প্রতিদিনের বেতন', en: 'Per-day pay' }, value: `৳${fmt(perDay)}` },
        { label: { bn: 'ছুটির টাকা', en: 'Encashment amount' }, value: `৳${fmt(encashment)}` },
        { label: { bn: 'অব্যবহৃত দিন', en: 'Unused days' }, value: fmt(days) },
      ],
      note: {
        bn: 'ছুটির টাকার নিয়ম প্রতিষ্ঠানভেদে আলাদা হয় — কত দিনের ছুটি নগদায়ন করা যায়, তা এইচআর-এর কাছ থেকে জেনে নিন।',
        en: 'Encashment rules differ by employer — confirm with HR how many days of leave can be encashed.',
      },
      copyText: `Leave encashment: (৳${fmt(basic)} ÷ 30) × ${fmt(days)} unused days ≈ ৳${fmt(encashment)} (per-day pay ≈ ৳${fmt(perDay)}).`,
    };
  },
};
