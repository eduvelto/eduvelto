// Eduvelto — Water Tank Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Cylinder: V = π × (d/2)² × h. Rectangular: V = L × W × H.
// 1 m³ = 1,000 litres. Days of supply = litres / daily usage.
// CORRECTION to the brief: the cylinder example (d 1 m, h 1.5 m) is
// π × 0.25 × 1.5 × 1000 = 1,178.1 L, not the rounded 1,178 L.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Cubic metres need more decimals: a small tank is 0.0008 m³, which
// fmt would show as a false "0 m³" beside a non-zero litre headline.
function fmtM3(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const waterTankCalculatorSpec: GeneratedToolSpec = {
  slug: 'water-tank-calculator',
  category: 'utility',
  titleBn: 'পানির ট্যাংক ক্যালকুলেটর',
  titleEn: 'Water Tank Calculator',
  descriptionBn: 'সিলিন্ডার বা আয়তাকার ট্যাংকের মাপ বসিয়ে ধারণক্ষমতা ও কত দিন চলবে, তা বের করুন।',
  descriptionEn: 'Enter a cylinder or rectangular tank’s size to find its capacity in litres and days of supply.',
  crumbBn: 'পানির ট্যাংক',
  crumbEn: 'Water Tank',
  relatedSlugs: ['water-intake-calculator', 'circle-calculator', 'area-calculator'],
  icon: 'droplet',
  keywords: [
    'water tank calculator', 'tank capacity litres', 'cylinder tank volume',
    'পানির ট্যাংক ক্যালকুলেটর', 'ট্যাংকের ধারণক্ষমতা', 'পানির ট্যাংক লিটার হিসাব',
  ],
  sourceNote: {
    bn: 'আয়তন: সিলিন্ডার πr²h, আয়তাকার L×W×H; ১ ঘনমিটার = ১,০০০ লিটার (ডিসেম্বর ২০২৬)।',
    en: 'Volume: cylinder πr²h, rectangular L×W×H; 1 m³ = 1,000 litres (December 2026).',
  },
  fields: [
    {
      key: 'shape',
      kind: 'select',
      label: { bn: 'ট্যাংকের আকৃতি', en: 'Tank shape' },
      options: [
        { value: 'cylinder', label: { bn: 'সিলিন্ডার (গোল)', en: 'Cylinder (round)' } },
        { value: 'rectangular', label: { bn: 'আয়তাকার (চৌকো)', en: 'Rectangular' } },
      ],
    },
    {
      key: 'diameter',
      kind: 'number',
      label: { bn: 'ব্যাস (মিটার) — সিলিন্ডারের জন্য', en: 'Diameter (m) — for cylinder' },
      min: 0.1,
      max: 20,
      step: 0.1,
      defaultValue: 1,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'উচ্চতা (মিটার)', en: 'Height (m)' },
      min: 0.1,
      max: 20,
      step: 0.1,
      defaultValue: 1.5,
    },
    {
      key: 'length',
      kind: 'number',
      label: { bn: 'দৈর্ঘ্য (মিটার) — আয়তাকারের জন্য', en: 'Length (m) — for rectangular' },
      min: 0.1,
      max: 20,
      step: 0.1,
      defaultValue: 2,
    },
    {
      key: 'width',
      kind: 'number',
      label: { bn: 'প্রস্থ (মিটার) — আয়তাকারের জন্য', en: 'Width (m) — for rectangular' },
      min: 0.1,
      max: 20,
      step: 0.1,
      defaultValue: 1,
    },
    {
      key: 'dailyUsage',
      kind: 'number',
      label: { bn: 'দৈনিক ব্যবহার (লিটার)', en: 'Daily usage (litres)' },
      min: 1,
      max: 100000,
      step: 10,
      defaultValue: 200,
    },
  ],
  example: { inputs: { shape: 'cylinder', diameter: 1, height: 1.5, length: 2, width: 1, dailyUsage: 200 }, headline: '1,178.1 L' },
  compute: (inputs) => {
    const shape = typeof inputs.shape === 'string' ? inputs.shape : '';
    const diameter = num(inputs.diameter);
    const height = num(inputs.height);
    const length = num(inputs.length);
    const width = num(inputs.width);
    const dailyUsage = num(inputs.dailyUsage);
    if (shape !== 'cylinder' && shape !== 'rectangular') {
      return {
        ok: false,
        error: {
          bn: 'ট্যাংকের আকৃতি বাছুন।',
          en: 'Choose the tank shape.',
        },
      };
    }
    if (!Number.isFinite(dailyUsage) || dailyUsage < 1 || dailyUsage > 100000) {
      return {
        ok: false,
        error: {
          bn: 'দৈনিক ব্যবহার ১ থেকে ১০০,০০০ লিটারের মধ্যে হতে হবে।',
          en: 'Daily usage must be between 1 and 100,000 litres.',
        },
      };
    }
    let volumeM3: number;
    if (shape === 'cylinder') {
      if (!Number.isFinite(diameter) || !Number.isFinite(height) || diameter < 0.1 || diameter > 20 || height < 0.1 || height > 20) {
        return {
          ok: false,
          error: {
            bn: 'সিলিন্ডারের ব্যাস ও উচ্চতা ০.১ থেকে ২০ মিটারের মধ্যে হতে হবে।',
            en: 'The cylinder diameter and height must be between 0.1 and 20 m.',
          },
        };
      }
      volumeM3 = Math.PI * (diameter / 2) * (diameter / 2) * height;
    } else {
      if (
        !Number.isFinite(length) || !Number.isFinite(width) || !Number.isFinite(height) ||
        length < 0.1 || length > 20 || width < 0.1 || width > 20 || height < 0.1 || height > 20
      ) {
        return {
          ok: false,
          error: {
            bn: 'আয়তাকার ট্যাংকের দৈর্ঘ্য, প্রস্থ ও উচ্চতা ০.১ থেকে ২০ মিটারের মধ্যে হতে হবে।',
            en: 'The rectangular tank’s length, width and height must be between 0.1 and 20 m.',
          },
        };
      }
      volumeM3 = length * width * height;
    }
    const litres = volumeM3 * 1000;
    const days = litres / dailyUsage;
    return {
      ok: true,
      headline: `${fmt(litres)} L`,
      headlineLabel: { bn: 'ধারণক্ষমতা', en: 'Tank capacity' },
      tiles: [
        { label: { bn: 'ঘনমিটার', en: 'Cubic metres' }, value: `${fmtM3(volumeM3)} m³` },
        { label: { bn: 'কত দিন চলবে', en: 'Days of supply' }, value: `${fmt(days)} দিন` },
        { label: { bn: 'দৈনিক ব্যবহার', en: 'Daily usage' }, value: `${fmt(dailyUsage)} L` },
      ],
      note: {
        bn: 'দিনের হিসাব ধরে নেয় ট্যাংক পুরো ভরা আর ব্যবহার প্রতিদিন সমান। বাস্তবে ট্যাংক পুরোপুরি খালি করা যায় না, তাই কিছু পানি সবসময় থেকে যায়।',
        en: 'Days of supply assumes a full tank and steady daily use. In practice a tank is never fully emptied, so some water always remains.',
      },
      copyText: `Water tank (${shape}): capacity ${fmt(litres)} L (${fmtM3(volumeM3)} m³), about ${fmt(days)} days at ${fmt(dailyUsage)} L/day`,
    };
  },
};
