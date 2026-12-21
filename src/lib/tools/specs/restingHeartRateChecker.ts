// Eduvelto — Resting Heart Rate Checker (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Assessment against the American Heart Association ranges:
// adults (13 years and above) 60–100 bpm; children 6–12 years
// 70–100 bpm; well-trained athletes 40–60 bpm. Example: adult,
// 72 bpm → Normal.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false health
// label or a fake ৳0 cost); Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

const RANGES: Record<string, { low: number; high: number; labelBn: string; labelEn: string }> = {
  child: { low: 70, high: 100, labelBn: 'শিশু (৬–১২ বছর)', labelEn: 'Child (6–12 years)' },
  adult: { low: 60, high: 100, labelBn: '১৩ বছর ও তার বেশি', labelEn: '13 years and above' },
  athlete: { low: 40, high: 60, labelBn: 'প্রশিক্ষিত ক্রীড়াবিদ', labelEn: 'Trained athlete' },
};

export const restingHeartRateCheckerSpec: GeneratedToolSpec = {
  slug: 'resting-heart-rate-checker',
  category: 'health',
  titleBn: 'বিশ্রাম হৃদস্পন্দন পরীক্ষক',
  titleEn: 'Resting Heart Rate Checker',
  descriptionBn: 'বয়সের গ্রুপ ও বিশ্রামকালীন হৃদস্পন্দন থেকে আপনার হার স্বাভাবিক কি না, তা যাচাই করুন।',
  descriptionEn: 'Check whether your resting heart rate is normal for your age group, from your beats per minute.',
  crumbBn: 'বিশ্রাম হৃদস্পন্দন',
  crumbEn: 'Resting Heart Rate',
  relatedSlugs: ['heart-rate-zone-calculator', 'blood-pressure-checker', 'bmi-calculator'],
  icon: 'heart',
  keywords: [
    'resting heart rate checker', 'normal resting heart rate', 'is my heart rate normal',
    'বিশ্রাম হৃদস্পন্দন পরীক্ষক', 'স্বাভাবিক হৃদস্পন্দন কত', 'হার্ট রেট স্বাভাবিক কি না',
  ],
  sourceNote: {
    bn: 'স্বাভাবিক সীমা: ১৩ বছর ও তার বেশি বয়সীদের ৬০–১০০ bpm, ৬–১২ বছরের শিশুদের ৭০–১০০ bpm, প্রশিক্ষিত ক্রীড়াবিদদের ৪০–৬০ bpm — American Heart Association (ডিসেম্বর ২০২৬)।',
    en: 'Normal ranges: 60–100 bpm for ages 13 and above, 70–100 bpm for children aged 6–12, 40–60 bpm for trained athletes — American Heart Association (December 2026).',
  },
  fields: [
    {
      key: 'ageGroup',
      kind: 'select',
      label: { bn: 'বয়সের গ্রুপ', en: 'Age group' },
      options: [
        { value: 'adult', label: { bn: '১৩ বছর ও তার বেশি', en: '13 years and above' } },
        { value: 'child', label: { bn: 'শিশু (৬–১২ বছর)', en: 'Child (6–12 years)' } },
        { value: 'athlete', label: { bn: 'প্রশিক্ষিত ক্রীড়াবিদ', en: 'Trained athlete' } },
      ],
    },
    {
      key: 'bpm',
      kind: 'number',
      label: { bn: 'বিশ্রামকালীন হৃদস্পন্দন (bpm)', en: 'Resting heart rate (bpm)' },
      hint: { bn: 'সকালে ঘুম থেকে উঠে, শান্তভাবে বসে বা শুয়ে মাপা হার সবচেয়ে নির্ভরযোগ্য।', en: 'Measured calmly after waking, sitting or lying down, is the most reliable.' },
      min: 20,
      max: 220,
      step: 1,
      defaultValue: 72,
    },
  ],
  example: { inputs: { ageGroup: 'adult', bpm: 72 }, headline: 'স্বাভাবিক' },
  compute: (inputs) => {
    const group = typeof inputs.ageGroup === 'string' ? inputs.ageGroup : '';
    const bpm = num(inputs.bpm);
    const range = Object.prototype.hasOwnProperty.call(RANGES, group) ? RANGES[group] : undefined;
    if (!range) {
      return {
        ok: false,
        error: {
          bn: 'বয়সের গ্রুপ বাছুন।',
          en: 'Choose an age group.',
        },
      };
    }
    if (!Number.isFinite(bpm)) {
      return {
        ok: false,
        error: {
          bn: 'হৃদস্পন্দন ঠিকভাবে বসান।',
          en: 'Enter the heart rate correctly.',
        },
      };
    }
    if (bpm < 20 || bpm > 220) {
      return {
        ok: false,
        error: {
          bn: 'হৃদস্পন্দন ২০ থেকে ২২০ bpm-এর মধ্যে হতে হবে।',
          en: 'The heart rate must be between 20 and 220 bpm.',
        },
      };
    }
    const assessment =
      bpm < range.low ? 'স্বাভাবিকের নিচে' : bpm > range.high ? 'স্বাভাবিকের উপরে' : 'স্বাভাবিক';
    const assessmentEn =
      bpm < range.low ? 'Below normal' : bpm > range.high ? 'Above normal' : 'Normal';
    const headline = assessment;
    return {
      ok: true,
      headline,
      headlineLabel: { bn: `মূল্যায়ন (${range.labelBn})`, en: `Assessment (${range.labelEn})` },
      tiles: [
        { label: { bn: 'বিশ্রামকালীন হার', en: 'Resting heart rate' }, value: `${fmt(bpm)} bpm` },
        { label: { bn: 'স্বাভাবিক সীমা', en: 'Normal range' }, value: `${fmt(range.low)}–${fmt(range.high)} bpm` },
        { label: { bn: 'মূল্যায়ন', en: 'Assessment' }, value: `${assessment} / ${assessmentEn}` },
      ],
      note: {
        bn: 'শান্তভাবে বসে বা শুয়ে মাপা হারের ক্ষেত্রেই এই সীমা প্রযোজ্য, আর এটি রোগ নির্ণয় নয় — শুধু সীমার সঙ্গে তুলনা। হার সীমার বাইরে গেলে ও অস্বস্তি, বুকে ব্যথা বা শ্বাসকষ্ট থাকলে চিকিৎসকের পরামর্শ নিন।',
        en: 'These ranges apply to a rate measured calmly, sitting or lying down, and this is not a diagnosis — only a comparison with the range. If your rate is outside the range and you feel unwell, have chest pain or breathlessness, see a doctor.',
      },
      copyText: `Resting heart rate: ${fmt(bpm)} bpm — ${assessmentEn} for ${range.labelEn} (${fmt(range.low)}–${fmt(range.high)} bpm).`,
    };
  },
};
