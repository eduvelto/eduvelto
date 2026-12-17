// Eduvelto — UPS Backup Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Runtime (hours) = voltage × Ah × depth of discharge × inverter
// efficiency ÷ load watts. Defaults: 50% depth of discharge — the safe
// limit for lead-acid batteries (lithium types allow 80–90%) — and 85%
// inverter efficiency. Real runtime runs shorter with battery age, heavy
// loads and temperature (BLUETTI / JSCalc runtime guides).
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const upsBackupCalculatorSpec: GeneratedToolSpec = {
  slug: 'ups-backup-calculator',
  category: 'utility',
  titleBn: 'ইউপিএস ব্যাকআপ ক্যালকুলেটর',
  titleEn: 'UPS Backup Calculator',
  descriptionBn: 'ব্যাটারির আকার, ডিসচার্জের গভীরতা ও ইনভার্টারের দক্ষতা থেকে ইউপিএস কতক্ষণ চলবে, হিসাব করুন।',
  descriptionEn: 'Work out how long a UPS battery will run your load, from battery size, depth of discharge and inverter efficiency.',
  crumbBn: 'ইউপিএস ব্যাকআপ',
  crumbEn: 'UPS Backup',
  relatedSlugs: ['electricity-bill-calculator', 'power-converter', 'energy-converter'],
  icon: 'bolt',
  keywords: [
    'ups backup calculator', 'ups battery backup time', 'inverter backup time calculator',
    'battery runtime hours formula', 'ইউপিএস ব্যাকআপ', 'ইউপিএস কতক্ষণ চলবে',
  ],
  sourceNote: {
    bn: 'সূত্র: ব্যাকআপ সময় = ভোল্ট × অ্যাম্পিয়ার-ঘণ্টা × ডিসচার্জের গভীরতা × দক্ষতা ÷ লোড (ব্লুয়েটি / জেএসক্যাল্ক নির্দেশিকা; ডিসেম্বর ২০২৬)। লেড-অ্যাসিডে নিরাপদ গভীরতা ৫০%, লিথিয়ামে ৮০–৯০%।',
    en: 'Formula: runtime = volts × amp-hours × depth of discharge × efficiency ÷ load (BLUETTI / JSCalc guides; December 2026). Safe depth is 50% for lead-acid, 80–90% for lithium.',
  },
  fields: [
    {
      key: 'voltage',
      kind: 'number',
      label: { bn: 'ব্যাটারির ভোল্টেজ (V)', en: 'Battery voltage (V)' },
      min: 0,
      step: 1,
      defaultValue: 12,
    },
    {
      key: 'capacityAh',
      kind: 'number',
      label: { bn: 'ব্যাটারির ক্ষমতা (Ah)', en: 'Battery capacity (Ah)' },
      min: 0,
      step: 1,
      defaultValue: 100,
    },
    {
      key: 'loadWatts',
      kind: 'number',
      label: { bn: 'লোড (ওয়াট)', en: 'Load (watts)' },
      min: 0,
      step: 1,
      defaultValue: 200,
    },
    {
      key: 'dod',
      kind: 'number',
      label: { bn: 'ডিসচার্জের গভীরতা (%)', en: 'Depth of discharge (%)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 50,
      hint: { bn: 'লেড-অ্যাসিড ৫০%, লিথিয়াম ৮০–৯০%।', en: 'Lead-acid 50%, lithium 80–90%.' },
    },
    {
      key: 'efficiency',
      kind: 'number',
      label: { bn: 'ইনভার্টারের দক্ষতা (%)', en: 'Inverter efficiency (%)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 85,
    },
  ],
  example: { inputs: { voltage: 12, capacityAh: 100, loadWatts: 200, dod: 50, efficiency: 85 }, headline: '2.55 ঘণ্টা' },
  compute: (inputs) => {
    const voltage = num(inputs.voltage);
    const capacityAh = num(inputs.capacityAh);
    const loadWatts = num(inputs.loadWatts);
    const dod = num(inputs.dod);
    const efficiency = num(inputs.efficiency);
    if (
      ![voltage, capacityAh, loadWatts, dod, efficiency].every((v) => Number.isFinite(v) && v > 0) ||
      dod < 1 || dod > 100 || efficiency < 1 || efficiency > 100
    ) {
      return {
        ok: false,
        error: {
          bn: 'সব মান ঠিকভাবে বসান (গভীরতা ও দক্ষতা ১–১০০%)।',
          en: 'Enter all values correctly (depth and efficiency 1–100%).',
        },
      };
    }
    const totalWh = voltage * capacityAh;
    const usableWh = totalWh * (dod / 100) * (efficiency / 100);
    const hours = usableWh / loadWatts;
    // Not rounded to a whole minute: a sub-minute backup must not
    // display as a fake 0 minutes (depth22B).
    const minutes = hours * 60;
    if (!Number.isFinite(hours) || !Number.isFinite(totalWh) || !Number.isFinite(usableWh)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(hours)} ঘণ্টা`,
      headlineLabel: { bn: 'ব্যাকআপ সময়', en: 'Backup time' },
      tiles: [
        { label: { bn: 'মোট শক্তি', en: 'Total energy' }, value: `${fmt(totalWh)} Wh` },
        { label: { bn: 'ব্যবহারযোগ্য শক্তি', en: 'Usable energy' }, value: `${fmt(usableWh)} Wh` },
        { label: { bn: 'মিনিটে', en: 'In minutes' }, value: `${fmt(minutes)} মিনিট` },
      ],
      note: {
        bn: 'এটি আদর্শ হিসাব। ব্যাটারি পুরোনো হলে, বেশি লোডে বা ঠান্ডায় আসল ব্যাকআপ কম হতে পারে।',
        en: 'This is an ideal estimate. Old batteries, heavy loads and cold weather shorten real backup time.',
      },
      copyText: `UPS backup: ${fmt(voltage)} V × ${fmt(capacityAh)} Ah × ${fmt(dod)}% × ${fmt(efficiency)}% ÷ ${fmt(loadWatts)} W = ${fmt(hours)} hours`,
    };
  },
};
