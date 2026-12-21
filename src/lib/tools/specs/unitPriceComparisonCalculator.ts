// Eduvelto — Unit Price Comparison Calculator (generated tool, 16 Dec 2026).
//
// Price per unit = pack price ÷ quantity, for two packs of the same
// item in the same unit. The cheaper pack and the saving against the
// dearer pack's unit price are shown. Prices are user-entered.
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

const UNIT_LABELS: Record<string, { bn: string; en: string }> = {
  gram: { bn: 'গ্রাম', en: 'gram' },
  kg: { bn: 'কেজি', en: 'kg' },
  ml: { bn: 'মিলিলিটার', en: 'ml' },
  litre: { bn: 'লিটার', en: 'litre' },
  piece: { bn: 'টি', en: 'piece' },
};

export const unitPriceComparisonCalculatorSpec: GeneratedToolSpec = {
  slug: 'unit-price-comparison-calculator',
  category: 'finance',
  titleBn: 'একক দাম তুলনা ক্যালকুলেটর',
  titleEn: 'Unit Price Comparison Calculator',
  descriptionBn: 'দুটি প্যাকের দাম ও পরিমাণ বসিয়ে প্রতি এককের দাম তুলনা করুন — কোন প্যাকটি কিনলে সাশ্রয় হবে জানুন।',
  descriptionEn: 'Compare two pack sizes by price per unit and see which pack saves you money before you buy.',
  crumbBn: 'একক দাম তুলনা',
  crumbEn: 'Unit Price Comparison',
  relatedSlugs: ['bazar-budget-calculator', 'discount-vat-profit-calculator', 'budget-planner'],
  icon: 'scale',
  keywords: [
    'unit price calculator', 'price per kg comparison calculator', 'which pack is cheaper calculator',
    'একক দাম তুলনা', 'প্রতি কেজির দাম তুলনা', 'কোন প্যাক সাশ্রয়ী',
  ],
  sourceNote: {
    bn: 'সূত্র: প্রতি এককের দাম = প্যাকের দাম ÷ পরিমাণ — দাম ও পরিমাণ আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Formula: price per unit = pack price ÷ quantity — prices and quantities are yours to enter (December 2026).',
  },
  fields: [
    {
      key: 'priceA',
      kind: 'number',
      label: { bn: 'প্যাক A-এর দাম (টাকা)', en: 'Pack A price (taka)' },
      min: 0,
      max: 10000000,
      step: 1,
      defaultValue: 450,
    },
    {
      key: 'quantityA',
      kind: 'number',
      label: { bn: 'প্যাক A-এর পরিমাণ', en: 'Pack A quantity' },
      min: 0.01,
      max: 1000000,
      step: 1,
      defaultValue: 500,
    },
    {
      key: 'priceB',
      kind: 'number',
      label: { bn: 'প্যাক B-এর দাম (টাকা)', en: 'Pack B price (taka)' },
      min: 0,
      max: 10000000,
      step: 1,
      defaultValue: 800,
    },
    {
      key: 'quantityB',
      kind: 'number',
      label: { bn: 'প্যাক B-এর পরিমাণ', en: 'Pack B quantity' },
      min: 0.01,
      max: 1000000,
      step: 1,
      defaultValue: 1000,
    },
    {
      key: 'unit',
      kind: 'select',
      label: { bn: 'পরিমাণের একক (দুটি প্যাকেই একই)', en: 'Quantity unit (same for both packs)' },
      options: [
        { value: 'gram', label: { bn: 'গ্রাম', en: 'Gram' } },
        { value: 'kg', label: { bn: 'কেজি', en: 'Kilogram' } },
        { value: 'ml', label: { bn: 'মিলিলিটার', en: 'Millilitre' } },
        { value: 'litre', label: { bn: 'লিটার', en: 'Litre' } },
        { value: 'piece', label: { bn: 'টি (পিস)', en: 'Piece' } },
      ],
    },
  ],
  example: {
    inputs: { priceA: 450, quantityA: 500, priceB: 800, quantityB: 1000, unit: 'gram' },
    headline: 'প্যাক B',
  },
  compute: (inputs) => {
    const priceA = num(inputs.priceA);
    const quantityA = num(inputs.quantityA);
    const priceB = num(inputs.priceB);
    const quantityB = num(inputs.quantityB);
    // Own keys only: 'constructor'/'toString' must not resolve through
    // the prototype chain into a fake unit (depth22B).
    const unitKey = typeof inputs.unit === 'string' ? inputs.unit : '';
    const unit = Object.prototype.hasOwnProperty.call(UNIT_LABELS, unitKey)
      ? UNIT_LABELS[unitKey]
      : undefined;
    if (![priceA, quantityA, priceB, quantityB].every(Number.isFinite) || !unit) {
      return {
        ok: false,
        error: {
          bn: 'দুটি প্যাকের দাম, পরিমাণ ও একক ঠিকভাবে বসান।',
          en: 'Enter both pack prices, quantities and the unit correctly.',
        },
      };
    }
    if (priceA < 0 || priceA > 10000000 || priceB < 0 || priceB > 10000000 || quantityA < 0.01 || quantityA > 1000000 || quantityB < 0.01 || quantityB > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'দাম ০ থেকে ১,০০,০০,০০০ টাকার মধ্যে এবং পরিমাণ ০.০১ থেকে ১০,০০,০০০-এর মধ্যে হতে হবে।',
          en: 'Prices must be between 0 and 10,000,000 taka and quantities between 0.01 and 1,000,000.',
        },
      };
    }
    const perUnitA = priceA / quantityA;
    const perUnitB = priceB / quantityB;
    const dearer = Math.max(perUnitA, perUnitB);
    // Relative tolerance: an absolute 1e-9 called tiny unit prices
    // "equal" even when one was many times the other (depth22B).
    const equal = Math.abs(perUnitA - perUnitB) <= dearer * 1e-12;
    const cheaperIsA = perUnitA < perUnitB;
    const savingPercent = dearer === 0 ? 0 : (Math.abs(perUnitA - perUnitB) / dearer) * 100;
    return {
      ok: true,
      headline: equal ? 'দুটি সমান' : cheaperIsA ? 'প্যাক A' : 'প্যাক B',
      headlineLabel: { bn: 'সাশ্রয়ী প্যাক', en: 'Cheaper pack' },
      tiles: [
        { label: { bn: `প্যাক A: প্রতি এককের দাম (${unit.bn})`, en: `Pack A price per ${unit.en}` }, value: `৳${fmt(perUnitA)}` },
        { label: { bn: `প্যাক B: প্রতি এককের দাম (${unit.bn})`, en: `Pack B price per ${unit.en}` }, value: `৳${fmt(perUnitB)}` },
        { label: { bn: 'সাশ্রয়', en: 'Saving' }, value: `${fmt(savingPercent)}%` },
        { label: { bn: `প্রতি এককে পার্থক্য (${unit.bn})`, en: `Difference per ${unit.en}` }, value: `৳${fmt(Math.abs(perUnitA - perUnitB))}` },
      ],
      note: {
        bn: 'দুটি প্যাকের পরিমাণ একই এককে বসান — যেমন দুটিই গ্রামে বা দুটিই কেজিতে। বড় প্যাক সবসময় সাশ্রয়ী নয়; দামের পাশাপাশি মেয়াদ ও ব্যবহারের পরিমাণও দেখুন, যাতে জিনিস নষ্ট না হয়।',
        en: 'Enter both quantities in the same unit — both in grams, or both in kg. A bigger pack is not always cheaper; also check expiry and how much you will actually use, so nothing is wasted.',
      },
      copyText: `Unit price: pack A ৳${fmt(perUnitA)} per ${unit.en}, pack B ৳${fmt(perUnitB)} per ${unit.en}. ${equal ? 'Both cost the same per unit.' : `Pack ${cheaperIsA ? 'A' : 'B'} is cheaper, saving ${fmt(savingPercent)}%.`}`,
    };
  },
};
