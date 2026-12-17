// Eduvelto — Net Worth Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Net worth = total assets − total liabilities. Example:
// ৳2,500,000 assets − ৳800,000 liabilities = ৳1,700,000.
// Pure arithmetic on the figures the user enters.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const netWorthCalculatorSpec: GeneratedToolSpec = {
  slug: 'net-worth-calculator',
  category: 'finance',
  titleBn: 'নিট সম্পদ ক্যালকুলেটর',
  titleEn: 'Net Worth Calculator',
  descriptionBn: 'মোট সম্পদ থেকে মোট দায় বাদ দিয়ে আপনার নিট সম্পদ কত, তা এক নজরে বের করুন।',
  descriptionEn: 'Subtract your total liabilities from your total assets to find your net worth at a glance.',
  crumbBn: 'নিট সম্পদ',
  crumbEn: 'Net Worth',
  relatedSlugs: ['emergency-fund-calculator', 'compound-interest-calculator', 'provident-fund-calculator'],
  icon: 'scale',
  keywords: [
    'net worth calculator', 'assets minus liabilities', 'calculate my net worth',
    'নিট সম্পদ ক্যালকুলেটর', 'মোট সম্পদ মাইনাস দায়', 'আমার নিট সম্পদ কত',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া সংখ্যা দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি।',
    en: 'Calculated only from the figures you enter — no outside data is used.',
  },
  fields: [
    {
      key: 'totalAssets',
      kind: 'number',
      label: { bn: 'মোট সম্পদ (টাকা)', en: 'Total assets (BDT)' },
      hint: { bn: 'নগদ, সঞ্চয়, জমি-বাড়ি, বিনিয়োগ — সব মিলিয়ে।', en: 'Cash, savings, land and property, investments — everything together.' },
      min: 0,
      max: 1000000000,
      step: 10000,
      defaultValue: 2500000,
    },
    {
      key: 'totalLiabilities',
      kind: 'number',
      label: { bn: 'মোট দায় (টাকা)', en: 'Total liabilities (BDT)' },
      hint: { bn: 'ঋণ, বাকি কিস্তি, ধার — সব মিলিয়ে।', en: 'Loans, unpaid instalments, borrowings — everything together.' },
      min: 0,
      max: 1000000000,
      step: 10000,
      defaultValue: 800000,
    },
  ],
  example: { inputs: { totalAssets: 2500000, totalLiabilities: 800000 }, headline: '৳1,700,000' },
  compute: (inputs) => {
    const assets = num(inputs.totalAssets);
    const liabilities = num(inputs.totalLiabilities);
    if (!Number.isFinite(assets) || !Number.isFinite(liabilities)) {
      return {
        ok: false,
        error: {
          bn: 'মোট সম্পদ ও মোট দায় ঠিকভাবে বসান।',
          en: 'Enter the total assets and total liabilities correctly.',
        },
      };
    }
    if (assets < 0 || liabilities < 0 || assets > 1000000000 || liabilities > 1000000000) {
      return {
        ok: false,
        error: {
          bn: 'সম্পদ ও দায় ০ থেকে সর্বোচ্চ ১০০ কোটি টাকার মধ্যে হতে হবে।',
          en: 'Assets and liabilities must be between ৳0 and ৳1,000,000,000.',
        },
      };
    }
    const netWorth = assets - liabilities;
    return {
      ok: true,
      headline: `৳${fmt(netWorth)}`,
      headlineLabel: { bn: 'নিট সম্পদ', en: 'Net worth' },
      tiles: [
        { label: { bn: 'মোট সম্পদ', en: 'Total assets' }, value: `৳${fmt(assets)}` },
        { label: { bn: 'মোট দায়', en: 'Total liabilities' }, value: `৳${fmt(liabilities)}` },
        {
          label: { bn: 'অবস্থা', en: 'Status' },
          value: netWorth > 0 ? 'ধনাত্মক / Positive' : netWorth < 0 ? 'ঋণাত্মক / Negative' : 'শূন্য / Zero',
        },
      ],
      note: {
        bn: 'নিট সম্পদ ধনাত্মক হলে আপনার যা আছে, তা দায়ের চেয়ে বেশি। নিয়মিত হিসাব রাখলে সম্পদ বাড়ছে কি না, তা চোখে পড়ে।',
        en: 'A positive net worth means what you own is more than what you owe. Tracking it regularly shows whether your wealth is growing.',
      },
      copyText: `Net worth: ৳${fmt(netWorth)} (assets ৳${fmt(assets)} − liabilities ৳${fmt(liabilities)}).`,
    };
  },
};
