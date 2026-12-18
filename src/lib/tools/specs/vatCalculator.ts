// Eduvelto — VAT Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Add VAT to a price or remove it to find the base price. Standard rate
// 15% under the VAT and Supplementary Duty Act, 2012 (NBR); reduced rates
// apply to some goods and services.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const vatCalculatorSpec: GeneratedToolSpec = {
  slug: 'vat-calculator',
  category: 'finance',
  titleBn: 'ভ্যাট ক্যালকুলেটর',
  titleEn: 'VAT Calculator',
  descriptionBn: 'ভ্যাট যোগ বা বাদ দিয়ে মোট দাম ও ভ্যাটের পরিমাণ হিসাব করুন।',
  descriptionEn: 'Add VAT to a price or remove it to find the base price and the VAT amount.',
  crumbBn: 'ভ্যাট',
  crumbEn: 'VAT',
  relatedSlugs: ['discount-vat-profit-calculator', 'loan-emi-calculator', 'income-tax-calculator'],
  icon: 'receipt',
  keywords: [
    'vat calculator bangladesh', 'vat calculator', 'add vat', 'remove vat',
    'ভ্যাট ক্যালকুলেটর', 'ভ্যাট হিসাব', 'মূসক হিসাব',
  ],
  sourceNote: {
    bn: 'বাংলাদেশে ভ্যাটের সাধারণ হার ১৫% — মূল্য সংযোজন কর ও সম্পূরক শুল্ক আইন, ২০১২, ধারা ১৫(৩) (এনবিআর; ১৮ ডিসেম্বর ২০২৬-এ যাচাই); কিছু পণ্য ও সেবায় হ্রাসকৃত হার প্রযোজ্য।',
    en: 'The standard VAT rate in Bangladesh is 15% under the VAT and Supplementary Duty Act, 2012, section 15(3) (NBR; verified 18 Dec 2026); reduced rates apply to some goods and services.',
  },
  fields: [
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কী হিসাব করবেন', en: 'What to calculate' },
      options: [
        { value: 'add', label: { bn: 'ভ্যাট যোগ করুন', en: 'Add VAT' } },
        { value: 'remove', label: { bn: 'ভ্যাট বাদ দিন', en: 'Remove VAT' } },
      ],
    },
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'টাকার পরিমাণ (৳)', en: 'Amount (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 1000,
    },
    {
      key: 'rate',
      kind: 'number',
      label: { bn: 'ভ্যাটের হার (%)', en: 'VAT rate (%)' },
      min: 0,
      max: 100,
      step: 0.1,
      defaultValue: 15,
    },
  ],
  example: { inputs: { mode: 'add', amount: 1000, rate: 15 }, headline: '৳1,150' },
  compute: (inputs) => {
    const mode = String(inputs.mode ?? 'add');
    const amount = num(inputs.amount);
    const rate = num(inputs.rate);
    if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate < 0 || rate > 100 || (mode !== 'add' && mode !== 'remove')) {
      return {
        ok: false,
        error: {
          bn: 'টাকার পরিমাণ ও ভ্যাটের হার ঠিকভাবে বসান।',
          en: 'Enter the amount and VAT rate correctly.',
        },
      };
    }
    if (mode === 'remove') {
      const base = amount / (1 + rate / 100);
      const vat = amount - base;
      return {
        ok: true,
        headline: `৳${fmt(base)}`,
        headlineLabel: { bn: 'ভ্যাট ছাড়া মূল দাম', en: 'Base price without VAT' },
        tiles: [
          { label: { bn: 'ভ্যাটের পরিমাণ', en: 'VAT amount' }, value: `৳${fmt(vat)}` },
          { label: { bn: 'মোট দাম', en: 'Total price' }, value: `৳${fmt(amount)}` },
          { label: { bn: 'ভ্যাটের হার', en: 'VAT rate' }, value: `${fmt(rate)}%` },
        ],
        note: {
          bn: `মোট ${fmt(amount)} টাকার মধ্যে ভ্যাট ${fmt(vat)} টাকা। সূত্র: মূল দাম = মোট ÷ (১ + হার ÷ ১০০)।`,
          en: `Of the total ৳${fmt(amount)}, VAT is ৳${fmt(vat)}. Formula: base = total ÷ (1 + rate ÷ 100).`,
        },
        copyText: `VAT ${fmt(rate)}% removed from ৳${fmt(amount)}: base ৳${fmt(base)}, VAT ৳${fmt(vat)}`,
      };
    }
    const vat = (amount * rate) / 100;
    const total = amount + vat;
    if (!Number.isFinite(total)) {
      return {
        ok: false,
        error: {
          bn: 'টাকার পরিমাণ ও হার ঠিকভাবে বসান।',
          en: 'Enter the amount and rate correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'ভ্যাটসহ মোট দাম', en: 'Total price with VAT' },
      tiles: [
        { label: { bn: 'ভ্যাটের পরিমাণ', en: 'VAT amount' }, value: `৳${fmt(vat)}` },
        { label: { bn: 'মূল দাম', en: 'Base amount' }, value: `৳${fmt(amount)}` },
        { label: { bn: 'ভ্যাটের হার', en: 'VAT rate' }, value: `${fmt(rate)}%` },
      ],
      note: {
        bn: `মূল দাম ${fmt(amount)} টাকায় ${fmt(rate)}% ভ্যাট = ${fmt(vat)} টাকা। সূত্র: ভ্যাট = মূল দাম × হার ÷ ১০০।`,
        en: `${fmt(rate)}% VAT on a base of ৳${fmt(amount)} = ৳${fmt(vat)}. Formula: VAT = base × rate ÷ 100.`,
      },
      copyText: `VAT ${fmt(rate)}% on ৳${fmt(amount)} = ৳${fmt(vat)}; total ৳${fmt(total)}`,
    };
  },
};
