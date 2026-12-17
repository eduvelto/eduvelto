// Eduvelto — Ohm's Law Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Ohm's law: V = I × R, so I = V / R and P = V × I = V² / R.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20B). */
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

export const ohmsLawCalculatorSpec: GeneratedToolSpec = {
  slug: 'ohms-law-calculator',
  category: 'utility',
  titleBn: 'ওহমের সূত্র ক্যালকুলেটর',
  titleEn: 'Ohm’s Law Calculator',
  descriptionBn: 'ভোল্টেজ ও রোধ বসিয়ে বিদ্যুৎপ্রবাহ ও ক্ষমতা বের করুন — ওহমের সূত্র V = I × R অনুযায়ী।',
  descriptionEn: 'Enter voltage and resistance to find the current and power using Ohm’s law, V = I × R.',
  crumbBn: 'ওহমের সূত্র',
  crumbEn: 'Ohm’s Law',
  relatedSlugs: ['electricity-bill-calculator', 'battery-life-calculator', 'ups-backup-calculator'],
  icon: 'bolt',
  keywords: [
    'ohms law calculator', 'voltage resistance current', 'v ir power calculator',
    'ওহমের সূত্র ক্যালকুলেটর', 'ভোল্টেজ রোধ কারেন্ট', 'ওহমের সূত্র হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: V = I × R, P = V × I — ওহমের সূত্র, আপনার দেওয়া সংখ্যা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: V = I × R, P = V × I — Ohm’s law, calculated from your figures (December 2026).',
  },
  fields: [
    {
      key: 'voltage',
      kind: 'number',
      label: { bn: 'ভোল্টেজ (V)', en: 'Voltage (V)' },
      min: 0,
      max: 100000,
      step: 0.1,
      defaultValue: 12,
    },
    {
      key: 'resistance',
      kind: 'number',
      label: { bn: 'রোধ (Ω)', en: 'Resistance (Ω)' },
      min: 0.01,
      max: 1000000,
      step: 0.1,
      defaultValue: 6,
    },
  ],
  example: { inputs: { voltage: 12, resistance: 6 }, headline: '2 A' },
  compute: (inputs) => {
    const voltage = num(inputs.voltage);
    const resistance = num(inputs.resistance);
    if (!Number.isFinite(voltage) || !Number.isFinite(resistance)) {
      return {
        ok: false,
        error: {
          bn: 'ভোল্টেজ ও রোধ ঠিকভাবে বসান।',
          en: 'Enter the voltage and resistance correctly.',
        },
      };
    }
    if (voltage < 0 || voltage > 100000) {
      return {
        ok: false,
        error: {
          bn: 'ভোল্টেজ ০ থেকে ১০০,০০০ V-এর মধ্যে হতে হবে।',
          en: 'Voltage must be between 0 and 100,000 V.',
        },
      };
    }
    if (resistance < 0.01 || resistance > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'রোধ ০.০১ থেকে ১,০০০,০০০ Ω-এর মধ্যে হতে হবে।',
          en: 'Resistance must be between 0.01 and 1,000,000 Ω.',
        },
      };
    }
    const current = voltage / resistance;
    const power = voltage * current;
    return {
      ok: true,
      headline: `${fmt(current)} A`,
      headlineLabel: { bn: 'বিদ্যুৎপ্রবাহ (I)', en: 'Current (I)' },
      tiles: [
        { label: { bn: 'ক্ষমতা (P)', en: 'Power (P)' }, value: `${fmt(power)} W` },
        { label: { bn: 'ভোল্টেজ (V)', en: 'Voltage (V)' }, value: `${fmt(voltage)} V` },
        { label: { bn: 'রোধ (R)', en: 'Resistance (R)' }, value: `${fmt(resistance)} Ω` },
      ],
      note: {
        bn: 'ক্ষমতা P = V × I। রোধ শূন্য হলে কারেন্ট অসীম হয়ে যায়, তাই রোধ ০ দেওয়া যায় না।',
        en: 'Power is P = V × I. Resistance cannot be zero, or the current would be infinite.',
      },
      copyText: `Ohm's law: ${fmt(voltage)} V, ${fmt(resistance)} Ω → current ${fmt(current)} A, power ${fmt(power)} W`,
    };
  },
};
