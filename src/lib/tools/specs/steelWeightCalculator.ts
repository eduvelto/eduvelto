// Eduvelto — Steel Weight Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Standard construction formula for steel rebar: weight per metre in kg
// = d² / 162.2, with d = bar diameter in mm. Total weight = kg/m ×
// length in metres × quantity.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const steelWeightCalculatorSpec: GeneratedToolSpec = {
  slug: 'steel-weight-calculator',
  category: 'utility',
  titleBn: 'রডের ওজন ক্যালকুলেটর',
  titleEn: 'Steel Weight Calculator',
  descriptionBn: 'রডের ব্যাস, দৈর্ঘ্য ও সংখ্যা বসিয়ে মোট ওজন কেজিতে বের করুন।',
  descriptionEn: 'Work out the total weight of steel bars in kilograms from the diameter, length and quantity.',
  crumbBn: 'রডের ওজন',
  crumbEn: 'Steel Weight',
  relatedSlugs: ['concrete-calculator', 'brick-calculator', 'tile-calculator'],
  icon: 'scale',
  keywords: [
    'steel weight calculator', 'rebar weight formula d2 162', 'steel bar weight per meter',
    'রডের ওজন ক্যালকুলেটর', 'রডের ওজন হিসাব', 'স্টিল বারের ওজন',
  ],
  sourceNote: {
    bn: 'সূত্র: প্রতি মিটারে ওজন = ব্যাস² ÷ ১৬২.২ — নির্মাণে প্রচলিত রডের ওজনের সূত্র; আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: weight per metre = diameter² ÷ 162.2 — the standard rebar weight formula used in construction, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'diameterMm',
      kind: 'select',
      label: { bn: 'রডের ব্যাস (মিমি)', en: 'Bar diameter (mm)' },
      options: [
        { value: '8', label: { bn: '৮ মিমি', en: '8 mm' } },
        { value: '10', label: { bn: '১০ মিমি', en: '10 mm' } },
        { value: '12', label: { bn: '১২ মিমি', en: '12 mm' } },
        { value: '16', label: { bn: '১৬ মিমি', en: '16 mm' } },
        { value: '20', label: { bn: '২০ মিমি', en: '20 mm' } },
        { value: '25', label: { bn: '২৫ মিমি', en: '25 mm' } },
      ],
    },
    {
      key: 'lengthM',
      kind: 'number',
      label: { bn: 'প্রতি রডের দৈর্ঘ্য (মিটার)', en: 'Length per bar (metres)' },
      hint: { bn: '৪০ ফুট = ১২.১৯২ মিটার।', en: '40 feet = 12.192 metres.' },
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'quantity',
      kind: 'number',
      label: { bn: 'রডের সংখ্যা', en: 'Number of bars' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 1,
    },
  ],
  example: { inputs: { diameterMm: '12', lengthM: 12.192, quantity: 1 }, headline: '10.82 kg' },
  compute: (inputs) => {
    const d = num(inputs.diameterMm);
    const length = num(inputs.lengthM);
    const qty = num(inputs.quantity);
    if (!Number.isFinite(d) || !Number.isFinite(length) || !Number.isFinite(qty)) {
      return {
        ok: false,
        error: {
          bn: 'ব্যাস বাছুন, দৈর্ঘ্য ও সংখ্যা ঠিকভাবে বসান।',
          en: 'Pick the diameter and enter the length and quantity correctly.',
        },
      };
    }
    if (![8, 10, 12, 16, 20, 25].includes(d)) {
      return {
        ok: false,
        error: {
          bn: 'ব্যাস ৮, ১০, ১২, ১৬, ২০ বা ২৫ মিমি হতে হবে।',
          en: 'The diameter must be 8, 10, 12, 16, 20 or 25 mm.',
        },
      };
    }
    if (length < 0.1 || length > 100) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য ০.১ থেকে ১০০ মিটারের মধ্যে হতে হবে।',
          en: 'The length must be between 0.1 and 100 metres.',
        },
      };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
      return {
        ok: false,
        error: {
          bn: 'রডের সংখ্যা ১ থেকে ১০০০-এর মধ্যে হতে হবে।',
          en: 'The quantity must be between 1 and 1000.',
        },
      };
    }
    const kgPerM = (d * d) / 162.2;
    const total = kgPerM * length * qty;
    return {
      ok: true,
      headline: `${fmt(total)} kg`,
      headlineLabel: { bn: 'মোট ওজন', en: 'Total weight' },
      tiles: [
        { label: { bn: 'প্রতি মিটারে ওজন', en: 'Weight per metre' }, value: `${fmt(kgPerM)} kg/m` },
        { label: { bn: 'মোট দৈর্ঘ্য', en: 'Total length' }, value: `${fmt(length * qty)} m` },
        { label: { bn: 'রডের সংখ্যা', en: 'Number of bars' }, value: fmt(qty) },
      ],
      note: {
        bn: 'সূত্র: প্রতি মিটারে ওজন = ব্যাস² ÷ ১৬২.২ — নির্মাণে প্রচলিত রডের ওজনের হিসাব। আসল ওজন প্রস্তুতকারকভেদে সামান্য বদলাতে পারে।',
        en: 'Formula: weight per metre = diameter² ÷ 162.2 — the standard rebar weight calculation used in construction. The real weight may vary slightly by manufacturer.',
      },
      copyText: `Steel weight: ${fmt(d)} mm bar, ${fmt(length)} m × ${fmt(qty)} → ${fmt(kgPerM)} kg/m, total ${fmt(total)} kg.`,
    };
  },
};
