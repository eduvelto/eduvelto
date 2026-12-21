// Eduvelto — Force Converter (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Force between N, kN, lbf, kgf, dyn and ozf. Factors are exact
// definitions: 1 lbf = 4.4482216152605 N (0.45359237 kg × 9.80665 m/s²),
// 1 kgf = 9.80665 N, 1 dyn = 10⁻⁵ N, 1 ozf = 1/16 lbf (NIST SP 811).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny results must not display as 0: switch to significant digits.
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Factors can be tiny (0.001) — show up to 6 decimals so they never round to 0. */
function fmtFactor(n: number): string {
  // Tiny factors (1 dyn = 0.00000001 kN) must not round to 0 (depth19C).
  if (n !== 0 && Math.abs(n) < 0.000001) return String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

const UNITS: Record<string, { factor: number; symbol: string }> = {
  N: { factor: 1, symbol: 'N' },
  kN: { factor: 1000, symbol: 'kN' },
  lbf: { factor: 4.4482216152605, symbol: 'lbf' },
  kgf: { factor: 9.80665, symbol: 'kgf' },
  dyn: { factor: 0.00001, symbol: 'dyn' },
  ozf: { factor: 0.2780138509537812, symbol: 'ozf' },
};

const UNIT_OPTIONS = [
  { value: 'N', label: { bn: 'নিউটন', en: 'Newton (N)' } },
  { value: 'kN', label: { bn: 'কিলোনিউটন', en: 'Kilonewton (kN)' } },
  { value: 'lbf', label: { bn: 'পাউন্ড-ফোর্স', en: 'Pound-force (lbf)' } },
  { value: 'kgf', label: { bn: 'কিলোগ্রাম-ফোর্স', en: 'Kilogram-force (kgf)' } },
  { value: 'dyn', label: { bn: 'ডাইন', en: 'Dyne (dyn)' } },
  { value: 'ozf', label: { bn: 'আউন্স-ফোর্স', en: 'Ounce-force (ozf)' } },
];

const TO_OPTIONS = [
  UNIT_OPTIONS[2],
  UNIT_OPTIONS[0],
  UNIT_OPTIONS[1],
  UNIT_OPTIONS[3],
  UNIT_OPTIONS[4],
  UNIT_OPTIONS[5],
];

export const forceConverterSpec: GeneratedToolSpec = {
  slug: 'force-converter',
  category: 'utility',
  titleBn: 'বল রূপান্তরকারী',
  titleEn: 'Force Converter',
  descriptionBn: 'বলের মান নিউটন, কিলোনিউটন, পাউন্ড-ফোর্স, কিলোগ্রাম-ফোর্স ও ডাইন এককের মধ্যে রূপান্তর করুন।',
  descriptionEn: 'Convert a force value between newtons, kilonewtons, pound-force, kilogram-force, dynes and ounce-force.',
  crumbBn: 'বল',
  crumbEn: 'Force',
  relatedSlugs: ['weight-converter', 'pressure-converter', 'energy-converter'],
  icon: 'bolt',
  keywords: [
    'force converter', 'newton to pound-force', 'n to lbf converter',
    'kgf to newton', 'বল রূপান্তরকারী', 'নিউটন হিসাব',
  ],
  sourceNote: {
    bn: 'রূপান্তরের গুণক: NIST SP 811-এর সঠিক সংজ্ঞা অনুযায়ী — ১ lbf = ৪.৪৪৮২২১৬১৫২৬০৫ N, ১ kgf = ৯.৮০৬৬৫ N (ডিসেম্বর ২০২৬)।',
    en: 'Conversion factors: exact definitions per NIST SP 811 — 1 lbf = 4.4482216152605 N, 1 kgf = 9.80665 N (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'বলের মান', en: 'Force value' },
      min: 0,
      step: 0.01,
      defaultValue: 100,
    },
    {
      key: 'from',
      kind: 'select',
      label: { bn: 'কোন একক থেকে', en: 'From unit' },
      options: UNIT_OPTIONS,
    },
    {
      key: 'to',
      kind: 'select',
      label: { bn: 'কোন এককে', en: 'To unit' },
      options: TO_OPTIONS,
    },
  ],
  example: { inputs: { value: 100, from: 'N', to: 'lbf' }, headline: '22.48' },
  compute: (inputs) => {
    const value = num(inputs.value);
    // Own keys only: 'toString'/'constructor' must not resolve via the prototype chain.
    const fromKey = typeof inputs.from === 'string' ? inputs.from : inputs.from == null ? 'N' : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : inputs.to == null ? 'lbf' : '';
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'বলের মান ঠিকভাবে বসান।',
          en: 'Enter the force value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    if (!Number.isFinite(result)) {
      return { ok: false, error: { bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।', en: 'The result is too large to show exactly — try smaller numbers.' } };
    }
    return {
      ok: true,
      headline: fmt(result),
      headlineLabel: { bn: `বল (${to.symbol})`, en: `Force (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'রূপান্তর গুণক', en: 'Conversion factor' }, value: `1 ${from.symbol} = ${fmtFactor(from.factor / to.factor)} ${to.symbol}` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
