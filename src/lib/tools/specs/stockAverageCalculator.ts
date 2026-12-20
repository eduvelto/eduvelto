// Eduvelto — Stock Average Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Average buying price across up to three purchase lots: total cost
// divided by total shares. Unused lots can stay at 0 shares; at least
// one lot must hold shares. Pure arithmetic — brokerage and fees are
// not included.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Lakh grouping (en-IN); tiny non-zero values keep 6 decimals so
  // they never display as exactly 0 (depth15B).
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-IN', { maximumFractionDigits: digits });
}

export const stockAverageCalculatorSpec: GeneratedToolSpec = {
  slug: 'stock-average-calculator',
  category: 'finance',
  titleBn: 'শেয়ারের গড় দাম ক্যালকুলেটর',
  titleEn: 'Stock Average Calculator',
  descriptionBn: 'তিনটি আলাদা দামে কেনা শেয়ারের মোট খরচ ও মোট শেয়ার থেকে গড় কেনা দাম হিসাব করুন।',
  descriptionEn: 'Work out your average buying price from up to three purchase lots of shares at different prices.',
  crumbBn: 'গড় দাম',
  crumbEn: 'Average Price',
  relatedSlugs: ['roi-calculator', 'profit-margin-calculator', 'compound-interest-calculator'],
  icon: 'chartCheck',
  keywords: [
    'stock average calculator', 'average share price calculator', 'average buying price shares',
    'শেয়ারের গড় দাম', 'গড় কেনা দাম হিসাব', 'share average cost calculator',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'shares1',
      kind: 'number',
      label: { bn: 'প্রথম লট — শেয়ার সংখ্যা', en: 'Lot 1 — number of shares' },
      min: 0,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'price1',
      kind: 'number',
      label: { bn: 'প্রথম লট — প্রতি শেয়ারের দাম (৳)', en: 'Lot 1 — price per share (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 100,
    },
    {
      key: 'shares2',
      kind: 'number',
      label: { bn: 'দ্বিতীয় লট — শেয়ার সংখ্যা', en: 'Lot 2 — number of shares' },
      min: 0,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'price2',
      kind: 'number',
      label: { bn: 'দ্বিতীয় লট — প্রতি শেয়ারের দাম (৳)', en: 'Lot 2 — price per share (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 120,
    },
    {
      key: 'shares3',
      kind: 'number',
      label: { bn: 'তৃতীয় লট — শেয়ার সংখ্যা', en: 'Lot 3 — number of shares' },
      min: 0,
      step: 1,
      defaultValue: 0,
      hint: { bn: 'ব্যবহার না করলে ০ রাখুন।', en: 'Leave 0 if unused.' },
    },
    {
      key: 'price3',
      kind: 'number',
      label: { bn: 'তৃতীয় লট — প্রতি শেয়ারের দাম (৳)', en: 'Lot 3 — price per share (৳)' },
      min: 0,
      step: 0.01,
      defaultValue: 0,
    },
  ],
  example: { inputs: { shares1: 10, price1: 100, shares2: 5, price2: 120, shares3: 0, price3: 0 }, headline: '৳106.67' },
  compute: (inputs) => {
    const lots = [1, 2, 3].map((i) => ({
      shares: num(inputs[`shares${i}`]),
      price: num(inputs[`price${i}`]),
    }));
    if (lots.some((lot) => !Number.isFinite(lot.shares) || !Number.isFinite(lot.price) || lot.shares < 0 || lot.price < 0 || !Number.isInteger(lot.shares) || lot.shares > 1e12 || lot.price > 1e12)) {
      return {
        ok: false,
        error: {
          bn: 'শেয়ার সংখ্যা ও দাম ঠিকভাবে বসান — কোনোটিই ঋণাত্মক হতে পারবে না।',
          en: 'Enter the share counts and prices correctly — none of them can be negative.',
        },
      };
    }
    if (lots.some((lot) => lot.shares > 0 && lot.price === 0)) {
      return {
        ok: false,
        error: {
          bn: 'যে লটে শেয়ার আছে তার দাম বসান — দাম ০ রাখলে গড় দাম কম দেখাবে।',
          en: 'Enter the price for every lot that holds shares — a 0 price understates the average.',
        },
      };
    }
    const totalShares = lots.reduce((sum, lot) => sum + lot.shares, 0);
    if (totalShares <= 0) {
      return {
        ok: false,
        error: {
          bn: 'কমপক্ষে একটি লটে শেয়ার থাকতে হবে — সব লটে ০ শেয়ার দিলে গড় দাম বের করা যায় না।',
          en: 'At least one lot must hold shares — with 0 shares in every lot there is no average price.',
        },
      };
    }
    const totalCost = lots.reduce((sum, lot) => sum + lot.shares * lot.price, 0);
    const average = totalCost / totalShares;
    if (!Number.isFinite(totalCost) || !Number.isFinite(average)) {
      return {
        ok: false,
        error: {
          bn: 'অঙ্কটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট মান বসান।',
          en: 'That amount is too large to show exactly — enter smaller values.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(average)}`,
      headlineLabel: { bn: 'গড় কেনা দাম (প্রতি শেয়ার)', en: 'Average buying price (per share)' },
      tiles: [
        { label: { bn: 'মোট শেয়ার', en: 'Total shares' }, value: fmt(totalShares) },
        { label: { bn: 'মোট খরচ', en: 'Total cost' }, value: `৳${fmt(totalCost)}` },
        { label: { bn: 'গড় দাম', en: 'Average price' }, value: `৳${fmt(average)}` },
      ],
      note: {
        bn: `গড় দাম = মোট খরচ ÷ মোট শেয়ার। ব্রোকারেজ, কমিশন ও কর এই হিসাবে ধরা হয়নি।`,
        en: `Average price = total cost ÷ total shares. Brokerage, commission and tax are not included here.`,
      },
      copyText: `Average buying price: ৳${fmt(totalCost)} / ${fmt(totalShares)} shares = ৳${fmt(average)} per share`,
    };
  },
};
