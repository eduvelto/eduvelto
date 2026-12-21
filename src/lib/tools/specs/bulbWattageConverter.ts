// Eduvelto — Bulb Wattage Converter (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Incandescent equivalence is the US DOE / ENERGY STAR table, interpolated
// linearly between the published pairs: (450 lm, 40 W), (800 lm, 60 W),
// (1100 lm, 75 W), (1600 lm, 100 W), (2600 lm, 150 W). CFL ≈ 65 lm/W
// (ENERGY STAR bare-lamp minimum) and LED ≈ 90 lm/W (FTC guidance: an
// 800-lumen bulb draws about 9 W). All figures are approximate — the
// package label governs.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

const INC_POINTS: Array<[number, number]> = [
  [0, 0],
  [450, 40],
  [800, 60],
  [1100, 75],
  [1600, 100],
  [2600, 150],
];

function incandescentWatts(lumens: number): number {
  for (let i = 1; i < INC_POINTS.length; i += 1) {
    const [l0, w0] = INC_POINTS[i - 1];
    const [l1, w1] = INC_POINTS[i];
    if (lumens <= l1) return w0 + ((lumens - l0) * (w1 - w0)) / (l1 - l0);
  }
  const [lLast, wLast] = INC_POINTS[INC_POINTS.length - 1];
  return wLast + (lumens - lLast) * 0.05;
}

export const bulbWattageConverterSpec: GeneratedToolSpec = {
  slug: 'bulb-wattage-converter',
  category: 'utility',
  titleBn: 'বাল্ব ওয়াটেজ কনভার্টার',
  titleEn: 'Bulb Wattage Converter',
  descriptionBn: 'লুমেন বসিয়ে ইনক্যান্ডেসেন্ট, সিএফএল ও এলইডি বাল্বের সমতুল্য ওয়াটেজ বের করুন।',
  descriptionEn: 'Enter lumens to find the equivalent wattage for incandescent, CFL and LED bulbs.',
  crumbBn: 'বাল্ব ওয়াটেজ',
  crumbEn: 'Bulb Wattage',
  relatedSlugs: ['electricity-bill-calculator', 'illuminance-converter', 'energy-converter'],
  icon: 'sunrise',
  keywords: [
    'lumens to watts', 'bulb wattage converter', 'led equivalent watts',
    'লুমেন থেকে ওয়াট', 'বাল্ব ওয়াটেজ কনভার্টার', 'এলইডি সমতুল্য ওয়াট',
  ],
  sourceNote: {
    bn: 'সমতুল্য তালিকা: US DOE / ENERGY STAR — ৪৫০ lm ≈ ৪০ W, ৮০০ lm ≈ ৬০ W, ১,১০০ lm ≈ ৭৫ W, ১,৬০০ lm ≈ ১০০ W; CFL ≈ ৬৫ lm/W, LED ≈ ৯০ lm/W (ডিসেম্বর ২০২৬)।',
    en: 'Equivalence table: US DOE / ENERGY STAR — 450 lm ≈ 40 W, 800 lm ≈ 60 W, 1,100 lm ≈ 75 W, 1,600 lm ≈ 100 W; CFL ≈ 65 lm/W, LED ≈ 90 lm/W (December 2026).',
  },
  fields: [
    {
      key: 'lumens',
      kind: 'number',
      label: { bn: 'উজ্জ্বলতা (লুমেন)', en: 'Brightness (lumens)' },
      min: 1,
      max: 10000,
      step: 10,
      defaultValue: 800,
    },
    {
      key: 'type',
      kind: 'select',
      label: { bn: 'বাল্বের ধরন', en: 'Bulb type' },
      options: [
        { value: 'incandescent', label: { bn: 'ইনক্যান্ডেসেন্ট', en: 'Incandescent' } },
        { value: 'cfl', label: { bn: 'সিএফএল (CFL)', en: 'CFL' } },
        { value: 'led', label: { bn: 'এলইডি (LED)', en: 'LED' } },
      ],
    },
  ],
  example: { inputs: { lumens: 800, type: 'incandescent' }, headline: '60 W' },
  compute: (inputs) => {
    const lumens = num(inputs.lumens);
    const type = typeof inputs.type === 'string' ? inputs.type : '';
    if (!Number.isFinite(lumens) || !['incandescent', 'cfl', 'led'].includes(type)) {
      return {
        ok: false,
        error: {
          bn: 'লুমেন ও বাল্বের ধরন ঠিকভাবে বসান।',
          en: 'Enter the lumens and bulb type correctly.',
        },
      };
    }
    if (lumens < 1 || lumens > 10000) {
      return {
        ok: false,
        error: {
          bn: 'লুমেন ১ থেকে ১০,০০০-এর মধ্যে হতে হবে।',
          en: 'Lumens must be between 1 and 10,000.',
        },
      };
    }
    const inc = incandescentWatts(lumens);
    const cfl = lumens / 65;
    const led = lumens / 90;
    const chosen = type === 'incandescent' ? inc : type === 'cfl' ? cfl : led;
    const typeBn = type === 'incandescent' ? 'ইনক্যান্ডেসেন্ট' : type === 'cfl' ? 'সিএফএল' : 'এলইডি';
    const typeEn = type === 'incandescent' ? 'Incandescent' : type === 'cfl' ? 'CFL' : 'LED';
    return {
      ok: true,
      headline: `${fmt(chosen)} W`,
      headlineLabel: { bn: `${typeBn} সমতুল্য ওয়াটেজ`, en: `${typeEn} equivalent wattage` },
      tiles: [
        { label: { bn: 'ইনক্যান্ডেসেন্ট', en: 'Incandescent' }, value: `${fmt(inc)} W` },
        { label: { bn: 'সিএফএল', en: 'CFL' }, value: `${fmt(cfl)} W` },
        { label: { bn: 'এলইডি', en: 'LED' }, value: `${fmt(led)} W` },
      ],
      note: {
        bn: 'এই মানগুলো আনুমানিক — আসল ওয়াটেজ বাল্বভেদে বদলায়। বাল্ব কিনতে লুমেন দেখুন, ওয়াট নয়; সঠিক মান প্যাকেটের লেবেলে থাকে।',
        en: 'These figures are approximate and vary by bulb. Shop by lumens, not watts; the exact wattage is on the packet label.',
      },
      copyText: `${fmt(lumens)} lumens ≈ ${fmt(inc)} W incandescent, ${fmt(cfl)} W CFL, ${fmt(led)} W LED`,
    };
  },
};
