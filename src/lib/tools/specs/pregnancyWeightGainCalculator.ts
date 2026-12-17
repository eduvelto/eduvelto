// Eduvelto — Pregnancy Weight Gain Calculator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Institute of Medicine (IOM) 2009 recommended total weight gain
// during pregnancy, by pre-pregnancy BMI (National Academies Press,
// "Weight Gain During Pregnancy: Reexamining the Guidelines", 2009):
// underweight (BMI under 18.5): 12.5–18 kg; normal weight
// (18.5–24.9): 11.5–16 kg; overweight (25.0–29.9): 7–11.5 kg;
// obese (30 or higher): 5–9 kg. Individual needs differ, so this
// is a guide only — a doctor advises on each pregnancy.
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

// BMI near a category boundary must not display as the boundary
// (24.996 shown as 25 next to "normal weight"); keep 3 decimals.
function fmtBmi(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}

export const pregnancyWeightGainCalculatorSpec: GeneratedToolSpec = {
  slug: 'pregnancy-weight-gain-calculator',
  category: 'health',
  titleBn: 'গর্ভাবস্থায় ওজন বৃদ্ধি ক্যালকুলেটর',
  titleEn: 'Pregnancy Weight Gain Calculator',
  descriptionBn: 'গর্ভধারণের আগের ওজন ও উচ্চতা থেকে সুপারিশকৃত মোট ওজন বৃদ্ধির পরিসর বের করুন।',
  descriptionEn: 'Enter your pre-pregnancy weight and height to see the recommended total weight gain for your pregnancy.',
  crumbBn: 'ওজন বৃদ্ধি',
  crumbEn: 'Weight Gain',
  relatedSlugs: ['pregnancy-week-calculator', 'pregnancy-due-date-calculator', 'bmi-calculator'],
  icon: 'heart',
  keywords: [
    'pregnancy weight gain calculator', 'IOM weight gain pregnancy BMI', 'how much weight gain in pregnancy',
    'গর্ভাবস্থায় ওজন বৃদ্ধি', 'গর্ভাবস্থায় কত ওজন বাড়বে',
  ],
  sourceNote: {
    bn: 'সুপারিশ: ইনস্টিটিউট অব মেডিসিন (আইওএম) ২০০৯, "Weight Gain During Pregnancy: Reexamining the Guidelines" — গর্ভধারণের আগের বিএমআই অনুযায়ী মোট ওজন বৃদ্ধির পরিসর (ডিসেম্বর ২০২৬)।',
    en: 'Recommendation: Institute of Medicine (IOM) 2009, "Weight Gain During Pregnancy: Reexamining the Guidelines" — total weight-gain ranges by pre-pregnancy BMI (December 2026).',
  },
  fields: [
    {
      key: 'weightKg',
      kind: 'number',
      label: { bn: 'গর্ভধারণের আগের ওজন (কেজি)', en: 'Pre-pregnancy weight (kg)' },
      min: 30,
      max: 200,
      step: 0.1,
      defaultValue: 55,
    },
    {
      key: 'heightCm',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 120,
      max: 200,
      step: 1,
      defaultValue: 160,
    },
  ],
  example: { inputs: { weightKg: 55, heightCm: 160 }, headline: '11.5–16 kg' },
  compute: (inputs) => {
    const weightKg = num(inputs.weightKg);
    const heightCm = num(inputs.heightCm);
    if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm)) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ও উচ্চতা ঠিকভাবে বসান।',
          en: 'Enter your weight and height correctly.',
        },
      };
    }
    if (weightKg < 30 || weightKg > 200 || heightCm < 120 || heightCm > 200) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ৩০–২০০ কেজি এবং উচ্চতা ১২০–২০০ সেমির মধ্যে হতে হবে।',
          en: 'Weight must be between 30 and 200 kg, and height between 120 and 200 cm.',
        },
      };
    }
    const bmi = weightKg / (heightCm / 100) ** 2;
    let categoryBn: string;
    let categoryEn: string;
    let low: number;
    let high: number;
    if (bmi < 18.5) {
      categoryBn = 'কম ওজন';
      categoryEn = 'Underweight';
      low = 12.5;
      high = 18;
    } else if (bmi < 25) {
      categoryBn = 'স্বাভাবিক ওজন';
      categoryEn = 'Normal weight';
      low = 11.5;
      high = 16;
    } else if (bmi < 30) {
      categoryBn = 'বেশি ওজন';
      categoryEn = 'Overweight';
      low = 7;
      high = 11.5;
    } else {
      categoryBn = 'স্থূলতা';
      categoryEn = 'Obese';
      low = 5;
      high = 9;
    }
    const range = `${fmt(low)}–${fmt(high)} kg`;
    return {
      ok: true,
      headline: range,
      headlineLabel: { bn: 'সুপারিশকৃত মোট ওজন বৃদ্ধি', en: 'Recommended total weight gain' },
      tiles: [
        { label: { bn: 'বিএমআই', en: 'BMI' }, value: fmtBmi(bmi) },
        { label: { bn: 'বিএমআই শ্রেণি', en: 'BMI category' }, value: `${categoryBn} / ${categoryEn}` },
        { label: { bn: 'সুপারিশকৃত ওজন বৃদ্ধি', en: 'Recommended gain range' }, value: range },
      ],
      note: {
        bn: 'এটি একটি শিশুর গর্ভাবস্থার জন্য আইওএম ২০০৯-এর সাধারণ সুপারিশ — যমজ বা একাধিক শিশুর ক্ষেত্রে পরিসর আলাদা, আর প্রত্যেকের প্রয়োজনও আলাদা হতে পারে। গর্ভাবস্থায় ওজন নিয়ে সিদ্ধান্তের আগে অবশ্যই চিকিৎসকের পরামর্শ নিন।',
        en: 'This is the general IOM 2009 recommendation for a pregnancy with one baby — the range differs for twins or more, and individual needs can differ. Always consult a doctor before making decisions about weight during pregnancy.',
      },
      copyText: `Pregnancy weight gain: BMI ${fmtBmi(bmi)} (${categoryEn}), recommended total gain ${range}.`,
    };
  },
};
