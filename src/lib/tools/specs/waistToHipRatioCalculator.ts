// Eduvelto — Waist-to-Hip Ratio Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Waist cm / hip cm, read against the WHO 2008 expert consultation cut-offs
// for substantially increased risk of metabolic complications: men >= 0.90,
// women >= 0.85. Information only, not medical advice.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const waistToHipRatioCalculatorSpec: GeneratedToolSpec = {
  slug: 'waist-to-hip-ratio-calculator',
  category: 'health',
  titleBn: 'কোমর-নিতম্ব অনুপাত ক্যালকুলেটর',
  titleEn: 'Waist-to-Hip Ratio Calculator',
  descriptionBn: 'কোমর ও নিতম্বের মাপ থেকে অনুপাত ও স্বাস্থ্য ঝুঁকির শ্রেণি জানুন।',
  descriptionEn: 'Work out your waist-to-hip ratio and its risk category from two measurements.',
  crumbBn: 'কোমর-নিতম্ব',
  crumbEn: 'Waist-to-Hip',
  relatedSlugs: ['bmi-calculator', 'body-fat-calculator', 'ideal-weight-calculator'],
  icon: 'scale',
  keywords: [
    'waist to hip ratio calculator', 'whr calculator', 'waist hip ratio who',
    'কোমর নিতম্ব অনুপাত', 'ডাব্লিউএইচআর ক্যালকুলেটর', 'কোমরের মাপ হিসাব',
  ],
  sourceNote: {
    bn: 'সীমা: বিশ্ব স্বাস্থ্য সংস্থার ২০০৮ বিশেষজ্ঞ পরামর্শ (প্রতিবেদন ২০১১) — পুরুষ ০.৯০, নারী ০.৮৫ বা তার বেশি হলে বিপাকীয় ঝুঁকি উল্লেখযোগ্যভাবে বেশি। শুধু তথ্যের জন্য, চিকিৎসা পরামর্শ নয়।',
    en: 'Cut-offs: WHO Expert Consultation 2008 (report 2011) — 0.90 or more in men and 0.85 or more in women means substantially increased risk of metabolic complications. Information only, not medical advice.',
  },
  fields: [
    {
      key: 'waistCm',
      kind: 'number',
      label: { bn: 'কোমরের মাপ (সেমি)', en: 'Waist circumference (cm)' },
      min: 30,
      max: 300,
      step: 0.1,
      defaultValue: 85,
    },
    {
      key: 'hipCm',
      kind: 'number',
      label: { bn: 'নিতম্বের মাপ (সেমি)', en: 'Hip circumference (cm)' },
      min: 30,
      max: 300,
      step: 0.1,
      defaultValue: 100,
    },
    {
      key: 'sex',
      kind: 'select',
      label: { bn: 'লিঙ্গ', en: 'Sex' },
      options: [
        { value: 'male', label: { bn: 'পুরুষ', en: 'Male' } },
        { value: 'female', label: { bn: 'নারী', en: 'Female' } },
      ],
    },
  ],
  example: { inputs: { waistCm: 85, hipCm: 100, sex: 'male' }, headline: '0.850' },
  compute: (inputs) => {
    const waist = num(inputs.waistCm);
    const hip = num(inputs.hipCm);
    const sex = typeof inputs.sex === 'string' ? inputs.sex : '';
    if (sex !== 'male' && sex !== 'female') {
      return {
        ok: false,
        error: { bn: 'লিঙ্গ বাছুন — পুরুষ বা নারী।', en: 'Choose a sex — male or female.' },
      };
    }
    if (!Number.isFinite(waist) || !Number.isFinite(hip) || waist < 30 || waist > 300 || hip < 30 || hip > 300) {
      return {
        ok: false,
        error: {
          bn: 'কোমর ও নিতম্বের মাপ ৩০ থেকে ৩০০ সেমির মধ্যে বসান।',
          en: 'Enter waist and hip measurements between 30 and 300 cm.',
        },
      };
    }
    const ratio = waist / hip;
    const cutoff = sex === 'male' ? 0.9 : 0.85;
    const increased = ratio >= cutoff;
    const category = increased
      ? { bn: 'ঝুঁকি উল্লেখযোগ্যভাবে বেশি', en: 'Substantially increased risk' }
      : { bn: 'ঝুঁকি বাড়েনি', en: 'Risk not increased' };
    // 3 decimals: at 2, a ratio of 0.899 printed as "0.90" next to
    // a "risk not increased" category — an apparent contradiction
    // at the WHO cutoff. The cutoff itself stays at 2 decimals.
    const ratioText = ratio.toFixed(3);
    const cutoffText = cutoff.toFixed(2);
    return {
      ok: true,
      headline: ratioText,
      headlineLabel: { bn: 'কোমর-নিতম্ব অনুপাত', en: 'Waist-to-hip ratio' },
      tiles: [
        { label: { bn: 'অনুপাত', en: 'Ratio' }, value: ratioText },
        { label: { bn: 'আপনার সীমা (WHO)', en: 'Your WHO cutoff' }, value: cutoffText },
        { label: { bn: 'ঝুঁকির শ্রেণি', en: 'Risk category' }, value: `${category.bn} / ${category.en}` },
      ],
      note: {
        bn: increased
          ? `অনুপাত ${ratioText} আপনার সীমা ${cutoffText}-এর সমান বা বেশি — WHO অনুযায়ী বিপাকীয় ঝুঁকি উল্লেখযোগ্যভাবে বেশি। এটি স্ক্রিনিং সূচক, রোগ নির্ণয় নয়; চিকিৎসকের পরামর্শ নিন।`
          : `অনুপাত ${ratioText} আপনার সীমা ${cutoffText}-এর নিচে — WHO অনুযায়ী ঝুঁকি বাড়েনি। এটি স্ক্রিনিং সূচক, রোগ নির্ণয় নয়।`,
        en: increased
          ? `A ratio of ${ratioText} is at or above your cutoff of ${cutoffText} — substantially increased risk of metabolic complications by WHO. This is a screening index, not a diagnosis; talk to a doctor.`
          : `A ratio of ${ratioText} is below your cutoff of ${cutoffText} — risk not increased by WHO. This is a screening index, not a diagnosis.`,
      },
      copyText: `Waist-to-hip ratio: ${fmt(waist)} / ${fmt(hip)} = ${ratioText} (WHO cutoff ${cutoffText} for ${sex})`,
    };
  },
};
