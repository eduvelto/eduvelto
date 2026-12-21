// Eduvelto — Body Water Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Watson formula (Watson, Watson & Batt, American Journal of
// Clinical Nutrition, 1980): men TBW (L) = 2.447 − 0.09156 × age
// + 0.1074 × height (cm) + 0.3362 × weight (kg); women TBW (L) =
// −2.097 + 0.1069 × height + 0.2466 × weight. Example: male, 30 y,
// 170 cm, 70 kg → 41.49 L (59.27% of body weight).
//
// NOTE on the male age term: published sources print it two ways —
// 0.09156 (Merck Manual, OmniCalculator and most calculators) and
// 0.09516 (Medscape / QxMD, and the 1997 JASN paper quoting Watson).
// This tool follows the 0.09156 printing, as the brief did; at age
// 30 the difference is 0.11 L (41.49 vs 41.38). The note on the page
// says so plainly.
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

export const bodyWaterCalculatorSpec: GeneratedToolSpec = {
  slug: 'body-water-calculator',
  category: 'health',
  titleBn: 'শরীরের পানি ক্যালকুলেটর',
  titleEn: 'Body Water Calculator',
  descriptionBn: 'বয়স, উচ্চতা ও ওজন থেকে ওয়াটসন সূত্রে শরীরে মোট পানির পরিমাণ অনুমান করুন।',
  descriptionEn: 'Estimate your total body water from your age, height and weight using the Watson formula.',
  crumbBn: 'শরীরের পানি',
  crumbEn: 'Body Water',
  relatedSlugs: ['water-intake-calculator', 'bmi-calculator', 'body-fat-calculator'],
  icon: 'droplet',
  keywords: [
    'body water calculator', 'total body water watson formula', 'body water percentage',
    'শরীরের পানি ক্যালকুলেটর', 'শরীরে কত পানি আছে', 'ওয়াটসন সূত্র',
  ],
  sourceNote: {
    bn: 'Watson, Watson ও Batt, American Journal of Clinical Nutrition, ১৯৮০। পুরুষের বয়স-গুণাঙ্ক কিছু উৎসে ০.০৯৫১৬ ছাপা হয়; এখানে Merck Manual-এর ০.০৯১৫৬ ব্যবহার করা হয়েছে।',
    en: 'Watson, Watson & Batt, American Journal of Clinical Nutrition, 1980. Some sources print 0.09516 for the male age term; this tool uses the 0.09156 printing (Merck Manual).',
  },
  fields: [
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
      key: 'age',
      kind: 'number',
      label: { bn: 'বয়স (বছর)', en: 'Age (years)' },
      hint: { bn: 'বয়স শুধু পুরুষের হিসাবে ধরা হয় — নারীদের সূত্রে বয়সের পদ নেই।', en: 'Age is only used in the male formula — the female formula has no age term.' },
      min: 17,
      max: 100,
      step: 1,
      defaultValue: 30,
    },
    {
      key: 'height',
      kind: 'number',
      label: { bn: 'উচ্চতা (সেমি)', en: 'Height (cm)' },
      min: 120,
      max: 220,
      step: 1,
      defaultValue: 170,
    },
    {
      key: 'weight',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Weight (kg)' },
      min: 30,
      max: 250,
      step: 0.5,
      defaultValue: 70,
    },
  ],
  example: { inputs: { sex: 'male', age: 30, height: 170, weight: 70 }, headline: '41.49 L' },
  compute: (inputs) => {
    const sex = typeof inputs.sex === 'string' ? inputs.sex : '';
    const age = num(inputs.age);
    const height = num(inputs.height);
    const weight = num(inputs.weight);
    if (sex !== 'male' && sex !== 'female') {
      return {
        ok: false,
        error: {
          bn: 'লিঙ্গ বাছুন — পুরুষ বা নারী।',
          en: 'Choose a sex — male or female.',
        },
      };
    }
    if (!Number.isFinite(age) || !Number.isFinite(height) || !Number.isFinite(weight)) {
      return {
        ok: false,
        error: {
          bn: 'বয়স, উচ্চতা ও ওজন ঠিকভাবে বসান।',
          en: 'Enter the age, height and weight correctly.',
        },
      };
    }
    if (age < 17 || age > 100) {
      return {
        ok: false,
        error: {
          bn: 'বয়স ১৭ থেকে ১০০ বছরের মধ্যে হতে হবে।',
          en: 'Age must be between 17 and 100 years.',
        },
      };
    }
    if (height < 120 || height > 220) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ১২০ থেকে ২২০ সেমির মধ্যে হতে হবে।',
          en: 'Height must be between 120 and 220 cm.',
        },
      };
    }
    if (weight < 30 || weight > 250) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ৩০ থেকে ২৫০ কেজির মধ্যে হতে হবে।',
          en: 'Weight must be between 30 and 250 kg.',
        },
      };
    }
    const tbw =
      sex === 'male'
        ? 2.447 - 0.09156 * age + 0.1074 * height + 0.3362 * weight
        : -2.097 + 0.1069 * height + 0.2466 * weight;
    const pct = (tbw / weight) * 100;
    // In-range extremes (e.g. man, 17 y, 220 cm, 30 kg) make Watson
    // return 115% of body weight — impossible. Reject instead of
    // printing it as a result.
    if (pct > 75) {
      return {
        ok: false,
        error: {
          bn: 'উচ্চতা ও ওজনের এই জুটির জন্য সূত্রটি অবাস্তব ফল দিচ্ছে — মাপ দুটি ঠিক আছে কি না দেখুন।',
          en: 'For this height and weight pair the formula gives an impossible result — check both measurements.',
        },
      };
    }
    const band = sex === 'male' ? '50–66%' : '42–54%';
    return {
      ok: true,
      headline: `${fmt(tbw)} L`,
      headlineLabel: { bn: 'শরীরে মোট পানি', en: 'Total body water' },
      tiles: [
        { label: { bn: 'ওজনের শতাংশ', en: 'Share of body weight' }, value: `${fmt(pct)}%` },
        { label: { bn: 'সাধারণ সীমা', en: 'Typical range' }, value: band },
        { label: { bn: 'ওজন', en: 'Body weight' }, value: `${fmt(weight)} kg` },
      ],
      note: {
        bn: 'এটি জনসংখ্যার ওপর ভিত্তি করে অনুমান — সাধারণত পুরুষের শরীরের ৫৮±৮% ও নারীর ৪৮±৬% পানি। শিশু, গর্ভবতী বা অতিরিক্ত ওজনের ক্ষেত্রে সূত্রটি নির্ভরযোগ্য নয়।',
        en: 'This is a population estimate — typically 58±8% of body weight for men and 48±6% for women. The formula is not reliable for children, pregnancy or severe obesity.',
      },
      copyText: `Total body water: ${fmt(tbw)} L (${fmt(pct)}% of body weight) — ${sex}, ${fmt(age)} years, ${fmt(height)} cm, ${fmt(weight)} kg.`,
    };
  },
};
