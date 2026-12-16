// Eduvelto — Tuition Fee Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// One semester's cost from per-credit fee, credits, a one-time admission
// fee and the semester fee. All fees are user-entered; the admission fee
// is counted once (first year only) in the yearly and 4-year totals.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const tuitionFeeCalculatorSpec: GeneratedToolSpec = {
  slug: 'tuition-fee-calculator',
  category: 'education',
  titleBn: 'টিউশন ফি ক্যালকুলেটর',
  titleEn: 'Tuition Fee Calculator',
  descriptionBn: 'প্রতি ক্রেডিট ফি, ক্রেডিট সংখ্যা, ভর্তি ফি ও সেমিস্টার ফি দিয়ে এক সেমিস্টারের মোট খরচ হিসাব করুন।',
  descriptionEn: 'Work out one semester’s total cost from the per-credit fee, credits, admission fee and semester fee.',
  crumbBn: 'টিউশন ফি',
  crumbEn: 'Tuition Fee',
  relatedSlugs: ['loan-emi-calculator', 'compound-interest-calculator', 'savings-goal-calculator'],
  icon: 'calculator',
  keywords: [
    'tuition fee calculator', 'semester fee calculator', 'university fee calculator',
    'per credit fee', 'টিউশন ফি ক্যালকুলেটর', 'সেমিস্টার ফি হিসাব',
  ],
  sourceNote: {
    bn: 'সব ফি আপনার দেওয়া — বিশ্ববিদ্যালয়ের সঙ্গে মিলিয়ে নিন।',
    en: 'All fees are user-entered — confirm them with the university.',
  },
  fields: [
    {
      key: 'perCreditFee',
      kind: 'number',
      label: { bn: 'প্রতি ক্রেডিট ফি (৳)', en: 'Per-credit fee (৳)' },
      min: 0,
      step: 1,
      defaultValue: 5000,
    },
    {
      key: 'credits',
      kind: 'number',
      label: { bn: 'এই সেমিস্টারে ক্রেডিট', en: 'Credits this semester' },
      min: 0,
      step: 1,
      defaultValue: 12,
    },
    {
      key: 'admissionFee',
      kind: 'number',
      label: { bn: 'ভর্তি ফি (৳, একবার)', en: 'Admission fee (৳, one-time)' },
      min: 0,
      step: 1,
      defaultValue: 10000,
    },
    {
      key: 'semesterFee',
      kind: 'number',
      label: { bn: 'সেমিস্টার ফি (৳)', en: 'Semester fee (৳)' },
      min: 0,
      step: 1,
      defaultValue: 5000,
    },
  ],
  example: { inputs: { perCreditFee: 5000, credits: 12, admissionFee: 10000, semesterFee: 5000 }, headline: '৳75,000' },
  compute: (inputs) => {
    const perCredit = Number(inputs.perCreditFee);
    const credits = Number(inputs.credits);
    const admission = Number(inputs.admissionFee);
    const semester = Number(inputs.semesterFee);
    if (![perCredit, credits, admission, semester].every(Number.isFinite)
      || perCredit < 0 || credits < 0 || admission < 0 || semester < 0) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো ঘরে ০ বা তার বেশি সংখ্যা বসান।',
          en: 'Enter 0 or a larger number in every field.',
        },
      };
    }
    const recurring = perCredit * credits + semester;
    const semesterTotal = recurring + admission;
    const perYear = recurring * 2 + admission;
    const fourYear = recurring * 8 + admission;
    if (!Number.isFinite(semesterTotal) || !Number.isFinite(fourYear)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো ফি ঠিকভাবে বসান।',
          en: 'Enter all the fees correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `৳${fmt(semesterTotal)}`,
      headlineLabel: { bn: 'এক সেমিস্টারের মোট খরচ', en: 'Total cost for one semester' },
      tiles: [
        { label: { bn: 'এক বছরের খরচ (২ সেমিস্টার)', en: 'Cost per year (2 semesters)' }, value: `৳${fmt(perYear)}` },
        { label: { bn: '৪ বছরের মোট খরচ (৮ সেমিস্টার)', en: 'Total for 4 years (8 semesters)' }, value: `৳${fmt(fourYear)}` },
      ],
      note: {
        bn: 'ভর্তি ফি একবারই ধরা হয়েছে — বছরের ও ৪ বছরের হিসাবে শুধু প্রথমবার যোগ করা হয়েছে।',
        en: 'The admission fee is counted once — it is added only in the first year of the yearly and 4-year totals.',
      },
      copyText: `Semester total: ৳${fmt(semesterTotal)} (per-credit ৳${fmt(perCredit)} x ${fmt(credits)} credits + admission ৳${fmt(admission)} + semester fee ৳${fmt(semester)})`,
    };
  },
};
