// Eduvelto — Diabetes Risk Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Simplified FINDRISC score (Lindström & Tuomilehto, Diabetes Care 2003):
// age + BMI + waist + activity + family history + high glucose history +
// blood-pressure medicine. A screening estimate only, not a diagnosis.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function band(score: number): { bn: string; en: string } {
  if (score < 7) return { bn: 'কম ঝুঁকি', en: 'Low risk' };
  if (score <= 11) return { bn: 'সামান্য বেশি ঝুঁকি', en: 'Slightly elevated risk' };
  if (score <= 14) return { bn: 'মাঝারি ঝুঁকি', en: 'Moderate risk' };
  if (score <= 20) return { bn: 'বেশি ঝুঁকি', en: 'High risk' };
  return { bn: 'খুব বেশি ঝুঁকি', en: 'Very high risk' };
}

export const diabetesRiskCalculatorSpec: GeneratedToolSpec = {
  slug: 'diabetes-risk-calculator',
  category: 'health',
  titleBn: 'ডায়াবেটিস ঝুঁকি ক্যালকুলেটর',
  titleEn: 'Diabetes Risk Calculator',
  descriptionBn: 'বয়স, ওজন, কোমরের মাপ ও পারিবারিক ইতিহাস থেকে ডায়াবেটিসের ঝুঁকির আনুমানিক স্কোর বের করুন।',
  descriptionEn: 'Answer a few questions about age, weight, waist size and family history to estimate your diabetes risk score.',
  crumbBn: 'ডায়াবেটিস ঝুঁকি',
  crumbEn: 'Diabetes Risk',
  relatedSlugs: ['blood-sugar-checker', 'cholesterol-checker', 'bmi-calculator'],
  icon: 'pulse',
  keywords: [
    'diabetes risk calculator', 'findrisc score', 'type 2 diabetes risk test',
    'ডায়াবেটিস ঝুঁকি ক্যালকুলেটর', 'ডায়াবেটিসের ঝুঁকি পরীক্ষা',
  ],
  sourceNote: {
    bn: 'উৎস: FINDRISC স্কোর — Lindström ও Tuomilehto, Diabetes Care ২০০৩; সরলীকৃত সংস্করণ (ডিসেম্বর ২০২৬)।',
    en: 'Source: FINDRISC score — Lindström & Tuomilehto, Diabetes Care 2003; simplified version (December 2026).',
  },
  fields: [
    {
      key: 'age',
      kind: 'number',
      label: { bn: 'বয়স (বছর)', en: 'Age (years)' },
      min: 18,
      max: 100,
      step: 1,
      defaultValue: 50,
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
    {
      key: 'weightKg',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Weight (kg)' },
      min: 20,
      max: 300,
      step: 0.5,
      defaultValue: 85,
    },
    {
      key: 'heightCm',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 100,
      max: 250,
      step: 0.5,
      defaultValue: 170,
    },
    {
      key: 'waistCm',
      kind: 'number',
      label: { bn: 'কোমরের মাপ (সেমি)', en: 'Waist size (cm)' },
      min: 40,
      max: 200,
      step: 0.5,
      defaultValue: 100,
    },
    {
      key: 'activity',
      kind: 'select',
      label: { bn: 'দিনে ৩০ মিনিট শারীরিক কাজ করেন?', en: 'Physically active 30 minutes a day?' },
      options: [
        { value: 'yes', label: { bn: 'হ্যাঁ', en: 'Yes' } },
        { value: 'no', label: { bn: 'না', en: 'No' } },
      ],
    },
    {
      key: 'familyHistory',
      kind: 'select',
      label: { bn: 'পরিবারে ডায়াবেটিসের ইতিহাস', en: 'Family history of diabetes' },
      options: [
        { value: 'none', label: { bn: 'নেই', en: 'None' } },
        { value: 'second', label: { bn: 'দূর সম্পর্কের আত্মীয়', en: 'Second-degree relative' } },
        { value: 'first', label: { bn: 'নিকট আত্মীয় (বাবা-মা, ভাই-বোন, সন্তান)', en: 'First-degree relative' } },
      ],
    },
    {
      key: 'highGlucose',
      kind: 'checkbox',
      label: { bn: 'আগে কখনো রক্তে শর্করা বেশি ধরা পড়েছে', en: 'History of high blood glucose' },
      defaultChecked: false,
    },
    {
      key: 'bpMedicine',
      kind: 'checkbox',
      label: { bn: 'রক্তচাপের ওষুধ খান', en: 'On blood-pressure medicine' },
      defaultChecked: false,
    },
  ],
  example: {
    inputs: {
      age: 50, sex: 'male', weightKg: 85, heightCm: 170, waistCm: 100,
      activity: 'no', familyHistory: 'first', highGlucose: false, bpMedicine: false,
    },
    headline: '13',
  },
  compute: (inputs) => {
    const age = num(inputs.age);
    const weight = num(inputs.weightKg);
    const height = num(inputs.heightCm);
    const waist = num(inputs.waistCm);
    const sex = typeof inputs.sex === 'string' ? inputs.sex : inputs.sex == null ? 'male' : '';
    const activity = typeof inputs.activity === 'string' ? inputs.activity : inputs.activity == null ? 'no' : '';
    const family = typeof inputs.familyHistory === 'string' ? inputs.familyHistory : inputs.familyHistory == null ? 'none' : '';
    const highGlucose = inputs.highGlucose === true;
    const bpMedicine = inputs.bpMedicine === true;
    if (
      !Number.isFinite(age) || !Number.isFinite(weight) ||
      !Number.isFinite(height) || !Number.isFinite(waist)
    ) {
      return {
        ok: false,
        error: {
          bn: 'বয়স, ওজন, উচ্চতা ও কোমরের মাপ ঠিকভাবে বসান।',
          en: 'Enter your age, weight, height and waist size correctly.',
        },
      };
    }
    if (!Number.isInteger(age) || age < 18 || age > 100 || weight < 20 || weight > 300 || height < 100 || height > 250 || waist < 40 || waist > 200
      || (sex !== 'male' && sex !== 'female') || (activity !== 'yes' && activity !== 'no')
      || (family !== 'none' && family !== 'second' && family !== 'first')) {
      return {
        ok: false,
        error: {
          bn: 'সংখ্যাগুলো দেওয়া সীমার মধ্যে হতে হবে।',
          en: 'The numbers must be within the given limits.',
        },
      };
    }
    const agePoints = age < 45 ? 0 : age <= 54 ? 2 : age <= 64 ? 3 : 4;
    const bmi = weight / ((height / 100) * (height / 100));
    const bmiPoints = bmi < 25 ? 0 : bmi <= 30 ? 1 : 3;
    let waistPoints: number;
    if (sex === 'female') {
      waistPoints = waist < 80 ? 0 : waist <= 88 ? 3 : 4;
    } else {
      waistPoints = waist < 94 ? 0 : waist <= 102 ? 3 : 4;
    }
    const activityPoints = activity === 'yes' ? 0 : 2;
    const familyPoints = family === 'first' ? 5 : family === 'second' ? 3 : 0;
    const glucosePoints = highGlucose ? 5 : 0;
    const bpPoints = bpMedicine ? 2 : 0;
    const score = agePoints + bmiPoints + waistPoints + activityPoints + familyPoints + glucosePoints + bpPoints;
    const bandLabel = band(score);
    return {
      ok: true,
      headline: fmt(score),
      headlineLabel: { bn: `ঝুঁকির স্কোর — ${bandLabel.bn}`, en: `Risk score — ${bandLabel.en}` },
      tiles: [
        { label: { bn: 'ঝুঁকির মাত্রা', en: 'Risk level' }, value: bandLabel.bn },
        { label: { bn: 'বিএমআই', en: 'BMI' }, value: fmt(bmi) },
        { label: { bn: 'কোমরের মাপ', en: 'Waist size' }, value: `${fmt(waist)} cm` },
      ],
      note: {
        bn: 'এটি শুধু একটি স্ক্রিনিং অনুমান, রোগ নির্ণয় নয়। ঝুঁকি বেশি হলে পরীক্ষার জন্য চিকিৎসকের সঙ্গে কথা বলুন।',
        en: 'This is a screening estimate only, not a diagnosis. If your risk is elevated, see a doctor for testing.',
      },
      copyText: `Diabetes risk (FINDRISC): score ${fmt(score)} — ${bandLabel.en}. BMI ${fmt(bmi)}.`,
    };
  },
};
