// Eduvelto — Mobile Recharge Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Talk-time value = recharge amount × (1 − deduction% / 100). The
// deduction rate is user-entered with the commonly reported figure as
// the default: supplementary duty 20%, VAT 15% and a 1% surcharge
// stack to about ৳28 of tax on every ৳100 recharge. The rate moves
// with budget changes, so the operator's current rule applies.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth16A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep 6 decimals so they never display as
  // exactly 0 (depth16A, same pattern as depth15B dividend).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const mobileRechargeCalculatorSpec: GeneratedToolSpec = {
  slug: 'mobile-recharge-calculator',
  category: 'utility',
  titleBn: 'মোবাইল রিচার্জ ক্যালকুলেটর',
  titleEn: 'Mobile Recharge Calculator',
  descriptionBn: 'রিচার্জের টাকা ও কাটছাঁটের হার বসিয়ে কথা বলার মতো টাকার পরিমাণ বের করুন।',
  descriptionEn: 'Enter the recharge amount and the deduction rate to work out the usable talk-time value.',
  crumbBn: 'মোবাইল রিচার্জ',
  crumbEn: 'Mobile Recharge',
  relatedSlugs: ['bkash-nagad-calculator', 'budget-planner', 'electricity-bill-calculator'],
  icon: 'phoneCoin',
  keywords: [
    'mobile recharge calculator Bangladesh', 'recharge talk time value', 'mobile recharge tax deduction',
    'মোবাইল রিচার্জ ক্যালকুলেটর', 'রিচার্জে কত টাকা কাটে',
  ],
  sourceNote: {
    bn: 'উৎস: NBR বাজেট ২০২৪-২৫ — সম্পূরক শুল্ক ২০%, ভ্যাট ১৫% ও সারচার্জ ১% মিলে প্রতি ১০০ টাকায় প্রায় ২৮ টাকা কাটা যায় (TBS, জুন ২০২৪)। ২০২৫ সালের জানুয়ারিতে আরও ৩ শতাংশ সম্পূরক শুল্কের খবর প্রকাশিত হলেও তা এখনো অফিসিয়াল NBR বিজ্ঞপ্তির সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি — বর্তমান হার অপারেটরের নিয়ম অনুযায়ী বসিয়ে নিন।',
    en: 'Source: NBR budget 2024-25 — supplementary duty 20%, VAT 15% and a 1% surcharge together take about ৳28 per ৳100 (TBS, June 2024). A further 3-point supplementary duty was reported in January 2025 but has not yet been confirmed against an official NBR notice — enter the current rate from your operator.',
  },
  fields: [
    {
      key: 'rechargeAmount',
      kind: 'number',
      label: { bn: 'রিচার্জের টাকা', en: 'Recharge amount (taka)' },
      min: 10,
      max: 10000,
      step: 1,
      defaultValue: 100,
    },
    {
      key: 'deductionPercent',
      kind: 'number',
      label: { bn: 'কাটছাঁটের হার (%)', en: 'Deduction rate (%)' },
      hint: { bn: 'সাধারণত প্রতি ১০০ টাকায় প্রায় ২৮ টাকা কাটা যায়।', en: 'Usually about ৳28 is deducted per ৳100.' },
      min: 0,
      max: 90,
      step: 1,
      defaultValue: 28,
    },
  ],
  example: { inputs: { rechargeAmount: 100, deductionPercent: 28 }, headline: '৳72' },
  compute: (inputs) => {
    const amount = num(inputs.rechargeAmount);
    const deduction = num(inputs.deductionPercent);
    if (!Number.isFinite(amount) || !Number.isFinite(deduction)) {
      return {
        ok: false,
        error: {
          bn: 'রিচার্জের টাকা ও কাটছাঁটের হার ঠিকভাবে বসান।',
          en: 'Enter the recharge amount and the deduction rate correctly.',
        },
      };
    }
    if (amount < 10 || amount > 10000 || deduction < 0 || deduction > 90) {
      return {
        ok: false,
        error: {
          bn: 'রিচার্জ ১০ থেকে ১০,০০০ টাকার মধ্যে এবং কাটছাঁটের হার ০ থেকে ৯০%-এর মধ্যে হতে হবে।',
          en: 'Recharge must be between 10 and 10,000 taka, and the deduction rate between 0% and 90%.',
        },
      };
    }
    const deducted = (amount * deduction) / 100;
    const usable = amount - deducted;
    return {
      ok: true,
      headline: `৳${fmt(usable)}`,
      headlineLabel: { bn: 'কথা বলার মতো টাকা', en: 'Talk-time value' },
      tiles: [
        { label: { bn: 'কথা বলার মতো টাকা', en: 'Talk-time value' }, value: `৳${fmt(usable)}` },
        { label: { bn: 'কাটা যাওয়া টাকা', en: 'Deducted amount' }, value: `৳${fmt(deducted)}` },
        { label: { bn: 'কাটছাঁটের হার', en: 'Deduction rate' }, value: `${fmt(deduction)}%` },
      ],
      note: {
        bn: 'কাটছাঁটের হার বাজেট অনুযায়ী বদলায় — সম্পূরক শুল্ক ২০%, ভ্যাট ১৫% ও সারচার্জ ১% মিলে প্রতি ১০০ টাকায় প্রায় ২৮ টাকা কাটা যায়। অপারেটরের চলতি নিয়মই প্রযোজ্য, তাই রিচার্জের আগে হার মিলিয়ে নিন।',
        en: 'The deduction rate moves with the budget — supplementary duty 20%, VAT 15% and a 1% surcharge together take about ৳28 per ৳100. The operator’s current rule applies, so confirm the rate before recharging.',
      },
      copyText: `Mobile recharge: ৳${fmt(amount)} − ${fmt(deduction)}% deduction (৳${fmt(deducted)}) = ৳${fmt(usable)} talk-time value.`,
    };
  },
};
