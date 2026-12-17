// Eduvelto — Tyre Size Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// From a tyre marking like 205/55 R16: sidewall height = width × aspect ÷ 100,
// overall diameter = rim × 25.4 + 2 × sidewall (mm), circumference = π × diameter.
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

export const tyreSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'tyre-size-calculator',
  category: 'utility',
  titleBn: 'টায়ারের আকার ক্যালকুলেটর',
  titleEn: 'Tyre Size Calculator',
  descriptionBn: 'টায়ারের প্রস্থ, অ্যাসপেক্ট অনুপাত ও রিমের মাপ থেকে সাইডওয়াল, মোট ব্যাস ও পরিধি হিসাব করুন।',
  descriptionEn: 'Work out a tyre’s sidewall height, overall diameter and circumference from its width, aspect ratio and rim size.',
  crumbBn: 'টায়ারের আকার',
  crumbEn: 'Tyre Size',
  relatedSlugs: ['circle-calculator', 'area-calculator', 'fuel-economy-converter'],
  icon: 'compass',
  keywords: [
    'tyre size calculator', 'tyre diameter calculator', '205/55 R16 diameter',
    'টায়ারের আকার ক্যালকুলেটর', 'টায়ার ব্যাস', 'tyre circumference calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: সাইডওয়াল = প্রস্থ × অ্যাসপেক্ট ÷ ১০০; মোট ব্যাস = রিম × ২৫.৪ + ২ × সাইডওয়াল (মিমি) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: sidewall = width × aspect ÷ 100; overall diameter = rim × 25.4 + 2 × sidewall (mm) (December 2026).',
  },
  fields: [
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'টায়ারের প্রস্থ (মিমি)', en: 'Tyre width (mm)' },
      min: 0,
      step: 1,
      defaultValue: 205,
    },
    {
      key: 'aspect',
      kind: 'number',
      label: { bn: 'অ্যাসপেক্ট অনুপাত (%)', en: 'Aspect ratio (%)' },
      min: 0,
      step: 1,
      defaultValue: 55,
    },
    {
      key: 'rim',
      kind: 'number',
      label: { bn: 'রিমের ব্যাস (ইঞ্চি)', en: 'Rim diameter (inches)' },
      min: 0,
      step: 0.5,
      defaultValue: 16,
    },
  ],
  example: { inputs: { width: 205, aspect: 55, rim: 16 }, headline: '631.9 mm' },
  compute: (inputs) => {
    const width = num(inputs.width);
    const aspect = num(inputs.aspect);
    const rim = num(inputs.rim);
    if (!Number.isFinite(width) || !Number.isFinite(aspect) || !Number.isFinite(rim)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    if (width <= 0 || aspect <= 0 || rim <= 0) {
      return {
        ok: false,
        error: {
          bn: 'প্রস্থ, অ্যাসপেক্ট অনুপাত ও রিমের মাপ — সবগুলোই ০-এর বেশি হতে হবে।',
          en: 'The width, aspect ratio and rim size must all be greater than 0.',
        },
      };
    }
    const sidewall = (width * aspect) / 100;
    const diameter = rim * 25.4 + 2 * sidewall;
    const circumference = Math.PI * diameter;
    const revPerKm = 1000000 / circumference;
    if (!Number.isFinite(diameter) || !Number.isFinite(circumference) || !Number.isFinite(revPerKm)) {
      return {
        ok: false,
        error: {
          bn: 'টায়ারের মাপ ঠিকভাবে বসান।',
          en: 'Enter the tyre size correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(diameter)} mm`,
      headlineLabel: { bn: 'টায়ারের মোট ব্যাস', en: 'Overall tyre diameter' },
      tiles: [
        { label: { bn: 'সাইডওয়ালের উচ্চতা', en: 'Sidewall height' }, value: `${fmt(sidewall)} mm` },
        { label: { bn: 'পরিধি', en: 'Circumference' }, value: `${fmt(circumference)} mm` },
        { label: { bn: 'প্রতি কিমিতে ঘূর্ণন', en: 'Revolutions per km' }, value: fmt(revPerKm) },
      ],
      note: {
        bn: 'টায়ারের গায়ে লেখা ২০৫/৫৫ R16-এর অর্থ: প্রস্থ ২০৫ মিমি, সাইডওয়াল প্রস্থের ৫৫%, রিম ১৬ ইঞ্চি।',
        en: 'On a tyre marked 205/55 R16: width 205 mm, sidewall 55% of the width, rim 16 inches.',
      },
      copyText: `Tyre ${fmt(width)}/${fmt(aspect)} R${fmt(rim)}: sidewall ${fmt(sidewall)} mm, overall diameter ${fmt(diameter)} mm, circumference ${fmt(circumference)} mm`,
    };
  },
};
