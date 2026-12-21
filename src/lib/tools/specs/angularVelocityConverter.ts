// Eduvelto — Angular Velocity Converter (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Angular velocity between rpm, radians per second, degrees per second and
// revolutions per second. 1 rpm = 2π/60 rad/s = 6 deg/s = 1/60 rev/s.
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

/** Radians per second carried by one unit of each angular velocity unit. */
const UNITS: Record<string, { factor: number; symbol: string }> = {
  rpm: { factor: (2 * Math.PI) / 60, symbol: 'rpm' },
  'rad/s': { factor: 1, symbol: 'rad/s' },
  'deg/s': { factor: Math.PI / 180, symbol: '°/s' },
  'rev/s': { factor: 2 * Math.PI, symbol: 'rev/s' },
};

const UNIT_OPTIONS = [
  { value: 'rpm', label: { bn: 'আরপিএম (rpm)', en: 'Revolutions per minute (rpm)' } },
  { value: 'rad/s', label: { bn: 'রেডিয়ান/সেকেন্ড', en: 'Radians per second (rad/s)' } },
  { value: 'deg/s', label: { bn: 'ডিগ্রি/সেকেন্ড', en: 'Degrees per second (°/s)' } },
  { value: 'rev/s', label: { bn: 'ঘূর্ণন/সেকেন্ড', en: 'Revolutions per second (rev/s)' } },
];

export const angularVelocityConverterSpec: GeneratedToolSpec = {
  slug: 'angular-velocity-converter',
  category: 'utility',
  titleBn: 'কৌণিক বেগ রূপান্তরকারী',
  titleEn: 'Angular Velocity Converter',
  descriptionBn: 'আরপিএম, রেডিয়ান/সেকেন্ড, ডিগ্রি/সেকেন্ড ও ঘূর্ণন/সেকেন্ডের মধ্যে কৌণিক বেগ বদলান।',
  descriptionEn: 'Convert angular velocity between rpm, radians per second, degrees per second and revolutions per second.',
  crumbBn: 'কৌণিক বেগ',
  crumbEn: 'Angular Velocity',
  relatedSlugs: ['speed-converter', 'angle-converter', 'frequency-converter'],
  icon: 'gauge',
  keywords: [
    'angular velocity converter', 'rpm to rad/s', 'rpm to deg/s',
    'কৌণিক বেগ রূপান্তরকারী', 'আরপিএম কনভার্টার', 'rev/s to rpm',
  ],
  sourceNote: {
    bn: 'সূত্র: ১ আরপিএম = ২π ÷ ৬০ রেডিয়ান/সেকেন্ড = ৬ ডিগ্রি/সেকেন্ড (ডিসেম্বর ২০২৬)।',
    en: 'Formula: 1 rpm = 2π ÷ 60 radians per second = 6 degrees per second (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'কৌণিক বেগের মান', en: 'Angular velocity value' },
      min: 0,
      step: 0.01,
      defaultValue: 60,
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
  example: { inputs: { value: 60, from: 'rpm', to: 'rad/s' }, headline: '6.28 rad/s' },
  compute: (inputs) => {
    const value = num(inputs.value);
    // Own keys only: 'toString'/'constructor' must not resolve via the prototype chain.
    const fromKey = typeof inputs.from === 'string' ? inputs.from : inputs.from == null ? 'rpm' : '';
    const toKey = typeof inputs.to === 'string' ? inputs.to : inputs.to == null ? 'rad/s' : '';
    const from = Object.prototype.hasOwnProperty.call(UNITS, fromKey) ? UNITS[fromKey] : undefined;
    const to = Object.prototype.hasOwnProperty.call(UNITS, toKey) ? UNITS[toKey] : undefined;
    if (!Number.isFinite(value) || value < 0 || !from || !to) {
      return {
        ok: false,
        error: {
          bn: 'কৌণিক বেগের মান ঠিকভাবে বসান।',
          en: 'Enter the angular velocity value correctly.',
        },
      };
    }
    const result = (value * from.factor) / to.factor;
    const inRpm = (value * from.factor) / UNITS.rpm.factor;
    if (!Number.isFinite(result) || !Number.isFinite(inRpm)) {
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
      headline: `${fmt(result)} ${to.symbol}`,
      headlineLabel: { bn: `কৌণিক বেগ (${to.symbol})`, en: `Angular velocity (${to.symbol})` },
      tiles: [
        { label: { bn: 'আগের মান', en: 'From value' }, value: `${fmt(value)} ${from.symbol}` },
        { label: { bn: 'নতুন মান', en: 'To value' }, value: `${fmt(result)} ${to.symbol}` },
        { label: { bn: 'আরপিএমে', en: 'In rpm' }, value: `${fmt(inRpm)} rpm` },
      ],
      copyText: `${fmt(value)} ${from.symbol} = ${fmt(result)} ${to.symbol}`,
    };
  },
};
