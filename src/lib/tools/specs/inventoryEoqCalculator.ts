// Eduvelto — Inventory EOQ Calculator (generated tool, 17 Dec 2026).
//
// Economic order quantity: EOQ = √(2DS/H), where D is annual demand
// in units, S the cost of placing one order and H the holding cost
// per unit per year. At the EOQ, annual ordering cost (D/EOQ × S)
// equals annual holding cost (EOQ/2 × H). All three inputs are the
// user's own figures — no cost is stated here.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Lakh grouping (en-IN); tiny non-zero values keep enough decimals
  // so they never display as exactly 0 (depth15B, depth23A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-IN', { maximumFractionDigits: digits });
}

export const inventoryEoqCalculatorSpec: GeneratedToolSpec = {
  slug: 'inventory-eoq-calculator',
  category: 'finance',
  titleBn: 'মজুত EOQ ক্যালকুলেটর',
  titleEn: 'Inventory EOQ Calculator',
  descriptionBn: 'বার্ষিক চাহিদা, অর্ডার খরচ ও ধারণ খরচ থেকে একবারে কত একক অর্ডার করা সাশ্রয়ী তা হিসাব করুন।',
  descriptionEn: 'Work out the economic order quantity from annual demand, order cost and holding cost per unit per year.',
  crumbBn: 'মজুত EOQ',
  crumbEn: 'Inventory EOQ',
  relatedSlugs: ['break-even-calculator', 'unit-price-comparison-calculator', 'profit-margin-calculator'],
  icon: 'clipboardCheck',
  keywords: [
    'EOQ calculator', 'economic order quantity calculator', 'inventory order quantity',
    'EOQ ক্যালকুলেটর', 'মজুত অর্ডার পরিমাণ হিসাব', 'একবারে কত অর্ডার করব',
  ],
  sourceNote: {
    bn: 'সূত্র: EOQ = √(২ × বার্ষিক চাহিদা × অর্ডার খরচ ÷ এককপ্রতি বার্ষিক ধারণ খরচ); সব খরচ আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: EOQ = √(2 × annual demand × order cost ÷ holding cost per unit per year); all costs are yours to enter (December 2026).',
  },
  fields: [
    {
      key: 'annualDemand',
      kind: 'number',
      label: { bn: 'বার্ষিক চাহিদা (একক)', en: 'Annual demand (units)' },
      hint: { bn: 'এক বছরে মোট কত একক বিক্রি বা ব্যবহার হয় তা বসান।', en: 'Enter how many units you sell or use in a year.' },
      min: 1,
      max: 100000000,
      step: 100,
      defaultValue: 10000,
    },
    {
      key: 'orderCost',
      kind: 'number',
      label: { bn: 'প্রতি অর্ডারের খরচ (টাকা)', en: 'Cost per order (taka)' },
      hint: { bn: 'একবার অর্ডার দিতে পরিবহনসহ মোট কত খরচ হয় তা বসান।', en: 'Enter the full cost of placing one order, including delivery.' },
      min: 0.01,
      max: 100000000,
      step: 10,
      defaultValue: 500,
    },
    {
      key: 'holdingCostPerUnitYear',
      kind: 'number',
      label: { bn: 'ধারণ খরচ (টাকা/একক/বছর)', en: 'Holding cost (taka/unit/year)' },
      hint: { bn: 'এক একক পণ্য এক বছর গুদামে রাখতে কত খরচ হয় তা বসান।', en: 'Enter what it costs to keep one unit in stock for a year.' },
      min: 0.01,
      max: 100000000,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: {
    inputs: { annualDemand: 10000, orderCost: 500, holdingCostPerUnitYear: 10 },
    headline: '1,000',
  },
  compute: (inputs) => {
    const demand = num(inputs.annualDemand);
    const orderCost = num(inputs.orderCost);
    const holdingCost = num(inputs.holdingCostPerUnitYear);
    if (![demand, orderCost, holdingCost].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক চাহিদা, অর্ডার খরচ ও ধারণ খরচ ঠিকভাবে বসান।',
          en: 'Enter the annual demand, order cost and holding cost correctly.',
        },
      };
    }
    if (demand <= 0 || demand > 100000000 || !Number.isInteger(demand)
      || orderCost < 0.01 || orderCost > 100000000
      || holdingCost < 0.01 || holdingCost > 100000000) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক চাহিদা পূর্ণ সংখ্যায় ও দুটি খরচই কমপক্ষে ০.০১ টাকা এবং সীমার মধ্যে হতে হবে।',
          en: 'Annual demand must be a whole number of units, and both costs at least 0.01 taka and within their limits.',
        },
      };
    }
    const eoq = Math.sqrt((2 * demand * orderCost) / holdingCost);
    const ordersPerYear = demand / eoq;
    const cycleDays = 365 / ordersPerYear;
    const annualOrderingCost = ordersPerYear * orderCost;
    const annualHoldingCost = (eoq / 2) * holdingCost;
    const totalCost = annualOrderingCost + annualHoldingCost;
    if (![eoq, ordersPerYear, cycleDays, totalCost].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'মানগুলো অনেক বড় বা ছোট — বাস্তবসম্মত চাহিদা ও খরচ বসান।',
          en: 'Those values are too large or small — enter realistic demand and costs.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(eoq),
      headlineLabel: { bn: 'একবারে অর্ডারের পরিমাণ (EOQ)', en: 'Order quantity each time (EOQ)' },
      tiles: [
        { label: { bn: 'বছরে অর্ডার', en: 'Orders per year' }, value: fmt(ordersPerYear) },
        { label: { bn: 'দুই অর্ডারের মাঝে দিন', en: 'Days between orders' }, value: fmt(cycleDays) },
        { label: { bn: 'বার্ষিক অর্ডার খরচ', en: 'Annual ordering cost' }, value: `৳${fmt(annualOrderingCost)}` },
        { label: { bn: 'বার্ষিক ধারণ খরচ', en: 'Annual holding cost' }, value: `৳${fmt(annualHoldingCost)}` },
        { label: { bn: 'মোট বার্ষিক খরচ (অর্ডার + ধারণ)', en: 'Total annual cost (ordering + holding)' }, value: `৳${fmt(totalCost)}` },
        // Units are whole: the practical order is the EOQ rounded to
        // the nearest whole unit, at least 1 (depth23A).
        { label: { bn: 'পূর্ণ এককে অর্ডার (নিকটতম)', en: 'Whole units to order (nearest)' }, value: fmt(Math.max(1, Math.round(eoq))) },
      ],
      note: {
        bn: 'সূত্র: EOQ = √(২ × চাহিদা × অর্ডার খরচ ÷ ধারণ খরচ)। EOQ-তে বার্ষিক অর্ডার খরচ ও ধারণ খরচ সমান হয়। পূর্ণ এককের সংখ্যাটি নিকটতম পূর্ণ সংখ্যায় নেওয়া — ঘাটতি এড়াতে সবসময় উপরের দিকে নয়; প্যাকের মাপ অনুযায়ী কাছাকাছি সংখ্যা বেছে নিন। এই হিসাব ধরে নেয় চাহিদা সারা বছর প্রায় সমান, পণ্য শেষ হয়ে যায় না এবং বেশি কিনলে দামে ছাড় নেই — মৌসুমি চাহিদা বা পরিমাণভিত্তিক ছাড় থাকলে ফলাফল শুধু শুরুর ধারণা হিসেবে নিন।',
        en: 'Formula: EOQ = √(2 × demand × order cost ÷ holding cost). At the EOQ, annual ordering cost equals annual holding cost. The whole-units figure is rounded to the nearest whole unit, not always up to cover a shortfall; choose the nearest pack size your supplier sells. The model assumes demand is fairly steady all year, stock does not run out and there is no quantity discount — with seasonal demand or bulk discounts, treat the result as a starting point only.',
      },
      copyText: `EOQ: demand ${fmt(demand)} units/year, order cost ৳${fmt(orderCost)}, holding ৳${fmt(holdingCost)}/unit/year → order ${fmt(eoq)} units, ${fmt(ordersPerYear)} orders/year, every ${fmt(cycleDays)} days, total annual ordering + holding cost ৳${fmt(totalCost)}.`,
    };
  },
};
