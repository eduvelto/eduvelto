// Eduvelto — Flow Rate Converter (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Volumetric flow between L/min, L/s, m³/h, m³/s, US gal/min and ft³/s.
// Factors are the exact definitions: 1 US gal = 3.785411784 L and
// 1 ft³ = 28.316846592 L (NIST SP 811).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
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

/** Factors can be tiny (0.000016667) — keep enough decimals to stay accurate, never 0.000017 or 0 (depth19B). */
function fmtFactor(n: number): string {
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(9, Math.ceil(-Math.log10(a)) + 5)) : 6;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Litres per minute carried by one unit of each flow rate. */
const UNITS: Record<string, { factor: number; symbol: string }> = {
  'L/min': { factor: 1, symbol: 'L/min' },
  'L/s': { factor: 60, symbol: 'L/s' },
  'm3/h': { factor: 1000 / 60, symbol: 'm³/h' },
  'm3/s': { factor: 60000, symbol: 'm³/s' },
  'gal/min': { factor: 3.785411784, symbol: 'US gal/min' },
  'ft3/s': { factor: 28.316846592 * 60, symbol: 'ft³/s' },
};

const UNIT_OPTIONS = [
  { value: 'L/min', label: { bn: 'লিটার/মিনিট', en: 'L/min' } },
  { value: 'L/s', label: { bn: 'লিটার/সেকেন্ড', en: 'L/s' } },
  { value: 'm3/h', label: { bn: 'ঘনমিটার/ঘণ্টা', en: 'm³/h' } },
  { value: 'm3/s', label: { bn: 'ঘনমিটার/সেকেন্ড', en: 'm³/s' } },
  { value: 'gal/min', label: { bn: 'গ্যালন/মিনিট (মার্কিন)', en: 'US gal/min' } },
  { value: 'ft3/s', label: { bn: 'ঘনফুট/সেকেন্ড', en: 'ft³/s' } },
];

const TO_OPTIONS = [
  UNIT_OPTIONS[2],
  UNIT_OPTIONS[0],
  UNIT_OPTIONS[1],
  UNIT_OPTIONS[3],
  UNIT_OPTIONS[4],
  UNIT_OPTIONS[5],
];

export const flowRateConverterSpec: GeneratedToolSpec = {
  slug: 'flow-rate-converter',
  category: 'utility',
  titleBn: 'প্রবাহের হার রূপান্তরকারী',
  titleEn: 'Flow Rate Converter',
  descriptionBn: 'প্রবাহের হার লিটার/মিনিট, লিটার/সেকেন্ড, ঘনমিটার/ঘণ্টা, গ্যালন/মিনিট ও ঘনফুট/সেকেন্ডের মধ্যে বদলান।',
  descriptionEn: 'Convert a flow rate between L/min, L/s, m³/h, m³/s, US gal/min and ft³/s.',
  crumbBn: 'প্রবাহের হার',
  crumbEn: 'Flow Rate',
  relatedSlugs: ['volume-converter', 'speed-converter', 'pressure-converter'],
  icon: 'gauge',
  keywords: [
    'flow rate converter', 'l/min to m3/h', 'gpm to l/min',
    'প্রবাহের হার রূপান্তরকারী', 'ফ্লো রেট কনভার্টার', 'cfs to m3/s',
  ],
  sourceNote: {
    bn: 'রূপান্তরের গুণক: NIST SP 811-এর সঠিক সংজ্ঞা — ১ মার্কিন গ্যালন = ৩.৭৮৫৪১১৭৮৪ লিটার, ১ ঘনফুট = ২৮.৩১৬৮৪৬৫৯২ লিটার (ডিসেম্বর ২০২৬)।',
    en: 'Conversion factors: NIST SP 811 exact definitions — 1 US gallon = 3.785411784 L, 1 cubic foot = 28.316846592 L (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'প্রবাহের হারের মান', en: 'Flow rate value' },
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
  example: { inputs: { value: 100, from: 'L/min', to: 'm3/h' }, headline: '6' },
  compute: (inputs) => {
    const value = num(inputs.value);
    const fromKey = typeof inputs.from === 'string' ? inputs.from : inputs.from == null ? 'L/min' : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : inputs.to == null ? 'm3/h' : '';
    // Own-property check rejects prototype-chain values like 'constructor'/'toString' (depth19B).
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'প্রবাহের হারের মান ঠিকভাবে বসান।',
          en: 'Enter the flow rate value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    if (!Number.isFinite(result) || value > 1e15 || result > 1e18) {
      return { ok: false, error: { bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।', en: 'The result is too large to show exactly — try smaller numbers.' } };
    }
    return {
      ok: true,
      headline: fmt(result),
      headlineLabel: { bn: `প্রবাহের হার (${to.symbol})`, en: `Flow rate (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'রূপান্তর গুণক', en: 'Conversion factor' }, value: `1 ${from.symbol} = ${fmtFactor(from.factor / to.factor)} ${to.symbol}` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
