// Eduvelto — Depreciation Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Year-1 depreciation by straight-line ((cost − salvage) / life) or
// double-declining-balance (2 / life × cost). DDB ignores the salvage
// value in year 1, as the method defines it, but is capped so the book
// value never falls below the salvage value (depth19A note/guide fix).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth19A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const depreciationCalculatorSpec: GeneratedToolSpec = {
  slug: 'depreciation-calculator',
  category: 'finance',
  titleBn: 'অবচয় ক্যালকুলেটর',
  titleEn: 'Depreciation Calculator',
  descriptionBn: 'সম্পদের ক্রয়মূল্য, অবশিষ্ট মূল্য ও ব্যবহারের মেয়াদ থেকে সরলরৈখিক বা দ্বিগুণ ক্রমহ্রাসমান অবচয় হিসাব করুন।',
  descriptionEn: 'Work out straight-line or double-declining-balance depreciation from cost, salvage value and useful life.',
  crumbBn: 'অবচয়',
  crumbEn: 'Depreciation',
  relatedSlugs: ['compound-interest-calculator', 'break-even-calculator', 'roi-calculator'],
  icon: 'chartCheck',
  keywords: [
    'depreciation calculator', 'straight line depreciation', 'double declining balance',
    'asset depreciation', 'অবচয় ক্যালকুলেটর', 'অবচয় হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু সূত্রের হিসাব — ক্রয়মূল্য, অবশিষ্ট মূল্য ও মেয়াদ আপনার দেওয়া।',
    en: 'Formula only — cost, salvage value and useful life are user-entered.',
  },
  fields: [
    {
      key: 'cost',
      kind: 'number',
      label: { bn: 'সম্পদের ক্রয়মূল্য (৳)', en: 'Asset cost (৳)' },
      min: 0,
      step: 1,
      defaultValue: 100000,
    },
    {
      key: 'salvage',
      kind: 'number',
      label: { bn: 'অবশিষ্ট মূল্য (৳)', en: 'Salvage value (৳)' },
      min: 0,
      step: 1,
      defaultValue: 10000,
    },
    {
      key: 'life',
      kind: 'number',
      label: { bn: 'ব্যবহারের মেয়াদ (বছর)', en: 'Useful life (years)' },
      min: 1,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'method',
      kind: 'select',
      label: { bn: 'অবচয়ের পদ্ধতি', en: 'Depreciation method' },
      options: [
        { value: 'straight-line', label: { bn: 'সরলরৈখিক', en: 'Straight-line' } },
        { value: 'double-declining', label: { bn: 'দ্বিগুণ ক্রমহ্রাসমান', en: 'Double-declining-balance' } },
      ],
    },
  ],
  example: { inputs: { cost: 100000, salvage: 10000, life: 5, method: 'straight-line' }, headline: '৳18,000' },
  compute: (inputs) => {
    const cost = num(inputs.cost);
    const salvage = num(inputs.salvage);
    const life = num(inputs.life);
    const method = typeof inputs.method === 'string' ? inputs.method : inputs.method == null ? 'straight-line' : '';
    if (![cost, salvage, life].every(Number.isFinite) || cost < 0 || cost > 1e12 || salvage < 0 || life < 1 || life > 100
      || (method !== 'straight-line' && method !== 'double-declining')) {
      return {
        ok: false,
        error: {
          bn: 'মূল্য আর মেয়াদ ঠিকভাবে বসান — মেয়াদ কমপক্ষে ১ বছর হতে হবে।',
          en: 'Enter the values correctly — useful life must be at least 1 year.',
        },
      };
    }
    if (salvage > cost) {
      return {
        ok: false,
        error: {
          bn: 'অবশিষ্ট মূল্য ক্রয়মূল্যের চেয়ে বেশি হতে পারবে না।',
          en: 'Salvage value cannot be more than the asset cost.',
        },
      };
    }
    const depreciation = method === 'straight-line'
      ? (cost - salvage) / life
      : Math.min((2 / life) * cost, cost - salvage);
    const bookValue = cost - depreciation;
    const depreciable = cost - salvage;
    const methodName = method === 'straight-line' ? 'Straight-line' : 'Double-declining-balance';
    return {
      ok: true,
      headline: `৳${fmt(depreciation)}`,
      headlineLabel: { bn: 'প্রথম বছরের অবচয়', en: 'Year 1 depreciation' },
      tiles: [
        { label: { bn: '১ বছর পর বই মূল্য', en: 'Book value after year 1' }, value: `৳${fmt(bookValue)}` },
        { label: { bn: 'পদ্ধতি', en: 'Method' }, value: methodName },
        { label: { bn: 'মোট অবচয়যোগ্য পরিমাণ', en: 'Total depreciable amount' }, value: `৳${fmt(depreciable)}` },
      ],
      note: {
        bn: method === 'straight-line'
          ? 'সরলরৈখিক সূত্র: (ক্রয়মূল্য − অবশিষ্ট মূল্য) ÷ মেয়াদ।'
          : 'দ্বিগুণ ক্রমহ্রাসমান সূত্র (১ম বছর): (২ ÷ মেয়াদ) × ক্রয়মূল্য — প্রথম বছরে অবশিষ্ট মূল্য ধরা হয় না, তবে বই মূল্য অবশিষ্ট মূল্যের নিচে নামে না।',
        en: method === 'straight-line'
          ? 'Straight-line formula: (cost − salvage value) ÷ useful life.'
          : 'Double-declining formula (year 1): (2 ÷ useful life) × cost — salvage value is ignored in year 1, but the book value never falls below it.',
      },
      copyText: `Year 1 depreciation (${methodName}): ৳${fmt(depreciation)}; book value after year 1: ৳${fmt(bookValue)}`,
    };
  },
};
