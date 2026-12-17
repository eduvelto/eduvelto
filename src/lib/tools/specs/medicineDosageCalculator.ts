// Eduvelto — Medicine Dosage Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Per dose (mg) = weight (kg) × prescribed dose (mg/kg per dose);
// per day (mg) = per dose × doses per day. Example: 20 kg ×
// 15 mg/kg = 300 mg per dose; 3 doses a day = 900 mg a day.
// REFERENCE ONLY — the page note states clearly that medicine must
// always be taken exactly as the doctor prescribed, never on a
// calculator's say-so.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth20B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const medicineDosageCalculatorSpec: GeneratedToolSpec = {
  slug: 'medicine-dosage-calculator',
  category: 'health',
  titleBn: 'ওষুধের ডোজ ক্যালকুলেটর',
  titleEn: 'Medicine Dosage Calculator',
  descriptionBn: 'ওজন ও নির্ধারিত ডোজ থেকে প্রতি ডোজে ও দিনে কত মিলিগ্রাম ওষুধ লাগবে, তা বের করুন।',
  descriptionEn: 'Work out the milligrams per dose and per day from body weight and the prescribed dose.',
  crumbBn: 'ওষুধের ডোজ',
  crumbEn: 'Medicine Dosage',
  relatedSlugs: ['bmi-calculator', 'body-fat-calculator', 'daily-protein-calculator'],
  icon: 'flask',
  keywords: [
    'medicine dosage calculator', 'mg per kg dose calculator', 'dose by weight',
    'ওষুধের ডোজ ক্যালকুলেটর', 'ওজন অনুযায়ী ওষুধের ডোজ', 'মিলিগ্রাম প্রতি কেজি',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া সংখ্যা দিয়ে হিসাব; ডোজ সবসময় চিকিৎসকের প্রেসক্রিপশন অনুযায়ী নিতে হবে।',
    en: 'Calculated only from the figures you enter; the dose must always follow your doctor’s prescription.',
  },
  fields: [
    {
      key: 'weight',
      kind: 'number',
      label: { bn: 'ওজন (কেজি)', en: 'Body weight (kg)' },
      min: 1,
      max: 300,
      step: 0.5,
      defaultValue: 20,
    },
    {
      key: 'dosePerKg',
      kind: 'number',
      label: { bn: 'নির্ধারিত ডোজ (মিগ্রা/কেজি প্রতি ডোজ)', en: 'Prescribed dose (mg/kg per dose)' },
      hint: { bn: 'চিকিৎসক যে ডোজ লিখে দিয়েছেন, শুধু সেটাই বসান।', en: 'Enter only the dose your doctor prescribed.' },
      min: 0.1,
      max: 100,
      step: 0.5,
      defaultValue: 15,
    },
    {
      key: 'dosesPerDay',
      kind: 'number',
      label: { bn: 'দিনে কত ডোজ', en: 'Doses per day' },
      min: 1,
      max: 6,
      step: 1,
      defaultValue: 3,
    },
  ],
  example: { inputs: { weight: 20, dosePerKg: 15, dosesPerDay: 3 }, headline: '300 mg' },
  compute: (inputs) => {
    const weight = num(inputs.weight);
    const dosePerKg = num(inputs.dosePerKg);
    const doses = num(inputs.dosesPerDay);
    if (!Number.isFinite(weight) || !Number.isFinite(dosePerKg) || !Number.isFinite(doses)) {
      return {
        ok: false,
        error: {
          bn: 'ওজন, নির্ধারিত ডোজ ও দিনে ডোজের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the weight, prescribed dose and doses per day correctly.',
        },
      };
    }
    if (weight < 1 || weight > 300) {
      return {
        ok: false,
        error: {
          bn: 'ওজন ১ থেকে ৩০০ কেজির মধ্যে হতে হবে।',
          en: 'Weight must be between 1 and 300 kg.',
        },
      };
    }
    if (dosePerKg < 0.1 || dosePerKg > 100) {
      return {
        ok: false,
        error: {
          bn: 'নির্ধারিত ডোজ ০.১ থেকে ১০০ মিগ্রা/কেজির মধ্যে হতে হবে।',
          en: 'The prescribed dose must be between 0.1 and 100 mg/kg.',
        },
      };
    }
    if (doses < 1 || doses > 6 || !Number.isInteger(doses)) {
      return {
        ok: false,
        error: {
          bn: 'দিনে ডোজের সংখ্যা ১ থেকে ৬-এর মধ্যে হতে হবে।',
          en: 'Doses per day must be between 1 and 6.',
        },
      };
    }
    const perDose = weight * dosePerKg;
    const perDay = perDose * doses;
    return {
      ok: true,
      headline: `${fmt(perDose)} mg`,
      headlineLabel: { bn: 'প্রতি ডোজে', en: 'Per dose' },
      tiles: [
        { label: { bn: 'দিনে মোট', en: 'Total per day' }, value: `${fmt(perDay)} mg` },
        { label: { bn: 'দিনে ডোজ', en: 'Doses per day' }, value: `${fmt(doses)}` },
        { label: { bn: 'ওজন', en: 'Body weight' }, value: `${fmt(weight)} kg` },
      ],
      note: {
        bn: 'এই হিসাব শুধু তথ্যের জন্য — ওষুধ সবসময় চিকিৎসকের প্রেসক্রিপশন অনুযায়ী খাবেন। ক্যালকুলেটরের কথায় কখনো ওষুধ খাবেন না, ডোজ বদলাবেন না। সংখ্যা বসানোর সময় দশমিকের জায়গা প্রেসক্রিপশনের সঙ্গে মিলিয়ে নিন — দশমিক সরে গেলে হিসাব দশ গুণ বদলে যায়।',
        en: 'This is for reference only — always take medicine exactly as your doctor prescribed. Never take medicine, or change a dose, on a calculator’s say-so. Check the decimal point against the prescription — a misplaced decimal changes the arithmetic tenfold.',
      },
      copyText: `Dose: ${fmt(perDose)} mg per dose, ${fmt(perDay)} mg per day (${fmt(weight)} kg × ${fmt(dosePerKg)} mg/kg, ${fmt(doses)} doses a day). Reference only — follow your doctor.`,
    };
  },
};
