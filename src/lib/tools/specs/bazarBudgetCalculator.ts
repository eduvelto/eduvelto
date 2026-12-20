// Eduvelto — Bazar Budget Calculator (generated tool, tools-generator, Services hub, 3 Dec 2026).
//
// Weekly bazar list: the user enters quantities and TODAY's prices
// for six everyday items. NO price is listed here as a fact —
// bazar prices change daily, so every price field starts empty and
// the user fills in the rate from their own bazar.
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

interface BazarItem {
  qtyKey: string;
  priceKey: string;
  bn: string;
  en: string;
  unitBn: string;
  unitEn: string;
  qtyMax: number;
}

const ITEMS: BazarItem[] = [
  { qtyKey: 'riceKg', priceKey: 'ricePrice', bn: 'চাল', en: 'Rice', unitBn: 'কেজি', unitEn: 'kg', qtyMax: 100 },
  { qtyKey: 'eggDozen', priceKey: 'eggPrice', bn: 'ডিম', en: 'Egg', unitBn: 'ডজন', unitEn: 'dozen', qtyMax: 20 },
  { qtyKey: 'onionKg', priceKey: 'onionPrice', bn: 'পেঁয়াজ', en: 'Onion', unitBn: 'কেজি', unitEn: 'kg', qtyMax: 100 },
  { qtyKey: 'oilLitre', priceKey: 'oilPrice', bn: 'তেল', en: 'Oil', unitBn: 'লিটার', unitEn: 'litre', qtyMax: 50 },
  { qtyKey: 'potatoKg', priceKey: 'potatoPrice', bn: 'আলু', en: 'Potato', unitBn: 'কেজি', unitEn: 'kg', qtyMax: 100 },
  { qtyKey: 'lentilKg', priceKey: 'lentilPrice', bn: 'ডাল', en: 'Lentil', unitBn: 'কেজি', unitEn: 'kg', qtyMax: 50 },
];

