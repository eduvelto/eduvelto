// Eduvelto — Salary Breakdown Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Gross salary = basic pay + house rent + medical + conveyance + other
// allowances. Deductions = tax + provident fund. Net pay = gross −
// deductions. All figures come from the pay slip.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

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

export const salaryBreakdownCalculatorSpec: GeneratedToolSpec = {
  slug: 'salary-breakdown-calculator',
  category: 'finance',
  titleBn: 'বেতন বিবরণী ক্যালকুলেটর',
  titleEn: 'Salary Breakdown Calculator',
  descriptionBn: 'মূল বেতন, ভাতা ও কাটছাঁট বসিয়ে মোট বেতন ও হাতে পাওয়া বেতন বের করুন।',
  descriptionEn: 'Enter basic pay, allowances and deductions to work out gross salary and take-home pay.',
  crumbBn: 'বেতন বিবরণী',
  crumbEn: 'Salary Breakdown',
  relatedSlugs: ['salary-net-pay-calculator', 'salary-growth-projector', 'income-tax-calculator'],
  icon: 'calculator',
  keywords: [
    'salary breakdown calculator', 'gross salary net salary Bangladesh', 'pay slip calculator',
    'বেতন বিবরণী ক্যালকুলেটর', 'মোট বেতন হিসাব',
  ],
  sourceNote: {
    bn: 'উৎস: নিজে বসানো মান — মূল বেতন, ভাতা ও কাটছাঁট আপনার বেতনের স্লিপ অনুযায়ী বসান।',
    en: 'Source: user-entered — enter basic pay, allowances and deductions from your pay slip.',
  },
  fields: [
    {
      key: 'basicPay',
      kind: 'number',
      label: { bn: 'মূল বেতন (টাকা)', en: 'Basic pay (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 30000,
    },
    {
      key: 'houseRent',
      kind: 'number',
      label: { bn: 'বাড়ি ভাড়া (টাকা)', en: 'House rent (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 15000,
    },
    {
      key: 'medicalAllowance',
      kind: 'number',
      label: { bn: 'চিকিৎসা ভাতা (টাকা)', en: 'Medical allowance (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 1500,
    },
    {
      key: 'conveyanceAllowance',
      kind: 'number',
      label: { bn: 'যাতায়াত ভাতা (টাকা)', en: 'Conveyance allowance (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 1000,
    },
    {
      key: 'otherAllowances',
      kind: 'number',
      label: { bn: 'অন্যান্য ভাতা (টাকা)', en: 'Other allowances (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'taxDeduction',
      kind: 'number',
      label: { bn: 'আয়কর কাটছাঁট (টাকা)', en: 'Tax deduction (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 0,
    },
    {
      key: 'pfDeduction',
      kind: 'number',
      label: { bn: 'প্রভিডেন্ট ফান্ড কাটছাঁট (টাকা)', en: 'Provident fund deduction (taka)' },
      min: 0,
      max: 1000000,
      step: 1,
      defaultValue: 0,
    },
  ],
  example: {
    inputs: {
      basicPay: 30000,
      houseRent: 15000,
      medicalAllowance: 1500,
      conveyanceAllowance: 1000,
      otherAllowances: 0,
      taxDeduction: 0,
      pfDeduction: 0,
    },
    headline: '৳47,500',
  },
  compute: (inputs) => {
    const keys = ['basicPay', 'houseRent', 'medicalAllowance', 'conveyanceAllowance', 'otherAllowances', 'taxDeduction', 'pfDeduction'];
    const values: Record<string, number> = {};
    for (const key of keys) {
      const v = num(inputs[key]);
      if (!Number.isFinite(v) || v < 0 || v > 1000000) {
        return {
          ok: false,
          error: {
            bn: 'সব ঘরে ০ থেকে ১০,০০,০০০ টাকার মধ্যে সঠিক সংখ্যা বসান।',
            en: 'Enter a correct number between 0 and 1,000,000 taka in every field.',
          },
        };
      }
      values[key] = v;
    }
    const gross = values.basicPay + values.houseRent + values.medicalAllowance + values.conveyanceAllowance + values.otherAllowances;
    const deductions = values.taxDeduction + values.pfDeduction;
    const net = gross - deductions;
    if (net < 0) {
      return {
        ok: false,
        error: {
          bn: 'কাটছাঁট মোট বেতনের বেশি হতে পারে না — সংখ্যাগুলো মিলিয়ে নিন।',
          en: 'Deductions cannot be more than the gross pay — check the figures.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(net)}`,
      headlineLabel: { bn: 'হাতে পাওয়া বেতন', en: 'Net pay' },
      tiles: [
        { label: { bn: 'মোট বেতন', en: 'Gross salary' }, value: `৳${fmt(gross)}` },
        { label: { bn: 'মোট কাটছাঁট', en: 'Total deductions' }, value: `৳${fmt(deductions)}` },
        { label: { bn: 'হাতে পাওয়া বেতন', en: 'Net pay' }, value: `৳${fmt(net)}` },
      ],
      note: {
        bn: 'মোট বেতন থেকে কাটছাঁট বাদ দিলে হাতে পাওয়া বেতন মেলে। ভাতা ও কাটছাঁটের ধারা প্রতিষ্ঠানভেদে আলাদা হয়।',
        en: 'Net pay is gross salary minus deductions. Allowance and deduction heads differ from one employer to another.',
      },
      copyText: `Salary breakdown: gross ৳${fmt(gross)} − deductions ৳${fmt(deductions)} = net pay ৳${fmt(net)}.`,
    };
  },
};
