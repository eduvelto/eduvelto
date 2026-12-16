// Eduvelto — Waist-to-Height Ratio Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Waist circumference divided by height, both in cm, read against
// the Ashwell 0.5 boundary (BMC Medicine 2014) and the UK NICE 2022
// bands: below 0.5 healthy, 0.5–0.59 increased risk, 0.6 or more
// high risk. A screening index for adults, not a diagnosis.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const waistToHeightRatioCalculatorSpec: GeneratedToolSpec = {
  slug: 'waist-to-height-ratio-calculator',
  category: 'health',
  titleBn: 'কোমর-উচ্চতা অনুপাত ক্যালকুলেটর',
  titleEn: 'Waist-to-Height Ratio Calculator',
  descriptionBn: 'কোমরের মাপ ও উচ্চতা থেকে কোমর-উচ্চতা অনুপাত বের করুন এবং স্বাস্থ্য ঝুঁকির শ্রেণি জানুন।',
  descriptionEn: 'Work out your waist-to-height ratio from waist and height, and see its health-risk category.',
  crumbBn: 'কোমর-উচ্চতা',
  crumbEn: 'Waist-to-Height',
  relatedSlugs: ['waist-to-hip-ratio-calculator', 'bmi-calculator', 'ideal-weight-calculator'],
  icon: 'pulse',
  keywords: [
    'waist to height ratio calculator', 'whtr calculator', 'waist height ratio 0.5',
    'কোমর উচ্চতা অনুপাত', 'কোমর উচ্চতা অনুপাত ক্যালকুলেটর', 'waist half height rule',
  ],
  sourceNote: {
    bn: 'সীমা: অ্যাশওয়েল ও সহকর্মীদের ০.৫ সীমা (BMC Medicine 2014) ও যুক্তরাজ্যের NICE নির্দেশিকা ২০২২-এর শ্রেণি (ডিসেম্বর ২০২৬)। শুধু তথ্যের জন্য, চিকিৎসা পরামর্শ নয়।',
    en: 'Cut-offs: the Ashwell 0.5 boundary (BMC Medicine 2014) and the UK NICE guideline 2022 bands (December 2026). Information only, not medical advice.',
  },
  fields: [
    {
      key: 'waistCm',
      kind: 'number',
      label: { bn: 'কোমরের মাপ (সেমি)', en: 'Waist circumference (cm)' },
      min: 1,
      max: 300,
      step: 0.1,
      defaultValue: 80,
      hint: { bn: 'নাভির কাছে ফিতা দিয়ে মাপুন।', en: 'Measure with a tape at the navel.' },
    },
    {
      key: 'heightCm',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 30,
      max: 250,
      step: 0.1,
      defaultValue: 170,
    },
  ],
  example: { inputs: { waistCm: 80, heightCm: 170 }, headline: '0.47' },
  compute: (inputs) => {
    const waist = Number(inputs.waistCm);
    const height = Number(inputs.heightCm);
    if (!Number.isFinite(waist) || !Number.isFinite(height) || waist < 30 || waist > 300 || height < 50 || height > 250) {
      return {
        ok: false,
        error: {
          bn: 'কোমরের মাপ ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter your waist measurement and height correctly.',
        },
      };
    }
    const ratio = waist / height;
    const category =
      ratio < 0.5
        ? { bn: 'স্বাস্থ্যকর', en: 'Healthy' }
        : ratio < 0.6
          ? { bn: 'ঝুঁকি বেড়েছে', en: 'Increased risk' }
          : { bn: 'ঝুঁকি অনেক বেশি', en: 'High risk' };
    return {
      ok: true,
      headline: fmt(ratio),
      headlineLabel: { bn: 'কোমর-উচ্চতা অনুপাত', en: 'Waist-to-height ratio' },
      tiles: [
        { label: { bn: 'অনুপাত', en: 'Ratio' }, value: fmt(ratio) },
        { label: { bn: 'কোমরের মাপ', en: 'Waist' }, value: `${fmt(waist)} cm` },
        { label: { bn: 'উচ্চতা', en: 'Height' }, value: `${fmt(height)} cm` },
        { label: { bn: 'ঝুঁকির শ্রেণি', en: 'Risk category' }, value: category.bn },
      ],
      note: {
        bn: `সহজ নিয়ম: কোমর উচ্চতার অর্ধেকের কম রাখুন। ${fmt(ratio)} অনুপাতের শ্রেণি: ${category.bn} (০.৫-এর নিচে স্বাস্থ্যকর, ০.৫–০.৫৯ ঝুঁকি বেড়েছে, ০.৬ বা বেশি ঝুঁকি অনেক বেশি)। প্রাপ্তবয়স্কদের স্ক্রিনিং সূচক, রোগ নির্ণয় নয়।`,
        en: `The simple rule: keep your waist under half your height. A ratio of ${fmt(ratio)} is: ${category.en} (below 0.5 healthy, 0.5–0.59 increased risk, 0.6 or more high risk). An adult screening index, not a diagnosis.`,
      },
      copyText: `Waist-to-height ratio: ${fmt(waist)} / ${fmt(height)} = ${fmt(ratio)} (${category.en})`,
    };
  },
};
