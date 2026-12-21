// Eduvelto — Resistor Colour Code Calculator (generated tool, 17 Dec 2026).
//
// Standard IEC 60062 colour code: digit colours black 0 … white 9,
// multiplier colours black ×1 … white ×10^9 plus gold ×0.1 and
// silver ×0.01, tolerance colours brown ±1% … silver ±10% and no
// band ±20%. 4-band: digit digit multiplier tolerance. 5-band:
// digit digit digit multiplier tolerance.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

interface ColourInfo {
  key: string;
  bn: string;
  en: string;
  digit?: number;
  multiplier?: number;
  tolerance?: number;
}

const COLOURS: ColourInfo[] = [
  { key: 'black', bn: 'কালো', en: 'Black', digit: 0, multiplier: 1 },
  { key: 'brown', bn: 'বাদামি', en: 'Brown', digit: 1, multiplier: 10, tolerance: 1 },
  { key: 'red', bn: 'লাল', en: 'Red', digit: 2, multiplier: 100, tolerance: 2 },
  { key: 'orange', bn: 'কমলা', en: 'Orange', digit: 3, multiplier: 1_000 },
  { key: 'yellow', bn: 'হলুদ', en: 'Yellow', digit: 4, multiplier: 10_000 },
  { key: 'green', bn: 'সবুজ', en: 'Green', digit: 5, multiplier: 100_000, tolerance: 0.5 },
  { key: 'blue', bn: 'নীল', en: 'Blue', digit: 6, multiplier: 1_000_000, tolerance: 0.25 },
  { key: 'violet', bn: 'বেগুনি', en: 'Violet', digit: 7, multiplier: 10_000_000, tolerance: 0.1 },
  { key: 'grey', bn: 'ধূসর', en: 'Grey', digit: 8, multiplier: 100_000_000, tolerance: 0.05 },
  { key: 'white', bn: 'সাদা', en: 'White', digit: 9, multiplier: 1_000_000_000 },
  { key: 'gold', bn: 'সোনালি', en: 'Gold', multiplier: 0.1, tolerance: 5 },
  { key: 'silver', bn: 'রুপালি', en: 'Silver', multiplier: 0.01, tolerance: 10 },
  { key: 'none', bn: 'কোনো ব্যান্ড নেই', en: 'No band', tolerance: 20 },
];

function colour(key: string): ColourInfo | undefined {
  return COLOURS.find((c) => c.key === key);
}

function optionsFor(
  pick: (c: ColourInfo) => number | undefined,
  firstKey: string,
  suffix: (c: ColourInfo) => { bn: string; en: string },
) {
  const usable = COLOURS.filter((c) => pick(c) !== undefined);
  const ordered = [
    ...usable.filter((c) => c.key === firstKey),
    ...usable.filter((c) => c.key !== firstKey),
  ];
  return ordered.map((c) => ({
    value: c.key,
    label: {
      bn: `${c.bn} (${c.en})${suffix(c).bn}`,
      en: `${c.en}${suffix(c).en}`,
    },
  }));
}

function trim(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 3 });
}

/** Format a resistance: 470 Ω, 4.7 kΩ, 1 MΩ. */
export function formatOhms(ohms: number): string {
  if (!Number.isFinite(ohms) || ohms < 0) return '—';
  if (ohms >= 1_000_000) return `${trim(ohms / 1_000_000)} MΩ`;
  if (ohms >= 1_000) return `${trim(ohms / 1_000)} kΩ`;
  return `${trim(ohms)} Ω`;
}

