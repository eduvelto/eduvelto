// Eduvelto — Dew Point Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// The temperature air must cool to before dew forms, from the Magnus
// formula (a = 17.27, b = 237.7 °C) — the standard meteorological
// approximation, accurate to a fraction of a degree for everyday air.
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

export const dewPointCalculatorSpec: GeneratedToolSpec = {
  slug: 'dew-point-calculator',
  category: 'utility',
  titleBn: 'শিশিরাঙ্ক ক্যালকুলেটর',
  titleEn: 'Dew Point Calculator',
  descriptionBn: 'বাতাসের তাপমাত্রা ও আপেক্ষিক আর্দ্রতা থেকে শিশিরাঙ্ক বের করুন — কখন শিশির বা ঘাম জমবে জানুন।',
  descriptionEn: 'Find the dew point from air temperature and relative humidity, and see when dew will form.',
  crumbBn: 'শিশিরাঙ্ক',
  crumbEn: 'Dew Point',
  relatedSlugs: ['temperature-converter', 'weather', 'water-intake-calculator'],
  icon: 'droplet',
  keywords: [
    'dew point calculator', 'dew point formula', 'dew point from temperature humidity',
    'শিশিরাঙ্ক ক্যালকুলেটর', 'শিশিরাঙ্ক হিসাব', 'dew point temperature',
  ],
  sourceNote: {
    bn: 'সূত্র: ম্যাগনাস সূত্র (a = ১৭.২৭, b = ২৩৭.৭°সে) — আবহাওয়াবিদ্যায় বহুল ব্যবহৃত আসন্ন মান (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the Magnus formula (a = 17.27, b = 237.7 °C), the widely used meteorological approximation (December 2026).',
  },
  fields: [
    {
      key: 'tempC',
      kind: 'number',
      label: { bn: 'বাতাসের তাপমাত্রা (°সে)', en: 'Air temperature (°C)' },
      min: -40,
      max: 60,
      step: 0.1,
      defaultValue: 25,
    },
    {
      key: 'humidity',
      kind: 'number',
      label: { bn: 'আপেক্ষিক আর্দ্রতা (%)', en: 'Relative humidity (%)' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 60,
    },
  ],
  example: { inputs: { tempC: 25, humidity: 60 }, headline: '16.68°C' },
  compute: (inputs) => {
    const tempC = num(inputs.tempC);
    const rh = num(inputs.humidity);
    // Humidity floor is 1% as the field, error text and guide all state (depth18C).
    if (!Number.isFinite(tempC) || !Number.isFinite(rh) || tempC < -40 || tempC > 60 || rh < 1 || rh > 100) {
      return {
        ok: false,
        error: {
          bn: 'তাপমাত্রা ও আর্দ্রতা ঠিকভাবে বসান — আর্দ্রতা ১% থেকে ১০০%-এর মধ্যে হতে হবে।',
          en: 'Enter the temperature and humidity correctly — humidity must be between 1% and 100%.',
        },
      };
    }
    const a = 17.27;
    const b = 237.7;
    const alpha = (a * tempC) / (b + tempC) + Math.log(rh / 100);
    const tdC = (b * alpha) / (a - alpha);
    const tdF = (tdC * 9) / 5 + 32;
    return {
      ok: true,
      headline: `${fmt(tdC)}°C`,
      headlineLabel: { bn: 'শিশিরাঙ্ক', en: 'Dew point' },
      tiles: [
        { label: { bn: 'শিশিরাঙ্ক (°ফা)', en: 'Dew point (°F)' }, value: `${fmt(tdF)}°F` },
        { label: { bn: 'বাতাসের তাপমাত্রা', en: 'Air temperature' }, value: `${fmt(tempC)}°C` },
        { label: { bn: 'তাপমাত্রার পার্থক্য', en: 'Temperature spread' }, value: `${fmt(tempC - tdC)}°C` },
      ],
      note: {
        bn: `বাতাস ${fmt(tempC - tdC)}°সে ঠান্ডা হলে শিশির জমতে শুরু করবে। সূত্র: ম্যাগনাস — α = (17.27·T) ÷ (237.7 + T) + ln(RH ÷ 100), শিশিরাঙ্ক = (237.7·α) ÷ (17.27 − α)।`,
        en: `Dew will start to form if the air cools by ${fmt(tempC - tdC)} °C. Formula: Magnus — α = (17.27·T) ÷ (237.7 + T) + ln(RH ÷ 100), dew point = (237.7·α) ÷ (17.27 − α).`,
      },
      copyText: `Dew point at ${fmt(tempC)}°C and ${fmt(rh)}% humidity = ${fmt(tdC)}°C (${fmt(tdF)}°F)`,
    };
  },
};
