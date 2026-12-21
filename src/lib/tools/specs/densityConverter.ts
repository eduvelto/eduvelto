// Eduvelto — Density Converter (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Density between kg/m³, g/cm³, g/mL, lb/ft³, lb/gal (US) and oz/in³.
// Factors are the standard definitions: 1 lb = 0.45359237 kg and
// 1 ft = 0.3048 m exactly (1959 International Yard and Pound Agreement),
// as tabulated by Engineering Toolbox.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth18C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Factors can be tiny (0.001) — show up to 6 decimals so they never round to 0. */
function fmtFactor(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

const UNITS: Record<string, { factor: number; symbol: string }> = {
  'kg/m3': { factor: 1, symbol: 'kg/m³' },
  'g/cm3': { factor: 1000, symbol: 'g/cm³' },
  'g/mL': { factor: 1000, symbol: 'g/mL' },
  'lb/ft3': { factor: 16.0184634, symbol: 'lb/ft³' },
  'lb/gal': { factor: 119.826427, symbol: 'lb/gal' },
  'oz/in3': { factor: 1729.99404, symbol: 'oz/in³' },
};

const UNIT_OPTIONS = [
  { value: 'kg/m3', label: { bn: 'কেজি/ঘনমিটার', en: 'kg/m³' } },
  { value: 'g/cm3', label: { bn: 'গ্রাম/ঘনসেমি', en: 'g/cm³' } },
  { value: 'g/mL', label: { bn: 'গ্রাম/মিলিলিটার', en: 'g/mL' } },
  { value: 'lb/ft3', label: { bn: 'পাউন্ড/ঘনফুট', en: 'lb/ft³' } },
  { value: 'lb/gal', label: { bn: 'পাউন্ড/গ্যালন (মার্কিন)', en: 'lb/gal (US)' } },
  { value: 'oz/in3', label: { bn: 'আউন্স/ঘনইঞ্চি', en: 'oz/in³' } },
];

const TO_OPTIONS = [
  UNIT_OPTIONS[1],
  UNIT_OPTIONS[0],
  UNIT_OPTIONS[2],
  UNIT_OPTIONS[3],
  UNIT_OPTIONS[4],
  UNIT_OPTIONS[5],
];

export const densityConverterSpec: GeneratedToolSpec = {
  slug: 'density-converter',
  category: 'utility',
  titleBn: 'ঘনত্ব রূপান্তরকারী',
  titleEn: 'Density Converter',
  descriptionBn: 'ঘনত্বের মান কেজি/ঘনমিটার, গ্রাম/ঘনসেমি, পাউন্ড/ঘনফুট ও অন্যান্য এককের মধ্যে রূপান্তর করুন।',
  descriptionEn: 'Convert a density value between kg/m³, g/cm³, g/mL, lb/ft³, lb/gal and oz/in³.',
  crumbBn: 'ঘনত্ব',
  crumbEn: 'Density',
  relatedSlugs: ['weight-converter', 'volume-converter', 'length-converter'],
  icon: 'scale',
  keywords: [
    'density converter', 'kg/m3 to g/cm3', 'density unit converter',
    'lb/ft3 to kg/m3', 'ঘনত্ব রূপান্তরকারী', 'ঘনত্ব হিসাব',
  ],
  sourceNote: {
    bn: 'রূপান্তরের গুণক: Engineering Toolbox-এর ঘনত্বের তালিকা ও ১৯৫৯ সালের আন্তর্জাতিক গজ-পাউন্ড সংজ্ঞা অনুযায়ী (ডিসেম্বর ২০২৬)।',
    en: 'Conversion factors: Engineering Toolbox density table and the 1959 International Yard and Pound definitions (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'ঘনত্বের মান', en: 'Density value' },
      min: 0,
      step: 0.01,
      defaultValue: 1000,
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
  example: { inputs: { value: 1000, from: 'kg/m3', to: 'g/cm3' }, headline: '1' },
  compute: (inputs) => {
    const value = num(inputs.value);
    // Own keys only: 'toString'/'constructor' must not resolve via the prototype chain.
    const fromKey = typeof inputs.from === 'string' ? inputs.from : inputs.from == null ? 'kg/m3' : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : inputs.to == null ? 'g/cm3' : '';
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'ঘনত্বের মান ঠিকভাবে বসান।',
          en: 'Enter the density value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    if (!Number.isFinite(result)) {
      return {
        ok: false,
        error: {
          bn: 'মানটি অনেক বড় — ছোট মান বসান।',
          en: 'The value is too large — enter a smaller value.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(result),
      headlineLabel: { bn: `ঘনত্ব (${to.symbol})`, en: `Density (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'রূপান্তর গুণক', en: 'Conversion factor' }, value: `1 ${from.symbol} = ${fmtFactor(from.factor / to.factor)} ${to.symbol}` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
