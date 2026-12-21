// Eduvelto — Viscosity Converter (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Dynamic viscosity: 1 Pa·s = 1,000 mPa·s = 1,000 cP = 10 P exactly
// (1 cP = 1 mPa·s = 0.001 Pa·s; 1 P = 0.1 Pa·s). Kinematic units
// (cSt, m²/s) are deliberately excluded: converting to them needs density.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Number field value, also accepting Bangla-digit strings (১.৫). */
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Small non-zero results (0.1 cP = 0.0001 Pa·s) must not round
  // to a misleading "0" at two decimal places.
  if (n !== 0 && Math.abs(n) < 0.01) {
    return n.toLocaleString('en-US', { maximumSignificantDigits: 4 });
  }
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const TO_PA_S: Record<string, number> = { pas: 1, mpas: 0.001, cp: 0.001, p: 0.1 };
const LABEL: Record<string, string> = { pas: 'Pa·s', mpas: 'mPa·s', cp: 'cP', p: 'P' };

export const viscosityConverterSpec: GeneratedToolSpec = {
  slug: 'viscosity-converter',
  category: 'utility',
  titleBn: 'সান্দ্রতা কনভার্টার',
  titleEn: 'Viscosity Converter',
  descriptionBn: 'পাস্কাল-সেকেন্ড, সেন্টিপয়েজ, পয়েজ ও মিলিপাস্কাল-সেকেন্ডের মধ্যে সান্দ্রতা রূপান্তর করুন।',
  descriptionEn: 'Convert dynamic viscosity between pascal-seconds, centipoise, poise and millipascal-seconds.',
  crumbBn: 'সান্দ্রতা',
  crumbEn: 'Viscosity',
  relatedSlugs: ['density-converter', 'flow-rate-converter', 'unit-converter'],
  icon: 'gauge',
  keywords: [
    'viscosity converter', 'pascal second to centipoise', 'cp to pa s',
    'সান্দ্রতা কনভার্টার', 'পাস্কাল সেকেন্ড থেকে সেন্টিপয়েজ', 'সান্দ্রতা রূপান্তর',
  ],
  sourceNote: {
    bn: 'একক সংজ্ঞা: ১ Pa·s = ১,০০০ cP = ১০ P = ১,০০০ mPa·s; ১ cP = ১ mPa·s (ডিসেম্বর ২০২৬)।',
    en: 'Unit definitions: 1 Pa·s = 1,000 cP = 10 P = 1,000 mPa·s; 1 cP = 1 mPa·s (December 2026).',
  },
  fields: [
    {
      key: 'value',
      kind: 'number',
      label: { bn: 'সান্দ্রতার মান', en: 'Viscosity value' },
      min: 0,
      max: 1000000000,
      step: 0.001,
      defaultValue: 1,
    },
    {
      key: 'from',
      kind: 'select',
      label: { bn: 'কোন একক থেকে', en: 'From unit' },
      options: [
        { value: 'pas', label: { bn: 'পাস্কাল-সেকেন্ড (Pa·s)', en: 'Pascal-second (Pa·s)' } },
        { value: 'mpas', label: { bn: 'মিলিপাস্কাল-সেকেন্ড (mPa·s)', en: 'Millipascal-second (mPa·s)' } },
        { value: 'cp', label: { bn: 'সেন্টিপয়েজ (cP)', en: 'Centipoise (cP)' } },
        { value: 'p', label: { bn: 'পয়েজ (P)', en: 'Poise (P)' } },
      ],
    },
    {
      key: 'to',
      kind: 'select',
      label: { bn: 'কোন এককে', en: 'To unit' },
      options: [
        { value: 'cp', label: { bn: 'সেন্টিপয়েজ (cP)', en: 'Centipoise (cP)' } },
        { value: 'pas', label: { bn: 'পাস্কাল-সেকেন্ড (Pa·s)', en: 'Pascal-second (Pa·s)' } },
        { value: 'mpas', label: { bn: 'মিলিপাস্কাল-সেকেন্ড (mPa·s)', en: 'Millipascal-second (mPa·s)' } },
        { value: 'p', label: { bn: 'পয়েজ (P)', en: 'Poise (P)' } },
      ],
    },
  ],
  example: { inputs: { value: 1, from: 'pas', to: 'cp' }, headline: '1,000 cP' },
  compute: (inputs) => {
    const value = num(inputs.value);
    const from = String(inputs.from ?? '').trim().toLowerCase();
    const to = String(inputs.to ?? '').trim().toLowerCase();
    // hasOwnProperty, not `in`: 'constructor' in TO_PA_S is true via
    // the prototype chain and would produce a NaN headline.
    const isUnit = (u: string): boolean => Object.prototype.hasOwnProperty.call(TO_PA_S, u);
    if (!Number.isFinite(value) || !isUnit(from) || !isUnit(to)) {
      return {
        ok: false,
        error: {
          bn: 'সান্দ্রতার মান ও একক দুটো ঠিকভাবে বসান।',
          en: 'Enter the viscosity value and both units correctly.',
        },
      };
    }
    if (value < 0 || value > 1000000000) {
      return {
        ok: false,
        error: {
          bn: 'সান্দ্রতার মান ০ থেকে ১,০০০,০০০,০০০-এর মধ্যে হতে হবে।',
          en: 'The viscosity value must be between 0 and 1,000,000,000.',
        },
      };
    }
    const inPaS = value * TO_PA_S[from];
    const converted = inPaS / TO_PA_S[to];
    return {
      ok: true,
      headline: `${fmt(converted)} ${LABEL[to]}`,
      headlineLabel: { bn: 'রূপান্তরিত মান', en: 'Converted value' },
      tiles: [
        { label: { bn: 'পাস্কাল-সেকেন্ড', en: 'Pascal-seconds' }, value: `${fmt(inPaS)} Pa·s` },
        { label: { bn: 'মিলিপাস্কাল-সেকেন্ড', en: 'Millipascal-seconds' }, value: `${fmt(inPaS / 0.001)} mPa·s` },
        { label: { bn: 'সেন্টিপয়েজ', en: 'Centipoise' }, value: `${fmt(inPaS / 0.001)} cP` },
        { label: { bn: 'পয়েজ', en: 'Poise' }, value: `${fmt(inPaS / 0.1)} P` },
      ],
      note: {
        bn: 'এটি শুধু ডায়নামিক (গতিশীল) সান্দ্রতার রূপান্তর। কাইনেমেটিক সান্দ্রতা (cSt) পেতে ঘনত্ব দিয়ে ভাগ করতে হয়।',
        en: 'This converts dynamic viscosity only. Kinematic viscosity (cSt) needs the fluid density as well.',
      },
      copyText: `${fmt(value)} ${LABEL[from]} = ${fmt(converted)} ${LABEL[to]}`,
    };
  },
};
