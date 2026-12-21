// Eduvelto — Concrete Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Wet volume = length × width × thickness. Dry volume = wet × 1.54 (the
// usual site factor; range about 1.50–1.57). Each material takes its
// ratio share of the dry volume; cement mass uses 1440 kg/m³ (IS 875
// Part 1) and 50 kg bags. Nominal mixes: 1:2:4 ≈ M15, 1:1.5:3 ≈ M20,
// 1:3:6 ≈ M10. Planning estimate only — structural work needs an
// approved mix design.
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

const MIXES: Record<string, { c: number; s: number; a: number; label: string }> = {
  '1:2:4': { c: 1, s: 2, a: 4, label: 'M15' },
  '1:1.5:3': { c: 1, s: 1.5, a: 3, label: 'M20' },
  '1:3:6': { c: 1, s: 3, a: 6, label: 'M10' },
};

export const concreteCalculatorSpec: GeneratedToolSpec = {
  slug: 'concrete-calculator',
  category: 'utility',
  titleBn: 'কংক্রিট ক্যালকুলেটর',
  titleEn: 'Concrete Calculator',
  descriptionBn: 'স্ল্যাবের মাপ ও মিশ্রণের অনুপাত থেকে সিমেন্টের বস্তা, বালি ও খোয়া কত লাগবে, হিসাব করুন।',
  descriptionEn: 'Work out cement bags, sand and aggregate for a slab from its size and mix ratio, using the standard dry-volume factor.',
  crumbBn: 'কংক্রিট',
  crumbEn: 'Concrete',
  relatedSlugs: ['volume-calculator', 'area-calculator', 'length-converter'],
  icon: 'home',
  keywords: [
    'concrete calculator', 'cement sand aggregate calculator', 'concrete mix ratio 1:2:4',
    'how many cement bags per cubic metre', 'কংক্রিট ক্যালকুলেটর', 'সিমেন্ট বালি খোয়া হিসাব',
  ],
  sourceNote: {
    bn: 'সূত্র: শুষ্ক আয়তন গুণক ১.৫৪ ও সিমেন্টের ঘনত্ব ১৪৪০ কেজি/ঘনমিটার (আইএস ৮৭৫) — সাধারণ সাইট হিসাব (ডিসেম্বর ২০২৬)। কাঠামোর কাজে অনুমোদিত মিশ্রণ লাগবে।',
    en: 'Formula: dry-volume factor 1.54 and cement density 1440 kg/m³ (IS 875) — usual site practice (December 2026). Structural work needs an approved mix.',
  },
  fields: [
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'দৈর্ঘ্য (মিটার)', en: 'Length (m)' },
      min: 0,
      step: 0.1,
      defaultValue: 3,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'প্রস্থ (মিটার)', en: 'Width (m)' },
      min: 0,
      step: 0.1,
      defaultValue: 2,
    },
    {
      key: 'thickness',
      kind: 'number',
      label: { bn: 'পুরুত্ব (সেমি)', en: 'Thickness (cm)' },
      min: 0,
      step: 1,
      defaultValue: 10,
    },
    {
      key: 'mix',
      kind: 'select',
      label: { bn: 'মিশ্রণের অনুপাত (সিমেন্ট : বালি : খোয়া)', en: 'Mix ratio (cement : sand : aggregate)' },
      options: [
        { value: '1:2:4', label: { bn: '১ : ২ : ৪ (M15)', en: '1 : 2 : 4 (M15)' } },
        { value: '1:1.5:3', label: { bn: '১ : ১.৫ : ৩ (M20)', en: '1 : 1.5 : 3 (M20)' } },
        { value: '1:3:6', label: { bn: '১ : ৩ : ৬ (M10)', en: '1 : 3 : 6 (M10)' } },
      ],
    },
  ],
  example: { inputs: { length: 3, width: 2, thickness: 10, mix: '1:2:4' }, headline: '4 বস্তা' },
  compute: (inputs) => {
    const length = num(inputs.length);
    const width = num(inputs.width);
    const thickness = num(inputs.thickness);
    // Own keys only: 'toString' previously produced a NaN-bags headline (depth18C).
    const mixKey = typeof inputs.mix === 'string' ? inputs.mix : inputs.mix == null ? '1:2:4' : '';
    const mix = Object.prototype.hasOwnProperty.call(MIXES, mixKey) ? MIXES[mixKey] : undefined;
    if (
      ![length, width, thickness].every((v) => Number.isFinite(v) && v > 0) || !mix
      || length > 1000 || width > 1000 || thickness > 1000
    ) {
      return {
        ok: false,
        error: {
          bn: 'দৈর্ঘ্য, প্রস্থ ও পুরুত্ব ঠিকভাবে বসান।',
          en: 'Enter the length, width and thickness correctly.',
        },
      };
    }
    const wet = length * width * (thickness / 100);
    const dry = wet * 1.54;
    const totalParts = mix.c + mix.s + mix.a;
    const cementVol = (dry * mix.c) / totalParts;
    const sandVol = (dry * mix.s) / totalParts;
    const aggVol = (dry * mix.a) / totalParts;
    const cementKg = cementVol * 1440;
    // Epsilon: an exact whole-bag amount must not ceil up on float dust (depth18C).
    const bags = Math.ceil(cementKg / 50 - 1e-9);
    return {
      ok: true,
      headline: `${fmt(bags)} বস্তা`,
      headlineLabel: { bn: 'সিমেন্টের বস্তা (৫০ কেজি)', en: 'Cement bags (50 kg)' },
      tiles: [
        { label: { bn: 'ভেজা আয়তন', en: 'Wet volume' }, value: `${fmt(wet)} m³` },
        { label: { bn: 'সিমেন্ট', en: 'Cement' }, value: `${fmt(cementKg)} kg` },
        { label: { bn: 'বালি', en: 'Sand' }, value: `${fmt(sandVol)} m³` },
        { label: { bn: 'খোয়া', en: 'Aggregate' }, value: `${fmt(aggVol)} m³` },
      ],
      note: {
        bn: `শুষ্ক আয়তন ${fmt(dry)} ঘনমিটার (ভেজা × ১.৫৪)। বস্তা উপরের দিকে পূর্ণ সংখ্যায় নেওয়া হয়েছে। এটি পরিকল্পনার হিসাব মাত্র।`,
        en: `Dry volume ${fmt(dry)} m³ (wet × 1.54). Bags rounded up to whole bags. This is a planning estimate only.`,
      },
      copyText: `Concrete ${fmt(wet)} m³ (${mix.label}): ${fmt(bags)} bags cement, ${fmt(sandVol)} m³ sand, ${fmt(aggVol)} m³ aggregate`,
    };
  },
};
