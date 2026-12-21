// Eduvelto — Recipe Scaler (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Scaled amount = original amount × (target servings / original servings).
// User-entered figures only.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  // Tiny positive results must not round to a fake 0.
  if (n !== 0 && Math.abs(n) < 0.005) return n.toPrecision(2);
  const digits = n !== 0 && Math.abs(n) < 0.1 ? 4 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

// Scale factor needs more precision than 2 decimals (1/3 is 0.3333×,
// not 0.33×) so the shown factor matches the scaled amount.
function fmtFactor(n: number): string {
  if (n !== 0 && Math.abs(n) < 0.00005) return n.toPrecision(2);
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

export const recipeScalerSpec: GeneratedToolSpec = {
  slug: 'recipe-scaler',
  category: 'utility',
  titleBn: 'রেসিপি স্কেলার',
  titleEn: 'Recipe Scaler',
  descriptionBn: 'পরিবেশনের সংখ্যা বদলে রেসিপির প্রতিটি উপকরণের পরিমাণ আনুপাতিকভাবে বাড়ান বা কমান।',
  descriptionEn: 'Scale every ingredient in a recipe up or down in proportion to the servings you need.',
  crumbBn: 'রেসিপি স্কেলার',
  crumbEn: 'Recipe Scaler',
  relatedSlugs: ['cooking-measurement-converter', 'percentage-calculator', 'unit-converter'],
  icon: 'apple',
  keywords: [
    'recipe scaler', 'scale recipe servings', 'ingredient amount calculator',
    'রেসিপি স্কেলার', 'পরিবেশন অনুযায়ী রেসিপি', 'উপকরণের পরিমাণ হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া সংখ্যা দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from your figures only — no outside data is used (December 2026).',
  },
  fields: [
    {
      key: 'originalServings',
      kind: 'number',
      label: { bn: 'আসল পরিবেশন সংখ্যা', en: 'Original servings' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 4,
    },
    {
      key: 'targetServings',
      kind: 'number',
      label: { bn: 'চাওয়া পরিবেশন সংখ্যা', en: 'Target servings' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 8,
    },
    {
      key: 'amount',
      kind: 'number',
      label: { bn: 'উপকরণের পরিমাণ', en: 'Ingredient amount' },
      min: 0,
      max: 100000,
      step: 1,
      defaultValue: 250,
    },
    {
      key: 'unit',
      kind: 'select',
      label: { bn: 'একক', en: 'Unit' },
      options: [
        { value: 'g', label: { bn: 'গ্রাম (g)', en: 'Grams (g)' } },
        { value: 'ml', label: { bn: 'মিলিলিটার (ml)', en: 'Millilitres (ml)' } },
        { value: 'pcs', label: { bn: 'টি (pcs)', en: 'Pieces (pcs)' } },
        { value: 'tbsp', label: { bn: 'টেবিল চামচ (tbsp)', en: 'Tablespoons (tbsp)' } },
      ],
    },
  ],
  example: { inputs: { originalServings: 4, targetServings: 8, amount: 250, unit: 'g' }, headline: '500 g' },
  compute: (inputs) => {
    const original = num(inputs.originalServings);
    const target = num(inputs.targetServings);
    const amount = num(inputs.amount);
    const unit = typeof inputs.unit === 'string' ? inputs.unit : '';
    if (!Number.isFinite(original) || !Number.isFinite(target) || !Number.isFinite(amount) || !['g', 'ml', 'pcs', 'tbsp'].includes(unit)) {
      return {
        ok: false,
        error: {
          bn: 'পরিবেশন সংখ্যা, পরিমাণ ও একক ঠিকভাবে বসান।',
          en: 'Enter the servings, amount and unit correctly.',
        },
      };
    }
    if (original < 1 || original > 1000 || target < 1 || target > 1000) {
      return {
        ok: false,
        error: {
          bn: 'পরিবেশন সংখ্যা ১ থেকে ১,০০০-এর মধ্যে হতে হবে।',
          en: 'Servings must be between 1 and 1,000.',
        },
      };
    }
    if (amount < 0 || amount > 100000) {
      return {
        ok: false,
        error: {
          bn: 'পরিমাণ ০ থেকে ১০০,০০০-এর মধ্যে হতে হবে।',
          en: 'The amount must be between 0 and 100,000.',
        },
      };
    }
    const factor = target / original;
    const scaled = amount * factor;
    return {
      ok: true,
      headline: `${fmt(scaled)} ${unit}`,
      headlineLabel: { bn: 'নতুন পরিমাণ', en: 'Scaled amount' },
      tiles: [
        { label: { bn: 'স্কেল ফ্যাক্টর', en: 'Scale factor' }, value: `${fmtFactor(factor)}×` },
        { label: { bn: 'আসল পরিমাণ', en: 'Original amount' }, value: `${fmt(amount)} ${unit}` },
        { label: { bn: 'পরিবেশন', en: 'Servings' }, value: `${fmt(original)} → ${fmt(target)}` },
      ],
      note: {
        bn: 'মসলা, লবণ ও বেকিং পাউডারের মতো উপকরণ স্কেল করার সময় স্বাদ দেখে একটু কম-বেশি করতে হয়; রান্নার সময়ও আনুপাতিকভাবে বদলায় না।',
        en: 'Seasoning, salt and baking powder may need adjusting by taste, and cooking time does not scale in the same proportion.',
      },
      copyText: `Recipe scaled ${fmt(original)} → ${fmt(target)} servings (×${fmtFactor(factor)}): ${fmt(amount)} ${unit} → ${fmt(scaled)} ${unit}`,
    };
  },
};
