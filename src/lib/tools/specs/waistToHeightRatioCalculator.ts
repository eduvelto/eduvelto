// Eduvelto — Waist-to-Height Ratio Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Waist circumference divided by height, both in cm, read against
// the Ashwell 0.5 boundary (BMC Medicine 2014) and the UK NICE
// bands: 0.4–0.49 healthy, 0.5–0.59 increased risk, 0.6 or more
// high risk; below 0.4 has no NICE category and is NOT labelled
// healthy. A screening index for adults, not a diagnosis.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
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
    bn: 'সীমা: অ্যাশওয়েল ও সহকর্মীদের ০.৫ সীমা (BMC Medicine 2014) ও যুক্তরাজ্যের NICE শ্রেণি — ০.৪–০.৪৯ স্বাস্থ্যকর, ০.৫–০.৫৯ ঝুঁকি বেড়েছে, ০.৬ বা বেশি ঝুঁকি অনেক বেশি; ০.৪-এর নিচে NICE-এর কোনো শ্রেণি নেই (ডিসেম্বর ২০২৬)। শুধু তথ্যের জন্য, চিকিৎসা পরামর্শ নয়।',
    en: 'Cut-offs: the Ashwell 0.5 boundary (BMC Medicine 2014) and the UK NICE bands — 0.4–0.49 healthy, 0.5–0.59 increased risk, 0.6 or more high risk; below 0.4 has no NICE category (December 2026). Information only, not medical advice.',
  },
  fields: [
    {
      key: 'waistCm',
      kind: 'number',
      label: { bn: 'কোমরের মাপ (সেমি)', en: 'Waist circumference (cm)' },
      min: 30,
      max: 300,
      step: 0.1,
      defaultValue: 80,
      hint: { bn: 'নাভির কাছে ফিতা দিয়ে মাপুন।', en: 'Measure with a tape at the navel.' },
    },
    {
      key: 'heightCm',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 50,
      max: 250,
      step: 0.1,
      defaultValue: 170,
    },
  ],
  example: { inputs: { waistCm: 80, heightCm: 170 }, headline: '0.47' },
  compute: (inputs) => {
    const waist = num(inputs.waistCm);
    const height = num(inputs.heightCm);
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
    // Epsilon so a ratio mathematically on a boundary (0.4/0.5/0.6)
    // is not read into the lower band by floating-point error, and
    // below 0.4 is never labelled "healthy" (depth22C).
    const category =
      ratio < 0.4 - 1e-9
        ? { bn: 'স্বাস্থ্যকর সীমার নিচে', en: 'Below the healthy range' }
        : ratio < 0.5 - 1e-9
          ? { bn: 'স্বাস্থ্যকর', en: 'Healthy' }
          : ratio < 0.6 - 1e-9
            ? { bn: 'ঝুঁকি বেড়েছে', en: 'Increased risk' }
            : { bn: 'ঝুঁকি অনেক বেশি', en: 'High risk' };
    // Boundary-safe display: 0.4994 must not print as "0.5" beside a
    // Healthy label (nor 0.5951 as "0.6" beside Increased risk).
    const rounded2 = Math.round(ratio * 100) / 100;
    const crosses = [0.4, 0.5, 0.6].some((t) => (ratio < t) !== (rounded2 < t));
    const ratioText = ratio.toLocaleString('en-US', {
      maximumFractionDigits: crosses ? 4 : 2,
      minimumFractionDigits: crosses ? 3 : 0,
    });
    return {
      ok: true,
      headline: ratioText,
      headlineLabel: { bn: 'কোমর-উচ্চতা অনুপাত', en: 'Waist-to-height ratio' },
      tiles: [
        { label: { bn: 'অনুপাত', en: 'Ratio' }, value: ratioText },
        { label: { bn: 'কোমরের মাপ', en: 'Waist' }, value: `${fmt(waist)} cm` },
        { label: { bn: 'উচ্চতা', en: 'Height' }, value: `${fmt(height)} cm` },
        { label: { bn: 'ঝুঁকির শ্রেণি', en: 'Risk category' }, value: `${category.bn} / ${category.en}` },
      ],
      note: {
        bn: `সহজ নিয়ম: কোমর উচ্চতার অর্ধেকের কম রাখুন। ${ratioText} অনুপাতের শ্রেণি: ${category.bn} (০.৪–০.৪৯ স্বাস্থ্যকর, ০.৫–০.৫৯ ঝুঁকি বেড়েছে, ০.৬ বা বেশি ঝুঁকি অনেক বেশি; ০.৪-এর নিচে হলে মাপ সেমিতে ঠিক আছে কিনা ও BMI মিলিয়ে দেখুন)। প্রাপ্তবয়স্কদের স্ক্রিনিং সূচক, রোগ নির্ণয় বা চিকিৎসা পরামর্শ নয়।`,
        en: `The simple rule: keep your waist under half your height. A ratio of ${ratioText} is: ${category.en} (0.4–0.49 healthy, 0.5–0.59 increased risk, 0.6 or more high risk; below 0.4, check the measurements are in cm and look at BMI too). An adult screening index, not a diagnosis or medical advice.`,
      },
      copyText: `Waist-to-height ratio: ${fmt(waist)} / ${fmt(height)} = ${ratioText} (${category.en})`,
    };
  },
};
