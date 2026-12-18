// Eduvelto — Solar Panel Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Panels = ceil(daily kWh ÷ peak sun hours × 1000 ÷ panel watts).
// Bangladesh averages about 4.5–5.5 kWh/m²/day of solar irradiance
// (about 4.5 peak sun hours as a yearly planning figure; ERA5-Land
// 2016–2025 average 4.51). This is a planning estimate — shade, roof
// angle and panel losses change the real output.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const solarPanelCalculatorSpec: GeneratedToolSpec = {
  slug: 'solar-panel-calculator',
  category: 'utility',
  titleBn: 'সোলার প্যানেল ক্যালকুলেটর',
  titleEn: 'Solar Panel Calculator',
  descriptionBn: 'দৈনিক বিদ্যুতের চাহিদা, সূর্যের আলোর ঘণ্টা ও প্রতিটি প্যানেলের ওয়াট থেকে কত প্যানেল লাগবে, হিসাব করুন।',
  descriptionEn: 'Work out how many solar panels your daily energy need takes, from peak sun hours and each panel’s wattage.',
  crumbBn: 'সোলার প্যানেল',
  crumbEn: 'Solar Panels',
  relatedSlugs: ['electricity-bill-calculator', 'energy-converter', 'power-converter'],
  icon: 'sunrise',
  keywords: [
    'solar panel calculator', 'how many solar panels do i need', 'solar system size calculator',
    'peak sun hours Bangladesh', 'সোলার প্যানেল ক্যালকুলেটর', 'কত সোলার প্যানেল লাগবে',
  ],
  sourceNote: {
    bn: 'সূর্যের আলো: বাংলাদেশে বছরে গড়ে প্রায় ৪.৫–৫.৫ কিলোওয়াট-ঘণ্টা/বর্গমিটার/দিন (ইআরএ৫-ল্যান্ড ২০১৬–২০২৫ গড় ৪.৫১) (ডিসেম্বর ২০২৬)।',
    en: 'Sun hours: Bangladesh averages about 4.5–5.5 kWh/m²/day (ERA5-Land 2016–2025 average 4.51) (December 2026).',
  },
  fields: [
    {
      key: 'dailyKwh',
      kind: 'number',
      label: { bn: 'দৈনিক বিদ্যুৎ চাহিদা (kWh)', en: 'Daily energy need (kWh)' },
      min: 0,
      max: 100000,
      step: 0.1,
      defaultValue: 10,
      hint: { bn: 'মাসিক ইউনিট ÷ ৩০।', en: 'Monthly units ÷ 30.' },
    },
    {
      key: 'sunHours',
      kind: 'number',
      label: { bn: 'পিক সূর্য-ঘণ্টা (প্রতিদিন)', en: 'Peak sun hours (per day)' },
      min: 0,
      max: 24,
      step: 0.1,
      defaultValue: 4.5,
    },
    {
      key: 'panelWatts',
      kind: 'number',
      label: { bn: 'একটি প্যানেলের ওয়াট', en: 'Watts per panel' },
      min: 0,
      max: 2000,
      step: 10,
      defaultValue: 400,
    },
  ],
  example: { inputs: { dailyKwh: 10, sunHours: 4.5, panelWatts: 400 }, headline: '6টি প্যানেল' },
  compute: (inputs) => {
    const dailyKwh = num(inputs.dailyKwh);
    const sunHours = num(inputs.sunHours);
    const panelWatts = num(inputs.panelWatts);
    // Declared field bounds enforced here too: 1e308 kWh/day is not
    // a real load and used to return an absurd panel count (fix5).
    if (
      ![dailyKwh, sunHours, panelWatts].every((v) => Number.isFinite(v) && v > 0) ||
      dailyKwh > 100000 || sunHours > 24 || panelWatts > 2000
    ) {
      return {
        ok: false,
        error: {
          bn: 'চাহিদা সর্বোচ্চ ১,০০,০০০ kWh, সূর্য-ঘণ্টা সর্বোচ্চ ২৪ ও প্যানেল সর্বোচ্চ ২,০০০ ওয়াট হতে হবে।',
          en: 'The need must be at most 100,000 kWh a day, sun hours at most 24, and one panel at most 2,000 watts.',
        },
      };
    }
    const kwNeeded = dailyKwh / sunHours;
    // Relative-epsilon ceil (depth21C): an exact fit such as
    // 2.7 kWh ÷ 4.5 h with 300 W panels computes as
    // 2.0000000000000004 and used to demand a third panel.
    // (1000 / panelWatts) also avoids overflow at huge wattages.
    const panels = Math.ceil(kwNeeded * (1000 / panelWatts) * (1 - 1e-12));
    const totalKw = (panels / 1000) * panelWatts; // order avoids overflow at huge wattages
    if (!Number.isFinite(kwNeeded) || !Number.isFinite(panels) || !Number.isFinite(totalKw)) {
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
      headline: `${fmt(panels)}টি প্যানেল`,
      headlineLabel: { bn: 'প্যানেল লাগবে', en: 'Panels needed' },
      tiles: [
        { label: { bn: 'দরকারি ক্ষমতা', en: 'System size needed' }, value: `${fmt(kwNeeded)} kW` },
        { label: { bn: 'মোট ক্ষমতা', en: 'Total capacity' }, value: `${fmt(totalKw)} kW` },
        { label: { bn: 'দৈনিক চাহিদা', en: 'Daily need' }, value: `${fmt(dailyKwh)} kWh` },
      ],
      note: {
        bn: 'বর্ষায় সূর্যের আলো কমে, তাই এটি বছরের গড় হিসাব। ছায়া, ছাদের কোণ ও লোকসান আসল উৎপাদন বদলে দিতে পারে।',
        en: 'This is a yearly-average estimate; monsoon sun is weaker. Shade, roof angle and losses change real output.',
      },
      copyText: `Solar panels: ${fmt(dailyKwh)} kWh/day ÷ ${fmt(sunHours)} sun hours = ${fmt(kwNeeded)} kW → ${fmt(panels)} × ${fmt(panelWatts)} W panels`,
    };
  },
};
