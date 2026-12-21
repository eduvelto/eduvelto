// Eduvelto — pH Calculator (generated tool, 17 Dec 2026).
//
// pH = -log10[H+], where [H+] is the hydrogen-ion concentration in
// mol/L; in reverse, [H+] = 10^-pH. At 25 °C, pH + pOH = 14, so
// pOH = 14 - pH and [OH-] = 10^-pOH. Below 7 is acidic, 7 neutral,
// above 7 alkaline (at 25 °C). Very concentrated solutions can have
// pH below 0 or above 14, so the pH input accepts -1 to 15.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number, digits = 2): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth23B).
  const a = Math.abs(n);
  const d =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.max(digits, Math.ceil(-Math.log10(a)) + 2))
      : digits;
  return n.toLocaleString('en-US', { maximumFractionDigits: d });
}

/** Concentration in mol/L: plain decimal in the common range, else scientific. */
export function formatConcentration(molPerLitre: number): string {
  if (!Number.isFinite(molPerLitre) || molPerLitre <= 0) return '—';
  if (molPerLitre >= 0.001 && molPerLitre < 1000) return `${fmt(molPerLitre, 6)} mol/L`;
  return `${molPerLitre.toExponential(2)} mol/L`;
}

export function classifyPh(ph: number): { bn: string; en: string } {
  const rounded = Math.round(ph * 100) / 100;
  if (rounded < 7) return { bn: 'অম্লীয়', en: 'Acidic' };
  if (rounded > 7) return { bn: 'ক্ষারীয়', en: 'Alkaline' };
  return { bn: 'নিরপেক্ষ', en: 'Neutral' };
}

export const phCalculatorSpec: GeneratedToolSpec = {
  slug: 'ph-calculator',
  category: 'education',
  titleBn: 'pH ক্যালকুলেটর',
  titleEn: 'pH Calculator',
  descriptionBn: '[H+] ঘনমাত্রা থেকে pH ও pOH বের করুন, অথবা pH থেকে [H+] ঘনমাত্রা হিসাব করুন।',
  descriptionEn: 'Calculate pH and pOH from the [H+] concentration, or work back from pH to [H+] in mol/L.',
  crumbBn: 'pH ক্যালকুলেটর',
  crumbEn: 'pH Calculator',
  relatedSlugs: ['unit-converter', 'logarithm-calculator', 'scientific-calculator'],
  icon: 'flask',
  keywords: [
    'ph calculator', 'ph from hydrogen ion concentration', 'poh calculator',
    'pH ক্যালকুলেটর', 'ঘনমাত্রা থেকে pH', 'pOH হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: pH = −log₁₀[H+]; ২৫°C তাপমাত্রায় pH + pOH = ১৪ (ডিসেম্বর ২০২৬)।',
    en: 'Formula: pH = −log₁₀[H+]; at 25 °C, pH + pOH = 14 (December 2026).',
  },
  fields: [
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কী থেকে হিসাব করবেন?', en: 'What are you starting from?' },
      hint: {
        bn: 'ঘনমাত্রা জানা থাকলে প্রথমটি, pH জানা থাকলে দ্বিতীয়টি বেছে নিন।',
        en: 'Choose the first if you know the concentration, the second if you know the pH.',
      },
      options: [
        { value: 'fromConcentration', label: { bn: '[H+] ঘনমাত্রা থেকে pH', en: 'pH from [H+] concentration' } },
        { value: 'fromPh', label: { bn: 'pH থেকে [H+] ঘনমাত্রা', en: '[H+] concentration from pH' } },
      ],
    },
    {
      key: 'concentration',
      kind: 'number',
      label: { bn: '[H+] ঘনমাত্রা (mol/L)', en: '[H+] concentration (mol/L)' },
      hint: {
        bn: 'যেমন ০.০০১ অথবা বৈজ্ঞানিক রূপে 1e-3 লিখতে পারেন।',
        en: 'For example 0.001, or in scientific notation 1e-3.',
      },
      min: 0,
      max: 100,
      step: 0.0001,
      defaultValue: 0.001,
    },
    {
      key: 'phValue',
      kind: 'number',
      label: { bn: 'pH মান', en: 'pH value' },
      hint: {
        bn: 'শুধু “pH থেকে ঘনমাত্রা” বাছলেই লাগবে; −১ থেকে ১৫-এর মধ্যে লিখুন।',
        en: 'Only used in “concentration from pH” mode; enter between −1 and 15.',
      },
      min: -1,
      max: 15,
      step: 0.01,
      defaultValue: 3,
    },
  ],
  example: {
    inputs: { mode: 'fromConcentration', concentration: 0.001, phValue: 3 },
    headline: 'pH 3',
  },
  compute: (inputs) => {
    const mode = typeof inputs.mode === 'string' ? inputs.mode : '';
    let ph: number;
    if (mode === 'fromConcentration') {
      const concentration = num(inputs.concentration);
      if (!Number.isFinite(concentration) || concentration <= 0 || concentration > 100) {
        return {
          ok: false,
          error: {
            bn: '[H+] ঘনমাত্রা ০-এর বেশি ও ১০০ mol/L-এর মধ্যে লিখুন।',
            en: 'Enter an [H+] concentration above 0 and up to 100 mol/L.',
          },
        };
      }
      ph = -Math.log10(concentration);
    } else if (mode === 'fromPh') {
      const phValue = num(inputs.phValue);
      if (!Number.isFinite(phValue) || phValue < -1 || phValue > 15) {
        return {
          ok: false,
          error: {
            bn: 'pH মান −১ থেকে ১৫-এর মধ্যে লিখুন।',
            en: 'Enter a pH value between −1 and 15.',
          },
        };
      }
      ph = phValue;
    } else {
      return {
        ok: false,
        error: {
          bn: 'হিসাবের ধরন বেছে নিন।',
          en: 'Choose what you are starting from.',
        },
      };
    }
    const poh = 14 - ph;
    const hydrogen = 10 ** -ph;
    const hydroxide = 10 ** -poh;
    const kind = classifyPh(ph);
    return {
      ok: true,
      headline: `pH ${fmt(ph)}`,
      headlineLabel: { bn: 'pH মান', en: 'pH value' },
      tiles: [
        { label: { bn: 'pOH (২৫°C-এ)', en: 'pOH (at 25 °C)' }, value: fmt(poh) },
        { label: { bn: '[H+] ঘনমাত্রা', en: '[H+] concentration' }, value: formatConcentration(hydrogen) },
        { label: { bn: '[OH−] ঘনমাত্রা', en: '[OH−] concentration' }, value: formatConcentration(hydroxide) },
        { label: { bn: 'ধরন', en: 'Type' }, value: `${kind.bn} / ${kind.en}` },
      ],
      note: {
        bn: 'pH স্কেল লগারিদমিক — pH এক ধাপ কমলে [H+] ঘনমাত্রা দশ গুণ বেড়ে যায়। pOH = ১৪ − pH সম্পর্কটি ২৫°C তাপমাত্রার জন্য; অন্য তাপমাত্রায় যোগফল সামান্য বদলায়। খুব ঘন দ্রবণে pH শূন্যের নিচে বা ১৪-এর ওপরেও যেতে পারে।',
        en: 'The pH scale is logarithmic — each step down in pH means ten times the [H+] concentration. The relation pOH = 14 − pH holds at 25 °C; at other temperatures the sum shifts slightly. Very concentrated solutions can have pH below 0 or above 14.',
      },
      copyText: `pH ${fmt(ph)}, pOH ${fmt(poh)} (at 25 °C), [H+] = ${formatConcentration(hydrogen)}, ${kind.en}.`,
    };
  },
};
