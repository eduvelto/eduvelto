// Eduvelto — Battery Life Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Battery runtime from capacity, voltage, load and efficiency:
// energy (Wh) = capacity (mAh) × voltage (V) ÷ 1000;
// hours = energy × efficiency ÷ load (W).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1. */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Small runtimes/energies must not round to a fake 0
  // (e.g. 0.003145 h, 0.0037 Wh).
  const digits = n !== 0 && Math.abs(n) < 0.1 ? 4 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const batteryLifeCalculatorSpec: GeneratedToolSpec = {
  slug: 'battery-life-calculator',
  category: 'utility',
  titleBn: 'ব্যাটারি লাইফ ক্যালকুলেটর',
  titleEn: 'Battery Life Calculator',
  descriptionBn: 'ব্যাটারির ক্ষমতা, ভোল্টেজ, লোড ও দক্ষতা থেকে ব্যাটারি কতক্ষণ চলবে, তা হিসাব করুন।',
  descriptionEn: 'Work out how long a battery will last from its capacity, voltage, load and efficiency.',
  crumbBn: 'ব্যাটারি লাইফ',
  crumbEn: 'Battery Life',
  relatedSlugs: ['ups-backup-calculator', 'solar-panel-calculator', 'electricity-bill-calculator'],
  icon: 'gauge',
  keywords: [
    'battery life calculator', 'mah to hours calculator', 'battery runtime calculator',
    'ব্যাটারি লাইফ ক্যালকুলেটর', 'ব্যাটারি কতক্ষণ চলবে', 'mah to watt hour',
  ],
  sourceNote: {
    bn: 'সূত্র: শক্তি (Wh) = ক্ষমতা (mAh) × ভোল্টেজ ÷ ১,০০০; সময় = শক্তি × দক্ষতা ÷ লোড (ডিসেম্বর ২০২৬)।',
    en: 'Formula: energy (Wh) = capacity (mAh) × voltage ÷ 1,000; hours = energy × efficiency ÷ load (December 2026).',
  },
  fields: [
    {
      key: 'capacity',
      kind: 'number',
      label: { bn: 'ব্যাটারির ক্ষমতা (mAh)', en: 'Battery capacity (mAh)' },
      min: 0,
      max: 10000000,
      step: 1,
      defaultValue: 10000,
    },
    {
      key: 'voltage',
      kind: 'number',
      label: { bn: 'ভোল্টেজ (V)', en: 'Voltage (V)' },
      min: 0,
      max: 1000,
      step: 0.1,
      defaultValue: 3.7,
    },
    {
      key: 'load',
      kind: 'number',
      label: { bn: 'লোড (ওয়াট)', en: 'Load (watts)' },
      min: 0,
      max: 1000000,
      step: 0.1,
      defaultValue: 5,
    },
    {
      key: 'efficiency',
      kind: 'number',
      label: { bn: 'দক্ষতা (%)', en: 'Efficiency (%)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 85,
    },
  ],
  example: { inputs: { capacity: 10000, voltage: 3.7, load: 5, efficiency: 85 }, headline: '6.29 ঘণ্টা' },
  compute: (inputs) => {
    const capacity = num(inputs.capacity);
    const voltage = num(inputs.voltage);
    const load = num(inputs.load);
    const efficiency = num(inputs.efficiency);
    if (!Number.isFinite(capacity) || !Number.isFinite(voltage) || !Number.isFinite(load) || !Number.isFinite(efficiency)) {
      return {
        ok: false,
        error: {
          bn: 'চারটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all four numbers correctly.',
        },
      };
    }
    if (capacity <= 0 || capacity > 10000000 || voltage <= 0 || voltage > 1000) {
      return {
        ok: false,
        error: {
          bn: 'ক্ষমতা ০-এর বেশি ও ১,০০,০০,০০০ mAh-এর মধ্যে এবং ভোল্টেজ ০-এর বেশি ও ১,০০০ V-এর মধ্যে হতে হবে।',
          en: 'Capacity must be over 0 and up to 10,000,000 mAh, and voltage over 0 and up to 1,000 V.',
        },
      };
    }
    if (load < 0.001 || load > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'লোড ০-এর বেশি ও ১০,০০,০০০ ওয়াটের মধ্যে হতে হবে — লোড ছাড়া সময়ের হিসাবের মানে হয় না।',
          en: 'The load must be over 0 and up to 1,000,000 watts — with no load the runtime is not defined.',
        },
      };
    }
    if (efficiency < 1 || efficiency > 100) {
      return {
        ok: false,
        error: {
          bn: 'দক্ষতা ১ থেকে ১০০ শতাংশের মধ্যে হতে হবে।',
          en: 'Efficiency must be between 1 and 100 percent.',
        },
      };
    }
    const wh = (capacity * voltage) / 1000;
    const usableWh = (wh * efficiency) / 100;
    const hours = usableWh / load;
    return {
      ok: true,
      headline: `${fmt(hours)} ঘণ্টা`,
      headlineLabel: { bn: 'ব্যাটারি চলবে', en: 'Battery runtime' },
      tiles: [
        { label: { bn: 'মোট শক্তি', en: 'Total energy' }, value: `${fmt(wh)} Wh` },
        { label: { bn: 'ব্যবহারযোগ্য শক্তি', en: 'Usable energy' }, value: `${fmt(usableWh)} Wh` },
        { label: { bn: 'মিনিটে', en: 'In minutes' }, value: `${fmt(hours * 60)} মিনিট` },
      ],
      note: {
        bn: `দক্ষতা ১০০% হয় না — রূপান্তরে কিছু শক্তি তাপ হিসেবে নষ্ট হয়; এখানে আপনার দেওয়া ${fmt(efficiency)}% ধরা হয়েছে। আসল ব্যাটারিতে বয়স ও তাপমাত্রার প্রভাবও থাকে।`,
        en: `Efficiency is never 100% — some energy is lost as heat in conversion; this uses the ${fmt(efficiency)}% you entered. A real battery is also affected by age and temperature.`,
      },
      copyText: `Battery ${fmt(capacity)} mAh at ${fmt(voltage)} V, ${fmt(load)} W load, ${fmt(efficiency)}% efficiency = ${fmt(hours)} hours`,
    };
  },
};
