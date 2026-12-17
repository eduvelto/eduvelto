// Eduvelto — Baby Age Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Exact calendar age between two dates the user enters: birth date
// and an "as of" date. No "today" is used, so the result is fully
// deterministic.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function parseDate(raw: unknown): { y: number; m: number; d: number } | null {
  if (typeof raw !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalizeBanglaDigits(raw.trim()));
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d };
}

export const babyAgeCalculatorSpec: GeneratedToolSpec = {
  slug: 'baby-age-calculator',
  category: 'health',
  titleBn: 'শিশুর বয়স ক্যালকুলেটর',
  titleEn: 'Baby Age Calculator',
  descriptionBn: 'শিশুর জন্মতারিখ ও একটি নির্দিষ্ট তারিখ বসিয়ে বছর, মাস ও দিনে তার সঠিক বয়স বের করুন।',
  descriptionEn: 'Enter a baby’s birth date and an “as of” date to find the exact age in years, months and days.',
  crumbBn: 'শিশুর বয়স',
  crumbEn: 'Baby Age',
  relatedSlugs: ['age-calculator', 'date-difference-calculator', 'pregnancy-due-date-calculator'],
  icon: 'heart',
  keywords: [
    'baby age calculator', 'how old is my baby', 'baby age in months and days',
    'শিশুর বয়স ক্যালকুলেটর', 'শিশুর বয়স মাসে',
  ],
  sourceNote: {
    bn: 'পঞ্জিকার হিসাবে দুটি তারিখের পার্থক্য — আপনার দেওয়া তারিখ দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Calendar arithmetic between the two dates you enter (December 2026).',
  },
  fields: [
    {
      key: 'birthDate',
      kind: 'date',
      label: { bn: 'জন্মতারিখ', en: 'Birth date' },
      defaultText: '2025-06-15',
    },
    {
      key: 'asOfDate',
      kind: 'date',
      label: { bn: 'কোন তারিখ পর্যন্ত', en: 'Age as of date' },
      defaultText: '2026-12-03',
    },
  ],
  example: { inputs: { birthDate: '2025-06-15', asOfDate: '2026-12-03' }, headline: '1 বছর, 5 মাস, 18 দিন' },
  compute: (inputs) => {
    const birth = parseDate(inputs.birthDate);
    const asOf = parseDate(inputs.asOfDate);
    if (birth === null || asOf === null) {
      return {
        ok: false,
        error: {
          bn: 'জন্মতারিখ ও "কোন তারিখ পর্যন্ত" — দুটোই সঠিকভাবে বসান (বছর-মাস-দিন)।',
          en: 'Enter both the birth date and the “as of” date correctly (year-month-day).',
        },
      };
    }
    const birthMs = Date.UTC(birth.y, birth.m - 1, birth.d);
    const asOfMs = Date.UTC(asOf.y, asOf.m - 1, asOf.d);
    if (birth.y < 1900 || asOf.y > 2200) {
      return {
        ok: false,
        error: {
          bn: 'তারিখ বাস্তবসম্মত সীমার বাইরে — জন্মতারিখ ঠিক আছে কি না দেখুন।',
          en: 'The dates are outside a realistic range — check the birth date.',
        },
      };
    }
    if (asOfMs < birthMs) {
      return {
        ok: false,
        error: {
          bn: '"কোন তারিখ পর্যন্ত" জন্মতারিখের দিন বা তার পরে হতে হবে।',
          en: 'The “as of” date must be on or after the birth date.',
        },
      };
    }
    let years = asOf.y - birth.y;
    let months = asOf.m - birth.m;
    let days = asOf.d - birth.d;
    // Borrow repeatedly: 31 Jan -> 1 Mar borrows February (28) and is
    // still negative, so January (31) must be borrowed too — a single
    // borrow headlined "-2 days" (depth18B).
    let borrowY = asOf.y;
    let borrowM = asOf.m;
    while (days < 0) {
      months -= 1;
      borrowM -= 1;
      if (borrowM === 0) {
        borrowM = 12;
        borrowY -= 1;
      }
      days += new Date(Date.UTC(borrowY, borrowM, 0)).getUTCDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.round((asOfMs - birthMs) / 86400000);
    if (totalDays > 150 * 366) {
      return {
        ok: false,
        error: {
          bn: 'তারিখ দুটির ব্যবধান অনেক বেশি — জন্মতারিখ ঠিক আছে কি না দেখুন।',
          en: 'The gap between the two dates is too large — check the birth date.',
        },
      };
    }
    const totalMonths = years * 12 + months;
    const totalWeeks = totalDays / 7;
    return {
      ok: true,
      headline: `${years} বছর, ${months} মাস, ${days} দিন`,
      headlineLabel: { bn: 'শিশুর বয়স', en: 'Baby’s age' },
      tiles: [
        { label: { bn: 'মোট দিন', en: 'Total days' }, value: fmt(totalDays) },
        { label: { bn: 'মোট সপ্তাহ', en: 'Total weeks' }, value: fmt(totalWeeks) },
        { label: { bn: 'মোট মাস', en: 'Total months' }, value: fmt(totalMonths) },
      ],
      note: {
        bn: 'এটি পঞ্জিকার সঠিক বয়স। শিশুর বৃদ্ধি বা স্বাস্থ্য নিয়ে প্রশ্ন থাকলে ডাক্তারের পরামর্শ নিন।',
        en: 'This is the exact calendar age. Consult a doctor with any questions about a baby’s growth or health.',
      },
      copyText: `Baby age: ${years} year(s), ${months} month(s), ${days} day(s) — ${fmt(totalDays)} days in total.`,
    };
  },
};
