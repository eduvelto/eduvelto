// Eduvelto — Decibel Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// A ratio of two powers or two amplitudes, expressed in decibels:
// 10·log10(P2/P1) for power, 20·log10(A2/A1) for amplitude. The two
// agree because power goes as amplitude squared.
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

export const decibelCalculatorSpec: GeneratedToolSpec = {
  slug: 'decibel-calculator',
  category: 'utility',
  titleBn: 'ডেসিবেল ক্যালকুলেটর',
  titleEn: 'Decibel Calculator',
  descriptionBn: 'দুটি শক্তি বা প্রশস্ততার অনুপাতকে ডেসিবেলে রূপান্তর করুন — শব্দ, সংকেত ও বিদ্যুৎ হিসাবের জন্য।',
  descriptionEn: 'Turn a ratio of two powers or two amplitudes into decibels, for sound, signal and power work.',
  crumbBn: 'ডেসিবেল',
  crumbEn: 'Decibel',
  relatedSlugs: ['scientific-calculator', 'ratio-calculator', 'logarithm-calculator'],
  icon: 'soundWaves',
  keywords: [
    'decibel calculator', 'db calculator', 'power ratio to db',
    'ডেসিবেল ক্যালকুলেটর', 'ডেসিবেল হিসাব', 'amplitude ratio decibel',
  ],
  sourceNote: {
    bn: 'সংজ্ঞা: উইকিপিডিয়ার ডেসিবেল নিবন্ধ অনুযায়ী — শক্তির অনুপাতে 10·log₁₀, প্রশস্ততার অনুপাতে 20·log₁₀ (ডিসেম্বর ২০২৬)।',
    en: 'Definition: per the Wikipedia decibel article — 10·log₁₀ for a power ratio, 20·log₁₀ for an amplitude ratio (December 2026).',
  },
  fields: [
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কীসের অনুপাত', en: 'Ratio of what' },
      options: [
        { value: 'power', label: { bn: 'শক্তি (ওয়াট)', en: 'Power (watts)' } },
        { value: 'amplitude', label: { bn: 'প্রশস্ততা (ভোল্ট)', en: 'Amplitude (volts)' } },
      ],
    },
    {
      key: 'value1',
      kind: 'number',
      label: { bn: 'প্রথম মান', en: 'First value' },
      min: 0,
      step: 0.01,
      defaultValue: 100,
    },
    {
      key: 'value2',
      kind: 'number',
      label: { bn: 'দ্বিতীয় মান (তুলনার ভিত্তি)', en: 'Second value (reference)' },
      min: 0,
      step: 0.01,
      defaultValue: 1,
    },
  ],
  example: { inputs: { mode: 'power', value1: 100, value2: 1 }, headline: '20 dB' },
  compute: (inputs) => {
    const mode = String(inputs.mode ?? 'power');
    const v1 = num(inputs.value1);
    const v2 = num(inputs.value2);
    if (!Number.isFinite(v1) || !Number.isFinite(v2) || v1 <= 0 || v2 <= 0) {
      return {
        ok: false,
        error: {
          bn: 'দুটো মানই ০-এর বেশি হতে হবে — ০ বা ঋণাত্মক মানের লগারিদম হয় না।',
          en: 'Both values must be greater than 0 — the logarithm of 0 or a negative number is not defined.',
        },
      };
    }
    if (mode !== 'power' && mode !== 'amplitude') {
      return {
        ok: false,
        error: {
          bn: 'শক্তি না প্রশস্ততা — একটি বেছে নিন।',
          en: 'Choose power or amplitude.',
        },
      };
    }
    const ratio = v1 / v2;
    // An overflowing/underflowing ratio (1e308 vs 1e-308) is not a
    // real power/amplitude pair — reject it instead of showing a
    // 10^616 ratio tile (phase2 fix5, 18 Dec 2026).
    if (!Number.isFinite(ratio) || ratio === 0) {
      return {
        ok: false,
        error: {
          bn: 'দুটো মানের ব্যবধান এত বেশি যে অনুপাতটি হিসাবের সীমা ছাড়িয়ে যায় — কাছাকাছি মান বসান।',
          en: 'The two values are so far apart that their ratio overflows — enter values closer together.',
        },
      };
    }
    const logRatio = Math.log10(v1) - Math.log10(v2);
    const db = mode === 'power' ? 10 * logRatio : 20 * logRatio;
    const ratioText = ratio !== 1 && Math.abs(ratio - 1) < 0.01
      ? String(Number(ratio.toPrecision(8)))
      : fmt(ratio);
    const formula = mode === 'power' ? `10·log₁₀(${fmt(v1)} ÷ ${fmt(v2)})` : `20·log₁₀(${fmt(v1)} ÷ ${fmt(v2)})`;
    return {
      ok: true,
      headline: `${fmt(db)} dB`,
      headlineLabel: { bn: mode === 'power' ? 'শক্তির অনুপাত (ডেসিবেল)' : 'প্রশস্ততার অনুপাত (ডেসিবেল)', en: mode === 'power' ? 'Power ratio (decibels)' : 'Amplitude ratio (decibels)' },
      tiles: [
        { label: { bn: 'অনুপাত', en: 'Ratio' }, value: `${ratioText}×` },
        { label: { bn: 'প্রথম মান', en: 'First value' }, value: fmt(v1) },
        { label: { bn: 'সূত্র', en: 'Formula' }, value: formula },
      ],
      note: {
        bn: `শক্তি ১০ গুণ বাড়লে ১০ dB আর প্রশস্ততা ১০ গুণ বাড়লে ২০ dB বাড়ে — কারণ শক্তি প্রশস্ততার বর্গের সমানুপাতিক।`,
        en: `Ten times the power is +10 dB and ten times the amplitude is +20 dB — because power goes as the square of amplitude.`,
      },
      copyText: `${fmt(v1)} / ${fmt(v2)} = ${ratioText}x = ${fmt(db)} dB (${mode})`,
    };
  },
};
