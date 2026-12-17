// Eduvelto — Plaster Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Standard plaster estimation: dry volume = area × thickness × 1.33.
// For a 1:4 cement:sand mix, cement volume = dry volume × 1/5 and
// sand volume = dry volume × 4/5; cement bags = cement volume / 1.25
// cu ft per bag. The 1.33 factor covers the dry-volume conversion;
// wastage is not included.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits, parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20C).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const plasterCalculatorSpec: GeneratedToolSpec = {
  slug: 'plaster-calculator',
  category: 'utility',
  titleBn: 'প্লাস্টার ক্যালকুলেটর',
  titleEn: 'Plaster Calculator',
  descriptionBn: 'দেয়ালের ক্ষেত্রফল, পুরুত্ব ও মিশ্রণ বসিয়ে সিমেন্ট ও বালুর পরিমাণ বের করুন।',
  descriptionEn: 'Enter the wall area, thickness and mix ratio to work out the cement bags and sand needed.',
  crumbBn: 'প্লাস্টার',
  crumbEn: 'Plaster',
  relatedSlugs: ['concrete-calculator', 'brick-calculator', 'paint-needed-calculator'],
  icon: 'palette',
  keywords: [
    'plaster calculator', 'cement sand calculator plaster', 'plaster quantity calculation',
    'প্লাস্টার ক্যালকুলেটর', 'প্লাস্টারের সিমেন্ট বালু হিসাব',
  ],
  sourceNote: {
    bn: 'উৎস: প্রচলিত প্লাস্টার হিসাব পদ্ধতি — শুষ্ক আয়তন = ক্ষেত্রফল × পুরুত্ব × ১.৩৩; সিমেন্ট:বালু ১:৪; প্রতি ব্যাগ সিমেন্ট ১.২৫ ঘনফুট।',
    en: 'Source: standard plaster estimation method — dry volume = area × thickness × 1.33; cement:sand 1:4; one cement bag = 1.25 cu ft.',
  },
  fields: [
    {
      key: 'wallAreaSqFt',
      kind: 'number',
      label: { bn: 'দেয়ালের ক্ষেত্রফল (বর্গফুট)', en: 'Wall area (sq ft)' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 100,
    },
    {
      key: 'thicknessMm',
      kind: 'select',
      label: { bn: 'প্লাস্টারের পুরুত্ব', en: 'Plaster thickness' },
      options: [
        { value: '12', label: { bn: '১২ মিমি', en: '12 mm' } },
        { value: '20', label: { bn: '২০ মিমি', en: '20 mm' } },
        { value: '25', label: { bn: '২৫ মিমি', en: '25 mm' } },
      ],
    },
    {
      key: 'mixRatio',
      kind: 'select',
      label: { bn: 'মিশ্রণের অনুপাত (সিমেন্ট:বালু)', en: 'Mix ratio (cement:sand)' },
      options: [
        { value: '1:4', label: { bn: '১:৪', en: '1:4' } },
        { value: '1:5', label: { bn: '১:৫', en: '1:5' } },
        { value: '1:6', label: { bn: '১:৬', en: '1:6' } },
      ],
    },
  ],
  example: { inputs: { wallAreaSqFt: 100, thicknessMm: '12', mixRatio: '1:4' }, headline: '0.84' },
  compute: (inputs) => {
    const area = num(inputs.wallAreaSqFt);
    const thickness = num(inputs.thicknessMm);
    const mix = typeof inputs.mixRatio === 'string' ? normalizeBanglaDigits(inputs.mixRatio.trim()) : '';
    const parts = mix.split(':').map(Number);
    if (!Number.isFinite(area) || !Number.isFinite(thickness) || !['1:4', '1:5', '1:6'].includes(mix)) {
      return {
        ok: false,
        error: {
          bn: 'ক্ষেত্রফল, পুরুত্ব ও মিশ্রণের অনুপাত ঠিকভাবে বসান।',
          en: 'Enter the wall area, thickness and mix ratio correctly.',
        },
      };
    }
    if (area < 1 || area > 100000 || ![12, 20, 25].includes(thickness)) {
      return {
        ok: false,
        error: {
          bn: 'ক্ষেত্রফল ১ থেকে ১,০০,০০০ বর্গফুটের মধ্যে হতে হবে এবং পুরুত্ব ১২, ২০ বা ২৫ মিমি বাছুন।',
          en: 'Area must be between 1 and 100,000 sq ft, and thickness must be 12, 20 or 25 mm.',
        },
      };
    }
    const wetCuFt = area * (thickness / 304.8);
    const dryCuFt = wetCuFt * 1.33;
    const totalParts = parts[0] + parts[1];
    const cementCuFt = (dryCuFt * parts[0]) / totalParts;
    const sandCuFt = (dryCuFt * parts[1]) / totalParts;
    const bags = cementCuFt / 1.25;
    // Whole bags to buy; epsilon guard so a float 1.0000000001 does
    // not force a second bag (depth20C).
    const wholeBags = Math.ceil(bags - Math.max(1e-9, bags * 1e-12));
    return {
      ok: true,
      headline: fmt(bags),
      headlineLabel: { bn: 'সিমেন্টের ব্যাগ', en: 'Cement bags' },
      tiles: [
        { label: { bn: 'সিমেন্টের ব্যাগ', en: 'Cement bags' }, value: fmt(bags) },
        { label: { bn: 'কিনতে হবে (পূর্ণ ব্যাগ)', en: 'Whole bags to buy' }, value: fmt(wholeBags) },
        { label: { bn: 'বালু', en: 'Sand' }, value: `${fmt(sandCuFt)} ঘনফুট` },
        { label: { bn: 'প্লাস্টারের আয়তন', en: 'Plaster volume' }, value: `${fmt(wetCuFt)} ঘনফুট` },
      ],
      note: {
        bn: '১.৩৩ হলো প্রচলিত শুষ্ক-আয়তন গুণক; অপচয় ধরা হয়নি — কাজের জন্য কিছুটা বাড়তি সিমেন্ট ও বালু রাখুন।',
        en: '1.33 is the standard dry-volume factor; wastage is not included — keep a little extra cement and sand for the work.',
      },
      copyText: `Plaster: ${fmt(area)} sq ft, ${fmt(thickness)} mm, ${mix} mix = ${fmt(bags)} cement bags, ${fmt(sandCuFt)} cu ft sand.`,
    };
  },
};
