// Eduvelto — Daily Protein Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Daily protein from body weight and activity level. RDA 0.8 g/kg for a
// sedentary adult (Institute of Medicine); 1.2–2.0 g/kg for athletes per
// the 2016 ACSM joint position stand, with ISSN 2017 giving 1.4–2.0 g/kg
// for most exercising adults.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1. */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const LEVELS: Record<string, { low: number; high: number }> = {
  sedentary: { low: 0.8, high: 0.8 },
  light: { low: 1.0, high: 1.2 },
  moderate: { low: 1.2, high: 1.6 },
  athlete: { low: 1.4, high: 2.0 },
};

export const dailyProteinCalculatorSpec: GeneratedToolSpec = {
  slug: 'daily-protein-calculator',
  category: 'health',
  titleBn: 'দৈনিক প্রোটিন ক্যালকুলেটর',
  titleEn: 'Daily Protein Calculator',
  descriptionBn: 'ওজন ও কাজের ধরন অনুযায়ী প্রতিদিন কত গ্রাম প্রোটিন দরকার, তা গ্রামে হিসাব করুন।',
  descriptionEn: 'Your weight and activity level decide how much protein you need each day — work out your daily range in grams.',
  crumbBn: 'প্রোটিন',
  crumbEn: 'Protein',
  relatedSlugs: ['macro-nutrient-calculator', 'calorie-tdee-calculator', 'ideal-weight-calculator'],
  icon: 'apple',
  keywords: [
    'daily protein calculator', 'how much protein per day', 'protein intake calculator',
    'protein per kg body weight', 'দৈনিক প্রোটিন ক্যালকুলেটর', 'প্রোটিন হিসাব',
  ],
  sourceNote: {
    bn: 'হার: ইনস্টিটিউট অব মেডিসিনের আরডিএ ০.৮ গ্রাম/কেজি; খেলোয়াড়দের জন্য এসিএসএম ২০১৬ (১.২–২.০) ও আইএসএসএন ২০১৭ (১.৪–২.০ গ্রাম/কেজি) (ডিসেম্বর ২০২৬)।',
    en: 'Rates: Institute of Medicine RDA 0.8 g/kg; athletes ACSM 2016 (1.2–2.0) and ISSN 2017 (1.4–2.0 g/kg) (December 2026).',
  },
  fields: [
    {
      key: 'weight',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Body weight (kg)' },
      min: 1,
      max: 500,
      step: 0.1,
      defaultValue: 70,
    },
    {
      key: 'activity',
      kind: 'select',
      label: { bn: 'কাজের ধরন', en: 'Activity level' },
      options: [
        { value: 'sedentary', label: { bn: 'বসে থাকা (কম নড়াচড়া)', en: 'Sedentary (little movement)' } },
        { value: 'light', label: { bn: 'হালকা সক্রিয়', en: 'Lightly active' } },
        { value: 'moderate', label: { bn: 'মাঝারি সক্রিয়', en: 'Moderately active' } },
        { value: 'athlete', label: { bn: 'খেলোয়াড় / ভারী ব্যায়াম', en: 'Athlete / heavy training' } },
      ],
    },
  ],
  example: { inputs: { weight: 70, activity: 'moderate' }, headline: '84-112 g' },
  compute: (inputs) => {
    const weight = num(inputs.weight);
    const activityKey = typeof inputs.activity === 'string' ? inputs.activity : '';
    const level = Object.prototype.hasOwnProperty.call(LEVELS, activityKey) ? LEVELS[activityKey] : undefined;
    if (!Number.isFinite(weight) || weight < 1 || weight > 500) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ১ থেকে ৫০০ কেজির মধ্যে বসান।',
          en: 'Enter a weight between 1 and 500 kg.',
        },
      };
    }
    if (!level) {
      return {
        ok: false,
        error: {
          bn: 'কাজের ধরন বাছুন।',
          en: 'Choose an activity level.',
        },
      };
    }
    const rda = weight * 0.8;
    const low = weight * level.low;
    const high = weight * level.high;
    const headline = low === high ? `${fmt(low)} g` : `${fmt(low)}-${fmt(high)} g`;
    return {
      ok: true,
      headline,
      headlineLabel: { bn: 'দৈনিক প্রোটিন', en: 'Daily protein' },
      tiles: [
        { label: { bn: 'আরডিএ ন্যূনতম', en: 'RDA minimum' }, value: `${fmt(rda)} g` },
        { label: { bn: 'পরিসরের নিচে', en: 'Range low' }, value: `${fmt(low)} g` },
        { label: { bn: 'পরিসরের উপরে', en: 'Range high' }, value: `${fmt(high)} g` },
      ],
      note: {
        bn: `০.৮ গ্রাম/কেজি হলো ন্যূনতম (আরডিএ), উপযুক্ত পরিমাণ নয়। আপনার স্তরে ${fmt(level.low)}–${fmt(level.high)} গ্রাম/কেজি ধরা হয়েছে। এই হার প্রাপ্তবয়স্কদের জন্য — শিশু, গর্ভাবস্থা বা কিডনির সমস্যায় ডাক্তারের পরামর্শ নিন।`,
        en: `0.8 g/kg is the minimum (RDA), not the ideal amount. Your level uses ${fmt(level.low)}–${fmt(level.high)} g/kg. These rates are for adults — for children, pregnancy or a kidney condition, ask a doctor first.`,
      },
      copyText: `Daily protein for ${fmt(weight)} kg: ${headline}`,
    };
  },
};
