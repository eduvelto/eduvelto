// Eduvelto — Solar Panel Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Panels = ceil(daily kWh ÷ peak sun hours × 1000 ÷ panel watts).
// Bangladesh averages about 4.5–5.5 kWh/m²/day of solar irradiance
// (about 4.5 peak sun hours as a yearly planning figure; ERA5-Land
// 2016–2025 average 4.51). This is a planning estimate — shade, roof
// angle and panel losses change the real output.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
      step: 0.1,
      defaultValue: 10,
      hint: { bn: 'মাসিক ইউনিট ÷ ৩০।', en: 'Monthly units ÷ 30.' },
    },
    {
      key: 'sunHours',
      kind: 'number',
      label: { bn: 'পিক সূর্য-ঘণ্টা (প্রতিদিন)', en: 'Peak sun hours (per day)' },
      min: 0,
      step: 0.1,
      defaultValue: 4.5,
    },
    {
      key: 'panelWatts',
      kind: 'number',
      label: { bn: 'একটি প্যানেলের ওয়াট', en: 'Watts per panel' },
      min: 0,
      step: 10,
      defaultValue: 400,
    },
  ],
  example: { inputs: { dailyKwh: 10, sunHours: 4.5, panelWatts: 400 }, headline: '6টি প্যানেল' },
  compute: (inputs) => {
    const dailyKwh = Number(inputs.dailyKwh);
    const sunHours = Number(inputs.sunHours);
    const panelWatts = Number(inputs.panelWatts);
    if (
      ![dailyKwh, sunHours, panelWatts].every((v) => Number.isFinite(v) && v > 0) || sunHours > 24
    ) {
      return {
        ok: false,
        error: {
          bn: 'চাহিদা, সূর্য-ঘণ্টা ও প্যানেলের ওয়াট ঠিকভাবে বসান।',
          en: 'Enter the energy need, sun hours and panel watts correctly.',
        },
      };
    }
    const kwNeeded = dailyKwh / sunHours;
    const panels = Math.ceil((kwNeeded * 1000) / panelWatts);
    const totalKw = (panels * panelWatts) / 1000;
    if (!Number.isFinite(panels) || !Number.isFinite(totalKw)) {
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
