// Eduvelto — Illuminance Converter (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Illuminance between lux, foot-candles and phots. Exact definitions:
// 1 foot-candle = 10.7639 lux and 1 phot = 10,000 lux (NIST SP 811).
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth20A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny results must not display as 0: switch to significant digits.
  // Values under 1 keep extra decimals so e.g. the 1 lx = 0.0929 fc
  // factor does not round to a misleading 0.09 (depth20A).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  if (Math.abs(n) < 1) return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Lux carried by one unit of each illuminance unit. */
const UNITS: Record<string, { factor: number; symbol: string }> = {
  lux: { factor: 1, symbol: 'lx' },
  fc: { factor: 10.7639, symbol: 'fc' },
  phot: { factor: 10000, symbol: 'ph' },
};

const UNIT_OPTIONS = [
  { value: 'lux', label: { bn: 'লাক্স (lx)', en: 'Lux (lx)' } },
  { value: 'fc', label: { bn: 'ফুট-ক্যান্ডেল (fc)', en: 'Foot-candle (fc)' } },
  { value: 'phot', label: { bn: 'ফট (ph)', en: 'Phot (ph)' } },
];

export const illuminanceConverterSpec: GeneratedToolSpec = {
  slug: 'illuminance-converter',
  category: 'utility',
  titleBn: 'আলোর তীব্রতা রূপান্তরকারী',
  titleEn: 'Illuminance Converter',
  descriptionBn: 'লাক্স, ফুট-ক্যান্ডেল ও ফটের মধ্যে আলোর তীব্রতা বদলান — ঘরের আলো বা স্টুডিওর আলো মাপতে কাজে লাগে।',
  descriptionEn: 'Convert illuminance between lux, foot-candles and phots — handy when checking room or studio lighting.',
  crumbBn: 'আলোর তীব্রতা',
  crumbEn: 'Illuminance',
  relatedSlugs: ['energy-converter', 'power-converter', 'unit-converter'],
  icon: 'sunrise',
  keywords: [
    'illuminance converter', 'lux to foot-candle', 'foot-candle to lux',
    'আলোর তীব্রতা রূপান্তরকারী', 'লাক্স কনভার্টার', 'lux to phot',
  ],
  sourceNote: {
    bn: 'রূপান্তরের গুণক: NIST SP 811 অনুযায়ী — ১ ফুট-ক্যান্ডেল = ১০.৭৬৩৯ লাক্স, ১ ফট = ১০,০০০ লাক্স (ডিসেম্বর ২০২৬)।',
    en: 'Conversion factors: per NIST SP 811 — 1 foot-candle = 10.7639 lux, 1 phot = 10,000 lux (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'আলোর তীব্রতার মান', en: 'Illuminance value' },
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
      options: UNIT_OPTIONS,
    },
  ],
  example: { inputs: { value: 100, from: 'fc', to: 'lux' }, headline: '1,076.39 lx' },
  compute: (inputs) => {
    const value = num(inputs.value);
    // Own-property lookup only: 'constructor'/'__proto__' must not
    // resolve through the prototype chain to a truthy non-unit.
    const fromKey = typeof inputs.from === 'string' ? inputs.from : inputs.from == null ? 'fc' : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : inputs.to == null ? 'lux' : '';
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'আলোর তীব্রতার মান ঠিকভাবে বসান।',
          en: 'Enter the illuminance value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    if (!Number.isFinite(result)) {
      return { ok: false, error: { bn: 'ফলাফলটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট সংখ্যা দিয়ে চেষ্টা করুন।', en: 'The result is too large to show exactly — try smaller numbers.' } };
    }
    return {
      ok: true,
      headline: `${fmt(result)} ${to.symbol}`,
      headlineLabel: { bn: `আলোর তীব্রতা (${to.symbol})`, en: `Illuminance (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'রূপান্তর গুণক', en: 'Conversion factor' }, value: `1 ${from.symbol} = ${fmt(from.factor / to.factor)} ${to.symbol}` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
