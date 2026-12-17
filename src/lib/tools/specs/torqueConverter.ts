// Eduvelto — Torque Converter (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Torque between N·m, kN·m, lbf·ft, kgf·m and ozf·in. Factors are exact
// definitions from NIST SP 811: 1 lbf·ft = 1.3558179483314004 N·m
// (4.4482216152605 N × 0.3048 m), 1 kgf·m = 9.80665 N·m,
// 1 ozf·in = 1/192 lbf·ft = 0.0070615518142260435 N·m.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals (or exponential form)
  // so they never display as a fake 0 (depth22A).
  const a = Math.abs(n);
  if (n !== 0 && a < 1e-12) return n.toExponential(2);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

/** Factors can be tiny — keep enough decimals so they never round to 0 (depth22A). */
function fmtFactor(n: number): string {
  const a = Math.abs(n);
  if (n !== 0 && a < 1e-12) return n.toExponential(2);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 6;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

const UNITS: Record<string, { factor: number; symbol: string }> = {
  'N·m': { factor: 1, symbol: 'N·m' },
  'kN·m': { factor: 1000, symbol: 'kN·m' },
  'lbf·ft': { factor: 1.3558179483314004, symbol: 'lbf·ft' },
  'kgf·m': { factor: 9.80665, symbol: 'kgf·m' },
  'ozf·in': { factor: 0.0070615518142260435, symbol: 'ozf·in' },
};

const UNIT_OPTIONS = [
  { value: 'N·m', label: { bn: 'নিউটন-মিটার', en: 'Newton-metre (N·m)' } },
  { value: 'kN·m', label: { bn: 'কিলোনিউটন-মিটার', en: 'Kilonewton-metre (kN·m)' } },
  { value: 'lbf·ft', label: { bn: 'পাউন্ড-ফুট', en: 'Pound-foot (lbf·ft)' } },
  { value: 'kgf·m', label: { bn: 'কিলোগ্রাম-ফোর্স মিটার', en: 'Kilogram-force metre (kgf·m)' } },
  { value: 'ozf·in', label: { bn: 'আউন্স-ফোর্স ইঞ্চি', en: 'Ounce-force inch (ozf·in)' } },
];

const TO_OPTIONS = [
  UNIT_OPTIONS[2],
  UNIT_OPTIONS[0],
  UNIT_OPTIONS[1],
  UNIT_OPTIONS[3],
  UNIT_OPTIONS[4],
];

export const torqueConverterSpec: GeneratedToolSpec = {
  slug: 'torque-converter',
  category: 'utility',
  titleBn: 'টর্ক রূপান্তরকারী',
  titleEn: 'Torque Converter',
  descriptionBn: 'টর্কের মান নিউটন-মিটার, কিলোনিউটন-মিটার, পাউন্ড-ফুট ও কিলোগ্রাম-ফোর্স মিটারের মধ্যে রূপান্তর করুন।',
  descriptionEn: 'Convert a torque value between newton-metres, kilonewton-metres, pound-feet and kilogram-force metres.',
  crumbBn: 'টর্ক',
  crumbEn: 'Torque',
  relatedSlugs: ['pressure-converter', 'energy-converter', 'power-converter'],
  icon: 'gauge',
  keywords: [
    'torque converter', 'nm to lb-ft', 'newton metre to pound foot',
    'kgf m to nm', 'টর্ক রূপান্তরকারী', 'টর্ক হিসাব',
  ],
  sourceNote: {
    bn: 'রূপান্তরের গুণক: NIST SP 811-এর সঠিক সংজ্ঞা অনুযায়ী — ১ lbf·ft = ১.৩৫৫৮১৭৯৪৮৩৩১৪ N·m, ১ kgf·m = ৯.৮০৬৬৫ N·m (ডিসেম্বর ২০২৬)।',
    en: 'Conversion factors: exact definitions per NIST SP 811 — 1 lbf·ft = 1.3558179483314 N·m, 1 kgf·m = 9.80665 N·m (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'টর্কের মান', en: 'Torque value' },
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
  example: { inputs: { value: 100, from: 'N·m', to: 'lbf·ft' }, headline: '73.76' },
  compute: (inputs) => {
    const value = num(inputs.value);
    // Own keys only — prototype-chain values ('constructor', '__proto__')
    // are not units and must be rejected, not looked up (depth22A).
    const fromKey = typeof inputs.from === 'string' ? inputs.from : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : '';
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'টর্কের মান ঠিকভাবে বসান।',
          en: 'Enter the torque value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    if (!Number.isFinite(result) || (value > 0 && result === 0)) {
      return {
        ok: false,
        error: {
          bn: 'টর্কের মান ঠিকভাবে বসান।',
          en: 'Enter the torque value correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(result),
      headlineLabel: { bn: `টর্ক (${to.symbol})`, en: `Torque (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'রূপান্তর গুণক', en: 'Conversion factor' }, value: `1 ${from.symbol} = ${fmtFactor(from.factor / to.factor)} ${to.symbol}` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