export const resistorColorCodeCalculatorSpec: GeneratedToolSpec = {
  slug: 'resistor-color-code-calculator',
  category: 'utility',
  titleBn: 'রেজিস্টর কালার কোড ক্যালকুলেটর',
  titleEn: 'Resistor Colour Code Calculator',
  descriptionBn: '৪ বা ৫ ব্যান্ডের রেজিস্টরের রঙ বেছে রোধের মান ও টলারেন্সের সীমা বের করুন।',
  descriptionEn: 'Pick the colours of a 4-band or 5-band resistor to get its resistance value and tolerance range.',
  crumbBn: 'রেজিস্টর কালার কোড',
  crumbEn: 'Resistor Colour Code',
  relatedSlugs: ['ohms-law-calculator', 'electricity-unit-calculator', 'unit-converter'],
  icon: 'bolt',
  keywords: [
    'resistor color code calculator', 'resistor colour code', '4 band resistor calculator',
    'রেজিস্টর কালার কোড', 'রেজিস্টরের মান বের করা', 'বাদামি কালো লাল সোনালি রেজিস্টর',
  ],
  sourceNote: {
    bn: 'রঙের মান প্রচলিত IEC 60062 কালার কোড অনুযায়ী (ডিসেম্বর ২০২৬)।',
    en: 'Colour values follow the standard IEC 60062 colour code (December 2026).',
  },
  fields: [
    {
      key: 'bands',
      kind: 'select',
      label: { bn: 'ব্যান্ডের সংখ্যা', en: 'Number of bands' },
      options: [
        { value: '4', label: { bn: '৪ ব্যান্ড', en: '4 bands' } },
        { value: '5', label: { bn: '৫ ব্যান্ড', en: '5 bands' } },
      ],
    },
    {
      key: 'digit1',
      kind: 'select',
      label: { bn: 'প্রথম ব্যান্ড (প্রথম অঙ্ক)', en: 'First band (first digit)' },
      options: optionsFor((c) => c.digit, 'brown', (c) => ({ bn: ` — ${c.digit}`, en: ` — ${c.digit}` })),
    },
    {
      key: 'digit2',
      kind: 'select',
      label: { bn: 'দ্বিতীয় ব্যান্ড (দ্বিতীয় অঙ্ক)', en: 'Second band (second digit)' },
      options: optionsFor((c) => c.digit, 'black', (c) => ({ bn: ` — ${c.digit}`, en: ` — ${c.digit}` })),
    },
    {
      key: 'digit3',
      kind: 'select',
      label: { bn: 'তৃতীয় অঙ্ক (শুধু ৫ ব্যান্ডে)', en: 'Third digit (5-band only)' },
      hint: {
        bn: '৪ ব্যান্ডের রেজিস্টরে এই ঘরটি হিসাবের বাইরে থাকে।',
        en: 'Ignored for a 4-band resistor.',
      },
      options: optionsFor((c) => c.digit, 'black', (c) => ({ bn: ` — ${c.digit}`, en: ` — ${c.digit}` })),
    },
    {
      key: 'multiplier',
      kind: 'select',
      label: { bn: 'গুণক ব্যান্ড (মাল্টিপ্লায়ার)', en: 'Multiplier band' },
      options: optionsFor((c) => c.multiplier, 'red', (c) => ({
        bn: ` — ×${trim(c.multiplier ?? 1)}`,
        en: ` — ×${trim(c.multiplier ?? 1)}`,
      })),
    },
    {
      key: 'tolerance',
      kind: 'select',
      label: { bn: 'শেষ ব্যান্ড (টলারেন্স)', en: 'Last band (tolerance)' },
      options: optionsFor((c) => c.tolerance, 'gold', (c) => ({
        bn: ` — ±${trim(c.tolerance ?? 0)}%`,
        en: ` — ±${trim(c.tolerance ?? 0)}%`,
      })),
    },
  ],
  example: {
    inputs: { bands: '4', digit1: 'brown', digit2: 'black', digit3: 'black', multiplier: 'red', tolerance: 'gold' },
    headline: '1 kΩ ±5%',
  },
  compute: (inputs) => {
    const bands = num(inputs.bands);
    const d1 = colour(typeof inputs.digit1 === 'string' ? inputs.digit1 : '');
    const d2 = colour(typeof inputs.digit2 === 'string' ? inputs.digit2 : '');
    const d3 = colour(typeof inputs.digit3 === 'string' ? inputs.digit3 : '');
    const mult = colour(typeof inputs.multiplier === 'string' ? inputs.multiplier : '');
    const tol = colour(typeof inputs.tolerance === 'string' ? inputs.tolerance : '');
    if ((bands !== 4 && bands !== 5) || !d1 || !d2 || !mult || !tol
      || d1.digit === undefined || d2.digit === undefined
      || mult.multiplier === undefined || tol.tolerance === undefined
      || (bands === 5 && (!d3 || d3.digit === undefined))) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিটি ব্যান্ডের রঙ ঠিকভাবে বেছে নিন।',
          en: 'Choose a colour for every band.',
        },
      };
    }
    if (d1.digit === 0) {
      return {
        ok: false,
        error: {
          bn: 'প্রথম ব্যান্ড কালো (০) হতে পারে না — রেজিস্টরটি উল্টো দিক থেকে পড়ছেন কিনা দেখুন।',
          en: 'The first band cannot be black (0) — check you are not reading the resistor backwards.',
        },
      };
    }
    const significand = bands === 5
      ? d1.digit * 100 + d2.digit * 10 + (d3?.digit ?? 0)
      : d1.digit * 10 + d2.digit;
    const ohms = significand * mult.multiplier;
    const tolerance = tol.tolerance;
    const min = ohms * (1 - tolerance / 100);
    const max = ohms * (1 + tolerance / 100);
    const bandNames = bands === 5
      ? [d1, d2, d3 as ColourInfo, mult, tol]
      : [d1, d2, mult, tol];
    return {
      ok: true,
      headline: `${formatOhms(ohms)} ±${trim(tolerance)}%`,
      headlineLabel: { bn: 'রেজিস্টরের মান', en: 'Resistor value' },
      tiles: [
        { label: { bn: 'রোধ (ওহম)', en: 'Resistance (ohms)' }, value: `${trim(ohms)} Ω` },
        { label: { bn: 'সর্বনিম্ন মান', en: 'Minimum value' }, value: formatOhms(min) },
        { label: { bn: 'সর্বোচ্চ মান', en: 'Maximum value' }, value: formatOhms(max) },
        { label: { bn: 'টলারেন্স', en: 'Tolerance' }, value: `±${trim(tolerance)}%` },
      ],
      note: {
        bn: 'টলারেন্সের ব্যান্ডটি সাধারণত বাকিগুলো থেকে একটু দূরে থাকে — সেদিক থেকে পড়া শুরু করবেন না। মান নিশ্চিত হতে চাইলে মাল্টিমিটার দিয়ে মেপে নিন, কারণ পুরনো রেজিস্টরে রঙ ফিকে হয়ে যেতে পারে।',
        en: 'The tolerance band usually sits a little apart from the others — do not start reading from that end. Confirm with a multimeter if the value matters, as colours fade on old resistors.',
      },
      copyText: `Resistor ${bandNames.map((c) => c.en).join('-')} (${bands}-band) = ${formatOhms(ohms)} ±${trim(tolerance)}% (${formatOhms(min)} to ${formatOhms(max)}).`,
    };
  },
};
