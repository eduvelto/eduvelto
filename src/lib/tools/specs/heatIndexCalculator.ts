// Eduvelto — Heat Index Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// How hot humid heat really feels, from the US National Weather Service
// Rothfusz regression (1990, NWS Technical Attachment SR 90-23).
// Inputs are metric (temperature in °C, relative humidity in %); the
// Fahrenheit-based regression runs after conversion, with the NWS
// high-humidity adjustment, and the result is shown in both °C and °F.
// Outside the rated range (below 26.7 °C, or humidity below 40%) it
// refuses honestly instead of extrapolating.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth19C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth19C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const heatIndexCalculatorSpec: GeneratedToolSpec = {
  slug: 'heat-index-calculator',
  category: 'utility',
  titleBn: 'হিট ইনডেক্স ক্যালকুলেটর',
  titleEn: 'Heat Index Calculator',
  descriptionBn: 'গরমে আর্দ্রতার কারণে আসলে কতটা গরম লাগবে, তাপমাত্রা ও আপেক্ষিক আর্দ্রতা দিয়ে তা হিসাব করুন।',
  descriptionEn: 'Work out how hot it really feels in humid heat, from the temperature and relative humidity.',
  crumbBn: 'হিট ইনডেক্স',
  crumbEn: 'Heat Index',
  relatedSlugs: ['temperature-converter', 'weather', 'water-intake-calculator'],
  icon: 'flame',
  keywords: [
    'heat index calculator', 'feels like temperature heat', 'heat index formula',
    'হিট ইনডেক্স ক্যালকুলেটর', 'গরমে কেমন লাগবে', 'apparent temperature calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: NWS-এর রথফাস রিগ্রেশন (Rothfusz 1990, NWS Technical Attachment SR 90-23); প্রযোজ্য তাপমাত্রা ২৬.৭°সে বা বেশি এবং আর্দ্রতা ৪০% বা বেশি (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the NWS Rothfusz regression (Rothfusz 1990, NWS Technical Attachment SR 90-23); applies at 26.7 °C or above with humidity of 40% or more (December 2026).',
  },
  fields: [
    {
      key: 'tempC',
      kind: 'number',
      label: { bn: 'বাতাসের তাপমাত্রা (°সে)', en: 'Air temperature (°C)' },
      min: 20,
      max: 50,
      step: 0.1,
      defaultValue: 32,
    },
    {
      key: 'humidity',
      kind: 'number',
      label: { bn: 'আপেক্ষিক আর্দ্রতা (%)', en: 'Relative humidity (%)' },
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 70,
    },
  ],
  example: { inputs: { tempC: 32, humidity: 70 }, headline: '40.41°C' },
  compute: (inputs) => {
    const tempC = num(inputs.tempC);
    const rh = num(inputs.humidity);
    if (!Number.isFinite(tempC) || !Number.isFinite(rh) || tempC > 50 || rh < 0 || rh > 100) {
      return {
        ok: false,
        error: {
          bn: 'তাপমাত্রা ও আর্দ্রতা ঠিকভাবে বসান।',
          en: 'Enter the temperature and humidity correctly.',
        },
      };
    }
    const t = (tempC * 9) / 5 + 32;
    if (t < 80) {
      return {
        ok: false,
        error: {
          bn: 'হিট ইনডেক্সের সূত্র শুধু ২৬.৭°সে (৮০°ফা) বা তার বেশি তাপমাত্রায় প্রযোজ্য — এর কম তাপমাত্রায় গরমের অনুভূতি আলাদা করে হিসাব করা হয় না।',
          en: 'The heat index formula only applies at 26.7 °C (80 °F) or above — below that, the feels-like heat is not calculated separately.',
        },
      };
    }
    if (rh < 40) {
      return {
        ok: false,
        error: {
          bn: 'আপেক্ষিক আর্দ্রতা কমপক্ষে ৪০% হতে হবে — এর কম আর্দ্রতায় হিট ইনডেক্সের সূত্র প্রযোজ্য নয়।',
          en: 'Relative humidity must be at least 40% — the heat index formula does not apply below that.',
        },
      };
    }
    let hi =
      -42.379 +
      2.04901523 * t +
      10.14333127 * rh -
      0.22475541 * t * rh -
      0.00683783 * t * t -
      0.05481717 * rh * rh +
      0.00122874 * t * t * rh +
      0.00085282 * t * rh * rh -
      0.00000199 * t * t * rh * rh;
    // NWS high-humidity adjustment: RH > 85% and 80 °F <= T <= 87 °F.
    if (rh > 85 && t >= 80 && t <= 87) {
      hi += ((rh - 85) / 10) * ((87 - t) / 5);
    }
    const hiC = ((hi - 32) * 5) / 9;
    if (!Number.isFinite(hi) || !Number.isFinite(hiC)) {
      return {
        ok: false,
        error: {
          bn: 'তাপমাত্রা ও আর্দ্রতা ঠিকভাবে বসান।',
          en: 'Enter the temperature and humidity correctly.',
        },
      };
    }
    // Near the rated edge the regression can sit a fraction below the air
    // temperature; never phrase that as "hotter" (depth19C).
    const feelsDiff = hiC - tempC;
    const category =
      hi < 90
        ? { bn: 'সতর্কতা', en: 'Caution' }
        : hi < 105
          ? { bn: 'চরম সতর্কতা', en: 'Extreme Caution' }
          : hi < 130
            ? { bn: 'বিপদ', en: 'Danger' }
            : { bn: 'চরম বিপদ', en: 'Extreme Danger' };
    return {
      ok: true,
      headline: `${fmt(hiC)}°C`,
      headlineLabel: { bn: 'হিট ইনডেক্স (অনুভূত তাপমাত্রা)', en: 'Heat index (feels-like temperature)' },
      tiles: [
        { label: { bn: 'হিট ইনডেক্স (°ফা)', en: 'Heat index (°F)' }, value: `${fmt(hi)}°F` },
        { label: { bn: 'বাতাসের তাপমাত্রা', en: 'Air temperature' }, value: `${fmt(tempC)}°C` },
        { label: { bn: 'আপেক্ষিক আর্দ্রতা', en: 'Relative humidity' }, value: `${fmt(rh)}%` },
        { label: { bn: 'সতর্কতার মাত্রা', en: 'Danger level' }, value: `${category.bn} / ${category.en}` },
      ],
      note:
        feelsDiff >= 0.005
          ? {
              bn: `আর্দ্রতার কারণে ${fmt(feelsDiff)}°সে বেশি গরম অনুভূত হচ্ছে — NWS মাত্রা: ${category.bn}। ছায়া ও হালকা বাতাসের হিসাব; রোদে আরও গরম লাগতে পারে।`,
              en: `Humidity makes it feel ${fmt(feelsDiff)} °C hotter than the air temperature — NWS level: ${category.en}. Calculated for shade and light wind; full sun feels hotter.`,
            }
          : {
              bn: `অনুভূত তাপমাত্রা আসল তাপমাত্রার প্রায় সমান — NWS মাত্রা: ${category.bn}। ছায়া ও হালকা বাতাসের হিসাব; রোদে আরও গরম লাগতে পারে।`,
              en: `It feels about the same as the air temperature — NWS level: ${category.en}. Calculated for shade and light wind; full sun feels hotter.`,
            },
      copyText: `Heat index at ${fmt(tempC)}°C and ${fmt(rh)}% humidity = ${fmt(hiC)}°C (${fmt(hi)}°F), ${category.en}`,
    };
  },
};
