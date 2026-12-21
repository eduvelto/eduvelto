// Eduvelto — Child Height Predictor (generated tool, 17 Dec 2026).
//
// Mid-parental height method: boy = (father + mother + 13) ÷ 2,
// girl = (father + mother − 13) ÷ 2, in centimetres. The result is
// an estimate; a range of about ±8.5 cm around it is commonly
// cited, and most children end up inside that range — it is not a
// guarantee and not medical advice.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number, digits = 1): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function cmToFeetInches(cm: number): string {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  // Round inches first: 11.96 in displays as 12 in, which must carry
  // into the feet instead of showing "5 ft 12 in" (depth23A).
  let inches = Math.round((totalInches - feet * 12) * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return `${feet} ft ${fmt(inches)} in`;
}

export const childHeightPredictorSpec: GeneratedToolSpec = {
  slug: 'child-height-predictor',
  category: 'health',
  titleBn: 'সন্তানের উচ্চতা অনুমান',
  titleEn: 'Child Height Predictor',
  descriptionBn: 'বাবা ও মায়ের উচ্চতা থেকে সন্তানের প্রাপ্তবয়স্ক উচ্চতার অনুমান ও সম্ভাব্য সীমা দেখুন।',
  descriptionEn: "Estimate a child's adult height and likely range from the father's and mother's heights.",
  crumbBn: 'সন্তানের উচ্চতা',
  crumbEn: 'Child Height',
  relatedSlugs: ['bmi-calculator', 'baby-age-calculator', 'pregnancy-weight-gain-calculator'],
  icon: 'growth',
  keywords: [
    'child height predictor', 'mid parental height calculator', 'how tall will my child be',
    'সন্তানের উচ্চতা অনুমান', 'বাচ্চা কত লম্বা হবে', 'বাবা মায়ের উচ্চতা থেকে সন্তানের উচ্চতা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: মিড-প্যারেন্টাল উচ্চতা — ছেলে (বাবা + মা + ১৩) ÷ ২, মেয়ে (বাবা + মা − ১৩) ÷ ২ সেমি; অনুমানের চারপাশে প্রায় ±৮.৫ সেমি সীমা প্রচলিত (ডিসেম্বর ২০২৬)।',
    en: 'Method: mid-parental height — boy (father + mother + 13) ÷ 2, girl (father + mother − 13) ÷ 2 cm; a range of about ±8.5 cm is commonly cited (December 2026).',
  },
  fields: [
    {
      key: 'unit',
      kind: 'select',
      label: { bn: 'উচ্চতার একক', en: 'Height unit' },
      options: [
        { value: 'cm', label: { bn: 'সেন্টিমিটার (সেমি)', en: 'Centimetres (cm)' } },
        { value: 'ftin', label: { bn: 'ফুট ও ইঞ্চি', en: 'Feet and inches' } },
      ],
    },
    {
      key: 'fatherCm',
      kind: 'number',
      label: { bn: 'বাবার উচ্চতা (সেমি)', en: "Father's height (cm)" },
      min: 80,
      max: 250,
      step: 0.5,
      defaultValue: 175,
    },
    {
      key: 'motherCm',
      kind: 'number',
      label: { bn: 'মায়ের উচ্চতা (সেমি)', en: "Mother's height (cm)" },
      min: 80,
      max: 250,
      step: 0.5,
      defaultValue: 160,
    },
    {
      key: 'fatherFeet',
      kind: 'number',
      label: { bn: 'বাবার উচ্চতা — ফুট (ফুট-ইঞ্চি মোডে)', en: "Father's height — feet (feet/inches mode)" },
      min: 0,
      max: 8,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'fatherInches',
      kind: 'number',
      label: { bn: 'বাবার উচ্চতা — ইঞ্চি', en: "Father's height — inches" },
      min: 0,
      max: 11.9,
      step: 0.5,
      defaultValue: 9,
    },
    {
      key: 'motherFeet',
      kind: 'number',
      label: { bn: 'মায়ের উচ্চতা — ফুট (ফুট-ইঞ্চি মোডে)', en: "Mother's height — feet (feet/inches mode)" },
      min: 0,
      max: 8,
      step: 1,
      defaultValue: 5,
    },
    {
      key: 'motherInches',
      kind: 'number',
      label: { bn: 'মায়ের উচ্চতা — ইঞ্চি', en: "Mother's height — inches" },
      min: 0,
      max: 11.9,
      step: 0.5,
      defaultValue: 3,
    },
    {
      key: 'sex',
      kind: 'select',
      label: { bn: 'সন্তান', en: 'Child' },
      options: [
        { value: 'boy', label: { bn: 'ছেলে', en: 'Boy' } },
        { value: 'girl', label: { bn: 'মেয়ে', en: 'Girl' } },
      ],
    },
  ],
  example: {
    inputs: {
      unit: 'cm', fatherCm: 175, motherCm: 160,
      fatherFeet: 5, fatherInches: 9, motherFeet: 5, motherInches: 3,
      sex: 'boy',
    },
    headline: '174 cm',
  },
  compute: (inputs) => {
    const unit = typeof inputs.unit === 'string' ? inputs.unit : inputs.unit == null ? 'cm' : '';
    const sex = typeof inputs.sex === 'string' ? inputs.sex : inputs.sex == null ? 'boy' : '';
    let fatherCm: number;
    let motherCm: number;
    if (unit === 'ftin') {
      const fatherFeet = num(inputs.fatherFeet);
      const fatherInches = num(inputs.fatherInches);
      const motherFeet = num(inputs.motherFeet);
      const motherInches = num(inputs.motherInches);
      const validPart = (feet: number, inches: number) =>
        Number.isFinite(feet) && Number.isFinite(inches)
        && Number.isInteger(feet)
        && feet >= 2 && feet <= 8 && inches >= 0 && inches < 12;
      if (!validPart(fatherFeet, fatherInches) || !validPart(motherFeet, motherInches)) {
        return {
          ok: false,
          error: {
            bn: 'ফুট পূর্ণ সংখ্যায় ২–৮ ও ইঞ্চি ০ থেকে ১২-এর কম বসান।',
            en: 'Enter whole feet between 2 and 8 and inches from 0 to under 12.',
          },
        };
      }
      fatherCm = (fatherFeet * 12 + fatherInches) * 2.54;
      motherCm = (motherFeet * 12 + motherInches) * 2.54;
    } else if (unit === 'cm') {
      fatherCm = num(inputs.fatherCm);
      motherCm = num(inputs.motherCm);
      const validCm = (cm: number) => Number.isFinite(cm) && cm >= 80 && cm <= 250;
      if (!validCm(fatherCm) || !validCm(motherCm)) {
        return {
          ok: false,
          error: {
            bn: 'বাবা ও মায়ের উচ্চতা ৮০–২৫০ সেমির মধ্যে বসান।',
            en: "Enter the father's and mother's heights between 80 and 250 cm.",
          },
        };
      }
    } else {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতার একক বেছে নিন — সেমি অথবা ফুট-ইঞ্চি।',
          en: 'Choose a height unit — centimetres or feet and inches.',
        },
      };
    }
    if (sex !== 'boy' && sex !== 'girl') {
      return {
        ok: false,
        error: {
          bn: 'সন্তান ছেলে নাকি মেয়ে তা বেছে নিন।',
          en: 'Choose whether the child is a boy or a girl.',
        },
      };
    }
    const midParental = (fatherCm + motherCm) / 2;
    const predicted = sex === 'boy'
      ? (fatherCm + motherCm + 13) / 2
      : (fatherCm + motherCm - 13) / 2;
    const low = predicted - 8.5;
    const high = predicted + 8.5;
    return {
      ok: true,
      headline: `${fmt(predicted)} cm`,
      headlineLabel: {
        bn: sex === 'boy' ? 'ছেলের আনুমানিক প্রাপ্তবয়স্ক উচ্চতা' : 'মেয়ের আনুমানিক প্রাপ্তবয়স্ক উচ্চতা',
        en: sex === 'boy' ? "Son's estimated adult height" : "Daughter's estimated adult height",
      },
      tiles: [
        { label: { bn: 'সম্ভাব্য সীমা (সেমি)', en: 'Likely range (cm)' }, value: `${fmt(low)}–${fmt(high)} cm` },
        { label: { bn: 'আনুমানিক উচ্চতা (ফুট-ইঞ্চি)', en: 'Estimated height (feet/inches)' }, value: cmToFeetInches(predicted) },
        { label: { bn: 'সম্ভাব্য সীমা (ফুট-ইঞ্চি)', en: 'Likely range (feet/inches)' }, value: `${cmToFeetInches(low)} – ${cmToFeetInches(high)}` },
        { label: { bn: 'বাবা-মায়ের গড় উচ্চতা', en: 'Mid-parental height' }, value: `${fmt(midParental)} cm` },
      ],
      note: {
        bn: 'এটি শুধু একটি অনুমান, কোনো নিশ্চয়তা নয়। পুষ্টি, স্বাস্থ্য ও বংশগতির অন্যান্য দিক উচ্চতায় প্রভাব ফেলে, তাই অনেক সন্তানই এই সীমার বাইরেও যেতে পারে। সন্তানের বৃদ্ধি নিয়ে উদ্বেগ থাকলে চিকিৎসকের পরামর্শ নিন — এই টুল চিকিৎসা পরামর্শ নয়।',
        en: 'This is an estimate only, not a guarantee. Nutrition, health and other inherited factors affect height, so a child can grow outside this range. If you are worried about your child’s growth, talk to a doctor — this tool is not medical advice.',
      },
      copyText: `Child height estimate: father ${fmt(fatherCm)} cm, mother ${fmt(motherCm)} cm, ${sex} — predicted adult height about ${fmt(predicted)} cm (${cmToFeetInches(predicted)}), likely range ${fmt(low)}–${fmt(high)} cm. Estimate only, not medical advice.`,
    };
  },
};
