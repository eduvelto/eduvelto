// Eduvelto — Wind Chill Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// How cold the wind makes it feel, from the US National Weather Service
// 2001 wind chill index. Inputs are metric (temperature in °C, wind in
// km/h); the Fahrenheit-based formula is applied after conversion, and
// the result is shown in both °C and °F. Outside the formula's rated
// range (above 10 °C, or wind below 4.8 km/h) it refuses honestly.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const windChillCalculatorSpec: GeneratedToolSpec = {
  slug: 'wind-chill-calculator',
  category: 'utility',
  titleBn: 'উইন্ড চিল ক্যালকুলেটর',
  titleEn: 'Wind Chill Calculator',
  descriptionBn: 'বাতাসের ঠান্ডায় আসলে কতটা ঠান্ডা অনুভূত হবে, তাপমাত্রা ও বাতাসের গতিবেগ দিয়ে তা হিসাব করুন।',
  descriptionEn: 'Work out how cold the wind makes it feel, from the air temperature and the wind speed.',
  crumbBn: 'উইন্ড চিল',
  crumbEn: 'Wind Chill',
  relatedSlugs: ['temperature-converter', 'weather', 'pace-speed-calculator'],
  icon: 'sunrise',
  keywords: [
    'wind chill calculator', 'feels like temperature calculator', 'wind chill formula',
    'উইন্ড চিল ক্যালকুলেটর', 'বাতাসের ঠান্ডা হিসাব', 'feels like temperature',
  ],
  sourceNote: {
    bn: 'সূত্র: যুক্তরাষ্ট্রের জাতীয় আবহাওয়া পরিষেবার (NWS) ২০০১ সালের উইন্ড চিল সূচক; প্রযোজ্য তাপমাত্রা ১০°সে বা কম এবং বাতাসের গতিবেগ ৪.৮ কিমি/ঘণ্টা বা বেশি (ডিসেম্বর ২০২৬)।',
    en: 'Formula: the US National Weather Service (NWS) 2001 wind chill index; applies at 10 °C or below with wind of 4.8 km/h or more (December 2026).',
  },
  fields: [
    {
      key: 'tempC',
      kind: 'number',
      label: { bn: 'বাতাসের তাপমাত্রা (°সে)', en: 'Air temperature (°C)' },
      min: -50,
      max: 50,
      step: 0.1,
      defaultValue: 0,
    },
    {
      key: 'windKmh',
      kind: 'number',
      label: { bn: 'বাতাসের গতিবেগ (কিমি/ঘণ্টা)', en: 'Wind speed (km/h)' },
      min: 0,
      max: 300,
      step: 1,
      defaultValue: 20,
    },
  ],
  example: { inputs: { tempC: 0, windKmh: 20 }, headline: '-5.22°C' },
  compute: (inputs) => {
    const tempC = Number(inputs.tempC);
    const windKmh = Number(inputs.windKmh);
    if (!Number.isFinite(tempC) || !Number.isFinite(windKmh) || tempC < -50 || tempC > 50 || windKmh < 0 || windKmh > 300) {
      return {
        ok: false,
        error: {
          bn: 'তাপমাত্রা ও বাতাসের গতিবেগ ঠিকভাবে বসান।',
          en: 'Enter the temperature and wind speed correctly.',
        },
      };
    }
    const tempF = (tempC * 9) / 5 + 32;
    const windMph = windKmh / 1.609344;
    if (tempF > 50) {
      return {
        ok: false,
        error: {
          bn: 'উইন্ড চিলের সূত্র শুধু ১০°সে (৫০°ফা) বা তার কম তাপমাত্রায় প্রযোজ্য — এর বেশি তাপমাত্রায় বাতাস ঠান্ডা বাড়ায় না।',
          en: 'The wind chill formula only applies at 10 °C (50 °F) or below — above that, wind does not make it feel colder.',
        },
      };
    }
    if (windMph < 3) {
      return {
        ok: false,
        error: {
          bn: 'বাতাসের গতিবেগ কমপক্ষে ৪.৮ কিমি/ঘণ্টা (৩ মাইল/ঘণ্টা) হতে হবে — এর কম বাতাসে উইন্ড চিল হিসাব করা হয় না।',
          en: 'Wind speed must be at least 4.8 km/h (3 mph) — wind chill is not calculated for lighter winds.',
        },
      };
    }
    const vPow = Math.pow(windMph, 0.16);
    const wcF = 35.74 + 0.6215 * tempF - 35.75 * vPow + 0.4275 * tempF * vPow;
    const wcC = ((wcF - 32) * 5) / 9;
    return {
      ok: true,
      headline: `${fmt(wcC)}°C`,
      headlineLabel: { bn: 'উইন্ড চিল (অনুভূত তাপমাত্রা)', en: 'Wind chill (feels-like temperature)' },
      tiles: [
        { label: { bn: 'উইন্ড চিল (°ফা)', en: 'Wind chill (°F)' }, value: `${fmt(wcF)}°F` },
        { label: { bn: 'বাতাসের তাপমাত্রা', en: 'Air temperature' }, value: `${fmt(tempC)}°C` },
        { label: { bn: 'বাতাসের গতিবেগ', en: 'Wind speed' }, value: `${fmt(windKmh)} km/h` },
      ],
      note: {
        bn: `বাতাসের কারণে ${fmt(tempC - wcC)}°সে বেশি ঠান্ডা অনুভূত হচ্ছে। সূত্র: NWS ২০০১ — 35.74 + 0.6215T − 35.75V^0.16 + 0.4275T·V^0.16 (T ফারেনহাইটে, V মাইল/ঘণ্টায়)।`,
        en: `The wind makes it feel ${fmt(tempC - wcC)} °C colder than the air temperature. Formula: NWS 2001 — 35.74 + 0.6215T − 35.75V^0.16 + 0.4275T·V^0.16 (T in °F, V in mph).`,
      },
      copyText: `Wind chill at ${fmt(tempC)}°C and ${fmt(windKmh)} km/h = ${fmt(wcC)}°C (${fmt(wcF)}°F)`,
    };
  },
};
