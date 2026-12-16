// Eduvelto — Percentage Calculator (generated tool, tools-generator batch 01, 2 Dec 2026).
//
// What is X% of Y, X is what % of Y, and % change from A to B — the
// three percentage questions people actually ask. Pure arithmetic, no
// external facts; the source note says so honestly.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const percentageCalculatorSpec: GeneratedToolSpec = {
  slug: 'percentage-calculator',
  category: 'utility',
  titleBn: 'শতাংশ ক্যালকুলেটর',
  titleEn: 'Percentage Calculator',
  descriptionBn: 'Y-এর X শতাংশ কত, X, Y-এর কত শতাংশ, আর দুটি সংখ্যার মধ্যে শতাংশ পরিবর্তন হিসাব করুন।',
  descriptionEn: 'Work out X% of Y, what percentage X is of Y, and the percentage change between two numbers.',
  crumbBn: 'শতাংশ',
  crumbEn: 'Percentage',
  relatedSlugs: ['percentage-converter', 'percentage-change-calculator', 'discount-vat-profit-calculator'],
  icon: 'tagPercent',
  keywords: [
    'percentage calculator', 'percent calculator', 'what is x percent of y',
    'percentage change calculator', 'শতাংশ ক্যালকুলেটর', 'শতকরা হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কী হিসাব করবেন', en: 'What to calculate' },
      options: [
        { value: 'of', label: { bn: 'Y-এর X%', en: 'X% of Y' } },
        { value: 'is', label: { bn: 'X, Y-এর কত%', en: 'X is what % of Y' } },
        { value: 'change', label: { bn: 'শতাংশ পরিবর্তন', en: 'Percentage change' } },
      ],
    },
    {
      key: 'x',
      kind: 'number',
      label: { bn: 'প্রথম সংখ্যা (X)', en: 'First number (X)' },
      min: 0,
      step: 0.01,
      defaultValue: 25,
    },
    {
      key: 'y',
      kind: 'number',
      label: { bn: 'দ্বিতীয় সংখ্যা (Y)', en: 'Second number (Y)' },
      min: 0,
      step: 0.01,
      defaultValue: 200,
    },
  ],
  example: { inputs: { mode: 'of', x: 25, y: 200 }, headline: '50' },
  compute: (inputs) => {
    const mode = String(inputs.mode ?? 'of');
    const x = Number(inputs.x);
    const y = Number(inputs.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) {
      return {
        ok: false,
        error: {
          bn: 'দুটো সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter both numbers correctly.',
        },
      };
    }
    if (mode === 'of') {
      const result = (x / 100) * y;
      return {
        ok: true,
        headline: fmt(result),
        headlineLabel: { bn: `${y}-এর ${x}%`, en: `${x}% of ${y}` },
        tiles: [
          { label: { bn: 'শতাংশ', en: 'Percentage' }, value: `${fmt(x)}%` },
          { label: { bn: 'যার শতাংশ', en: 'Of' }, value: fmt(y) },
          { label: { bn: 'সূত্র', en: 'Formula' }, value: `(${fmt(x)} ÷ 100) × ${fmt(y)}` },
        ],
        copyText: `${x}% of ${y} = ${fmt(result)}`,
      };
    }
    if (mode === 'is') {
      if (y === 0) {
        return {
          ok: false,
          error: {
            bn: 'দ্বিতীয় সংখ্যা ০ হতে পারবে না — ০ দিয়ে ভাগ করা যায় না।',
            en: 'The second number cannot be 0 — division by zero is not possible.',
          },
        };
      }
      const result = (x / y) * 100;
      return {
        ok: true,
        headline: `${fmt(result)}%`,
        headlineLabel: { bn: `${x}, ${y}-এর কত শতাংশ`, en: `${x} is what % of ${y}` },
        tiles: [
          { label: { bn: 'অংশ', en: 'Part' }, value: fmt(x) },
          { label: { bn: 'মোট', en: 'Whole' }, value: fmt(y) },
          { label: { bn: 'সূত্র', en: 'Formula' }, value: `(${fmt(x)} ÷ ${fmt(y)}) × 100` },
        ],
        copyText: `${x} is ${fmt(result)}% of ${y}`,
      };
    }
    // change: % change from x (old) to y (new)
    if (x === 0) {
      return {
        ok: false,
        error: {
          bn: 'প্রথম সংখ্যা ০ হতে পারবে না — ০ থেকে শতাংশ পরিবর্তন হিসাব করা যায় না।',
          en: 'The first number cannot be 0 — percentage change from 0 is not defined.',
        },
      };
    }
    const result = ((y - x) / Math.abs(x)) * 100;
    const direction = result >= 0
      ? { bn: 'বেড়েছে', en: 'increase' }
      : { bn: 'কমেছে', en: 'decrease' };
    return {
      ok: true,
      headline: `${fmt(Math.abs(result))}%`,
      headlineLabel: { bn: `${x} থেকে ${y} — ${direction.bn}`, en: `${x} to ${y} — ${direction.en}` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'Old value' }, value: fmt(x) },
        { label: { bn: 'নতুন মান', en: 'New value' }, value: fmt(y) },
        { label: { bn: 'পার্থক্য', en: 'Difference' }, value: fmt(y - x) },
      ],
      note: {
        bn: `পরিবর্তন ${result >= 0 ? 'বৃদ্ধি' : 'হ্রাস'}: ${fmt(Math.abs(result))}%। সূত্র: ((নতুন − আগের) ÷ আগের) × 100।`,
        en: `Change is an ${direction.en} of ${fmt(Math.abs(result))}%. Formula: ((new − old) ÷ old) × 100.`,
      },
      copyText: `Percentage change from ${x} to ${y} = ${fmt(result)}%`,
    };
  },
};