export const bazarBudgetCalculatorSpec: GeneratedToolSpec = {
  slug: 'bazar-budget-calculator',
  category: 'utility',
  titleBn: 'বাজার হিসাব ক্যালকুলেটর',
  titleEn: 'Bazar Budget Calculator',
  descriptionBn: 'চাল, ডিম, পেঁয়াজ, তেলসহ দরকারি জিনিসের পরিমাণ ও আজকের দাম বসান — মোট বাজার খরচ বের করুন।',
  descriptionEn: 'Enter quantities and today’s prices for rice, eggs, onion, oil and more — work out the total bazar cost.',
  crumbBn: 'বাজার হিসাব',
  crumbEn: 'Bazar Budget',
  relatedSlugs: ['budget-planner', 'expense-splitter', 'recipe-scaler'],
  icon: 'receipt',
  keywords: [
    'bazar budget calculator bangladesh', 'weekly bazar cost calculator', 'bazar list total calculator',
    'বাজার হিসাব ক্যালকুলেটর', 'বাজারের হিসাব', 'সাপ্তাহিক বাজার খরচ',
  ],
  sourceNote: {
    bn: 'পরিমাণ ও দাম আপনি বসাবেন — এখানে কোনো দাম দেওয়া হয়নি, বাজারদর প্রতিদিন বদলায়।',
    en: 'You enter the quantities and prices — no price is listed here, bazar rates change daily.',
  },
  fields: [
    { key: 'riceKg', kind: 'number', label: { bn: 'চাল (কেজি)', en: 'Rice (kg)' }, min: 0, max: 100, step: 0.5, defaultValue: 5 },
    { key: 'ricePrice', kind: 'number', label: { bn: 'চালের দাম (টাকা/কেজি)', en: 'Rice price (taka/kg)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
    { key: 'eggDozen', kind: 'number', label: { bn: 'ডিম (ডজন)', en: 'Egg (dozen)' }, min: 0, max: 20, step: 0.5, defaultValue: 1 },
    { key: 'eggPrice', kind: 'number', label: { bn: 'ডিমের দাম (টাকা/ডজন)', en: 'Egg price (taka/dozen)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
    { key: 'onionKg', kind: 'number', label: { bn: 'পেঁয়াজ (কেজি)', en: 'Onion (kg)' }, min: 0, max: 100, step: 0.5, defaultValue: 2 },
    { key: 'onionPrice', kind: 'number', label: { bn: 'পেঁয়াজের দাম (টাকা/কেজি)', en: 'Onion price (taka/kg)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
    { key: 'oilLitre', kind: 'number', label: { bn: 'তেল (লিটার)', en: 'Oil (litre)' }, min: 0, max: 50, step: 0.5, defaultValue: 1 },
    { key: 'oilPrice', kind: 'number', label: { bn: 'তেলের দাম (টাকা/লিটার)', en: 'Oil price (taka/litre)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
    { key: 'potatoKg', kind: 'number', label: { bn: 'আলু (কেজি)', en: 'Potato (kg)' }, min: 0, max: 100, step: 0.5, defaultValue: 3 },
    { key: 'potatoPrice', kind: 'number', label: { bn: 'আলুর দাম (টাকা/কেজি)', en: 'Potato price (taka/kg)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
    { key: 'lentilKg', kind: 'number', label: { bn: 'ডাল (কেজি)', en: 'Lentil (kg)' }, min: 0, max: 50, step: 0.5, defaultValue: 1 },
    { key: 'lentilPrice', kind: 'number', label: { bn: 'ডালের দাম (টাকা/কেজি)', en: 'Lentil price (taka/kg)' }, hint: { bn: 'আজকের বাজারদর বসান।', en: 'Enter today’s bazar rate.' }, min: 0, max: 1000, step: 1 },
  ],
  example: {
    inputs: {
      riceKg: 5, ricePrice: 70, eggDozen: 1, eggPrice: 150, onionKg: 2, onionPrice: 80,
      oilLitre: 1, oilPrice: 190, potatoKg: 3, potatoPrice: 40, lentilKg: 1, lentilPrice: 130,
    },
    headline: '৳1,100',
  },
  compute: (inputs) => {
    const subtotals: { item: BazarItem; qty: number; price: number; sub: number }[] = [];
    for (const item of ITEMS) {
      const qty = num(inputs[item.qtyKey]);
      const price = num(inputs[item.priceKey]);
      if (!Number.isFinite(qty) || !Number.isFinite(price)) {
        return {
          ok: false,
          error: {
            bn: 'পরিমাণ ও দাম ঠিকভাবে বসান।',
            en: 'Enter the quantities and prices correctly.',
          },
        };
      }
      if (qty < 0 || qty > item.qtyMax || price < 0 || price > 1000) {
        return {
          ok: false,
          error: {
            bn: 'পরিমাণ ও দাম সীমার মধ্যে বসান — দাম প্রতি এককে সর্বোচ্চ ১,০০০ টাকা।',
            en: 'Enter quantities and prices within their limits — price at most ৳1,000 per unit.',
          },
        };
      }
      if (qty > 0 && price === 0) {
        return {
          ok: false,
          error: {
            bn: 'যে জিনিস কিনবেন তার আজকের দাম বসান — দাম ০ রাখলে মোট খরচ কম দেখাবে। না কিনলে পরিমাণ ০ রাখুন।',
            en: "Enter today's price for anything you will buy — a 0 price understates the total. Leave the quantity at 0 for anything you will not buy.",
          },
        };
      }
      subtotals.push({ item, qty, price, sub: qty * price });
    }
    const total = subtotals.reduce((sum, s) => sum + s.sub, 0);
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট বাজার খরচ', en: 'Total bazar cost' },
      tiles: subtotals.map((s) => ({
        label: { bn: `${s.item.bn} (${fmt(s.qty)} ${s.item.unitBn})`, en: `${s.item.en} (${fmt(s.qty)} ${s.item.unitEn})` },
        value: `৳${fmt(s.sub)}`,
      })),
      note: {
        bn: 'দাম প্রতিদিন বদলায় — এখানে কোনো দাম দেওয়া হয়নি; আজকের বাজারদর বসিয়ে হিসাব করুন। তালিকায় নেই এমন জিনিসের দাম আলাদা করে যোগ করুন।',
        en: 'Prices change daily — no price is listed here; enter today’s bazar rates. Add anything not on this list separately.',
      },
      copyText: `Bazar list: ${subtotals.map((s) => `${s.item.en} ${fmt(s.qty)} ${s.item.unitEn} = ৳${fmt(s.sub)}`).join('; ')}. Total ৳${fmt(total)}.`,
    };
  },
};
