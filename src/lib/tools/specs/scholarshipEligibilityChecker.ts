// Eduvelto — Scholarship Eligibility Checker (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Eligible when the applicant's GPA is at least the minimum GPA
// AND the family's annual income is at most the maximum income.
// Every scholarship sets its own thresholds, so all thresholds
// here are user-entered — no fixed official thresholds are claimed.
// Always check the official circular for the real conditions.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const scholarshipEligibilityCheckerSpec: GeneratedToolSpec = {
  slug: 'scholarship-eligibility-checker',
  category: 'education',
  titleBn: 'বৃত্তি যোগ্যতা পরীক্ষক',
  titleEn: 'Scholarship Eligibility Checker',
  descriptionBn: 'জিপিএ ও পরিবারের আয় বসিয়ে বৃত্তির শর্ত মিলছে কি না তা পরীক্ষা করে দেখুন।',
  descriptionEn: "Enter your GPA and family income to check whether you meet a scholarship's conditions.",
  crumbBn: 'বৃত্তি যোগ্যতা',
  crumbEn: 'Scholarship Eligibility',
  relatedSlugs: ['govt-job-age-calculator', 'education-loan-emi-calculator', 'ssc-hsc-gpa-calculator'],
  icon: 'gradCap',
  keywords: [
    'scholarship eligibility checker', 'am I eligible for scholarship', 'scholarship GPA income check',
    'বৃত্তি যোগ্যতা পরীক্ষক', 'বৃত্তি পাব কি',
  ],
  sourceNote: {
    bn: 'নিয়ম: ব্যবহারকারীর দেওয়া শর্ত — জিপিএ কমপক্ষে ন্যূনতম জিপিএ হতে হবে এবং পরিবারের বার্ষিক আয় সর্বোচ্চ আয়ের মধ্যে থাকতে হবে; প্রতিটি বৃত্তির শর্ত আলাদা (ডিসেম্বর ২০২৬)।',
    en: 'Rule: user-entered conditions — GPA must be at least the minimum GPA and family annual income at most the maximum income; every scholarship sets its own conditions (December 2026).',
  },
  fields: [
    {
      key: 'applicantGpa',
      kind: 'number',
      label: { bn: 'আপনার জিপিএ', en: 'Your GPA' },
      min: 0,
      max: 5,
      step: 0.01,
      defaultValue: 4.5,
    },
    {
      key: 'minimumGpa',
      kind: 'number',
      label: { bn: 'ন্যূনতম জিপিএ', en: 'Minimum GPA required' },
      min: 0,
      max: 5,
      step: 0.01,
      defaultValue: 4,
    },
    {
      key: 'familyIncome',
      kind: 'number',
      label: { bn: 'পরিবারের বার্ষিক আয় (টাকা)', en: 'Family annual income (taka)' },
      min: 0,
      max: 10000000,
      step: 1000,
      defaultValue: 200000,
    },
    {
      key: 'maximumIncome',
      kind: 'number',
      label: { bn: 'সর্বোচ্চ আয়সীমা (টাকা)', en: 'Maximum income allowed (taka)' },
      min: 0,
      max: 10000000,
      step: 1000,
      defaultValue: 300000,
    },
  ],
  example: { inputs: { applicantGpa: 4.5, minimumGpa: 4, familyIncome: 200000, maximumIncome: 300000 }, headline: 'Conditions Met' },
  compute: (inputs) => {
    const gpa = num(inputs.applicantGpa);
    const minGpa = num(inputs.minimumGpa);
    const income = num(inputs.familyIncome);
    const maxIncome = num(inputs.maximumIncome);
    if (![gpa, minGpa, income, maxIncome].every((v) => Number.isFinite(v))) {
      return {
        ok: false,
        error: {
          bn: 'সব মান ঠিকভাবে বসান।',
          en: 'Enter all values correctly.',
        },
      };
    }
    if (gpa < 0 || gpa > 5 || minGpa < 0 || minGpa > 5 || income < 0 || income > 10000000 || maxIncome < 0 || maxIncome > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'জিপিএ ০–৫ এবং আয় ০–১,০০,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'GPA must be between 0 and 5, and income between 0 and 10,000,000 taka.',
        },
      };
    }
    const gpaOk = gpa >= minGpa;
    const incomeOk = income <= maxIncome;
    const eligible = gpaOk && incomeOk;
    const gpaMargin = gpa - minGpa;
    const incomeMargin = maxIncome - income;
    const gpaMarginText = `${gpaMargin >= 0 ? '+' : ''}${fmt(gpaMargin)}`;
    return {
      ok: true,
      // Honesty wording: only the two user-entered conditions are
      // checked, so the headline must not promise eligibility itself.
      headline: eligible ? 'Conditions Met' : 'Conditions Not Met',
      headlineLabel: { bn: 'শর্তের ফলাফল', en: 'Conditions result' },
      tiles: [
        { label: { bn: 'শর্তের ফলাফল', en: 'Conditions result' }, value: eligible ? 'Conditions Met' : 'Conditions Not Met' },
        { label: { bn: 'জিপিএ ব্যবধান', en: 'GPA margin' }, value: gpaMarginText },
        { label: { bn: 'আয়ের ব্যবধান', en: 'Income margin' }, value: `৳${fmt(incomeMargin)}` },
      ],
      note: {
        bn: eligible
          ? 'জিপিএ ও আয়ের শর্ত দুটোই মিলেছে। তবে প্রতিটি বৃত্তির শর্ত আলাদা হয় — আবেদনের আগে অবশ্যই অফিসিয়াল বিজ্ঞপ্তি দেখে নিন।'
          : 'শর্তগুলো পুরোপুরি মেলেনি। প্রতিটি বৃত্তির শর্ত আলাদা হয় — আবেদনের আগে অবশ্যই অফিসিয়াল বিজ্ঞপ্তি দেখে নিন।',
        en: eligible
          ? 'Both the GPA and income conditions are met. Thresholds differ by scholarship, though — always check the official circular before applying.'
          : 'Not all conditions are met. Thresholds differ by scholarship — always check the official circular before applying.',
      },
      copyText: eligible
        ? `Scholarship conditions check: both conditions met (GPA ${fmt(gpa)} vs minimum ${fmt(minGpa)}, income ৳${fmt(income)} vs maximum ৳${fmt(maxIncome)}).`
        : `Scholarship conditions check: conditions not met (GPA ${fmt(gpa)} vs minimum ${fmt(minGpa)}, income ৳${fmt(income)} vs maximum ৳${fmt(maxIncome)}).`,
    };
  },
};
