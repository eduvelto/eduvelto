// Eduvelto — Blood Donation Eligibility Checker (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Basic WHO rules (who.int, "Who can give blood"): age 18–65, weight at
// least 50 kg. Minimum whole-blood interval: 12 weeks (84 days) for men,
// 16 weeks (112 days) for women. This checks only these basic rules —
// health, medicines and other conditions are screened at the blood bank,
// so this is information only, never a guarantee.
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

export const bloodDonationEligibilityCheckerSpec: GeneratedToolSpec = {
  slug: 'blood-donation-eligibility-checker',
  category: 'health',
  titleBn: 'রক্তদান যোগ্যতা পরীক্ষক',
  titleEn: 'Blood Donation Eligibility Checker',
  descriptionBn: 'বয়স, ওজন ও শেষ রক্তদানের পর কত দিন পেরিয়েছে — এই নিয়মগুলো মিলিয়ে রক্তদানের যোগ্যতা দেখুন।',
  descriptionEn: 'Check the basic age, weight and gap-since-last-donation rules to see whether you may be able to donate blood.',
  crumbBn: 'রক্তদান',
  crumbEn: 'Blood Donation',
  relatedSlugs: ['blood-pressure-checker', 'blood-sugar-checker', 'heart-rate-zone-calculator'],
  icon: 'heart',
  keywords: [
    'blood donation eligibility', 'who can donate blood', 'blood donor age weight',
    'blood donation interval weeks', 'রক্তদান যোগ্যতা', 'রক্ত দিতে পারব কি',
  ],
  sourceNote: {
    bn: 'নিয়ম: বিশ্ব স্বাস্থ্য সংস্থা (ডব্লিউএইচও), "Who can give blood" — বয়স ১৮–৬৫, ওজন কমপক্ষে ৫০ কেজি, বিরতি পুরুষ ১২ সপ্তাহ / নারী ১৬ সপ্তাহ (ডিসেম্বর ২০২৬)।',
    en: 'Rules: World Health Organization (WHO), "Who can give blood" — age 18–65, weight at least 50 kg, interval 12 weeks men / 16 weeks women (December 2026).',
  },
  fields: [
    {
      key: 'age',
      kind: 'number',
      label: { bn: 'বয়স (বছর)', en: 'Age (years)' },
      min: 0,
      step: 1,
      defaultValue: 25,
    },
    {
      key: 'weight',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Weight (kg)' },
      min: 0,
      step: 0.1,
      defaultValue: 60,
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
      key: 'daysSince',
      kind: 'number',
      label: { bn: 'শেষ রক্তদানের পর দিন (কখনো দেননি: ০)', en: 'Days since last donation (never donated: 0)' },
      min: 0,
      step: 1,
      defaultValue: 100,
    },
  ],
  example: { inputs: { age: 25, weight: 60, sex: 'male', daysSince: 100 }, headline: 'Eligible' },
  compute: (inputs) => {
    const age = num(inputs.age);
    const weight = num(inputs.weight);
    const sex = typeof inputs.sex === 'string' ? inputs.sex : inputs.sex == null ? 'male' : '';
    const daysSince = num(inputs.daysSince);
    // Blank daysSince previously became 0 = "never donated" -> Eligible.
    if (![age, weight, daysSince].every((v) => Number.isFinite(v) && v >= 0)
      || !Number.isInteger(age) || !Number.isInteger(daysSince)
      || age > 120 || weight > 500 || daysSince > 36500 || (sex !== 'male' && sex !== 'female')) {
      return {
        ok: false,
        error: {
          bn: 'সব মান ঠিকভাবে বসান।',
          en: 'Enter all values correctly.',
        },
      };
    }
    const required = sex === 'female' ? 112 : 84;
    const reasonsBn: string[] = [];
    const reasonsEn: string[] = [];
    if (age < 18 || age > 65) {
      reasonsBn.push('বয়স ১৮–৬৫ বছরের মধ্যে হতে হবে');
      reasonsEn.push('age must be between 18 and 65');
    }
    if (weight < 50) {
      reasonsBn.push('ওজন কমপক্ষে ৫০ কেজি হতে হবে');
      reasonsEn.push('weight must be at least 50 kg');
    }
    if (daysSince > 0 && daysSince < required) {
      reasonsBn.push(`শেষ রক্তদানের পর কমপক্ষে ${required} দিন পেরোতে হবে (আরও ${fmt(required - daysSince)} দিন বাকি)`);
      reasonsEn.push(`at least ${required} days must pass since the last donation (${fmt(required - daysSince)} more days to wait)`);
    }
    const eligible = reasonsBn.length === 0;
    return {
      ok: true,
      headline: eligible ? 'Eligible' : 'Not Eligible',
      headlineLabel: { bn: 'রক্তদানের যোগ্যতা', en: 'Donation eligibility' },
      tiles: [
        { label: { bn: 'বয়স', en: 'Age' }, value: `${fmt(age)} বছর` },
        { label: { bn: 'ওজন', en: 'Weight' }, value: `${fmt(weight)} kg` },
        { label: { bn: 'প্রয়োজনীয় বিরতি', en: 'Required gap' }, value: `${required} দিন` },
      ],
      note: eligible
        ? {
            bn: 'মৌলিক নিয়মগুলো মিলেছে। তবে স্বাস্থ্য, ওষুধ ও অন্যান্য বিষয় রক্তদান কেন্দ্রে যাচাই করা হয় — এটাই চূড়ান্ত সিদ্ধান্ত নয়।',
            en: 'The basic rules are met. Health, medicines and other factors are still screened at the blood bank — this is not the final decision.',
          }
        : {
            bn: `যোগ্য নয়: ${reasonsBn.join(' ; ')}।`,
            en: `Not eligible: ${reasonsEn.join('; ')}.`,
          },
      copyText: eligible
        ? `Blood donation: eligible (age ${fmt(age)}, ${fmt(weight)} kg)`
        : `Blood donation: not eligible — ${reasonsEn.join('; ')}`,
    };
  },
};
