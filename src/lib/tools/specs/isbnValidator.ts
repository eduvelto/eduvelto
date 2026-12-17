// Eduvelto — ISBN Validator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// ISBN-10 (ISO 2108): weights 10..1 on the ten digits, sum must be a
// multiple of 11; a check value of 10 is written as X.
// ISBN-13 (ISO 2108:2017): first 12 digits weighted alternately 1 and 3,
// check digit = (10 − (sum mod 10)) mod 10.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

export const isbnValidatorSpec: GeneratedToolSpec = {
  slug: 'isbn-validator',
  category: 'developer',
  titleBn: 'আইএসবিএন চেকার',
  titleEn: 'ISBN Validator',
  descriptionBn: 'বইয়ের আইএসবিএন-১০ বা আইএসবিএন-১৩ নম্বরের চেক ডিজিট মিলিয়ে দেখুন সেটি ঠিক আছে কি না।',
  descriptionEn: 'Check whether a book’s ISBN-10 or ISBN-13 number passes its check-digit test.',
  crumbBn: 'আইএসবিএন চেকার',
  crumbEn: 'ISBN Checker',
  relatedSlugs: ['barcode-generator', 'credit-card-validator', 'ip-checker'],
  icon: 'bookStar',
  keywords: [
    'isbn validator', 'isbn check digit calculator', 'isbn-10 isbn-13 checker',
    'আইএসবিএন চেকার', 'আইএসবিএন যাচাই', 'বইয়ের আইএসবিএন নম্বর',
  ],
  sourceNote: {
    bn: 'নিয়ম: ISO 2108 — ISBN-10-এ ১০ থেকে ১ পর্যন্ত ওজন, যোগফল ১১-এর গুণিতক; ISBN-13-এ ১ ও ৩ ওজন, যোগফল ১০-এর গুণিতক (ডিসেম্বর ২০২৬)।',
    en: 'Rules: ISO 2108 — ISBN-10 uses weights 10 down to 1 with the sum a multiple of 11; ISBN-13 uses weights 1 and 3 with the sum a multiple of 10 (December 2026).',
  },
  fields: [
    {
      key: 'isbn',
      kind: 'text',
      label: { bn: 'আইএসবিএন নম্বর', en: 'ISBN number' },
      placeholder: { bn: 'যেমন: 978-3-16-148410-0', en: 'e.g. 978-3-16-148410-0' },
      defaultText: '978-3-16-148410-0',
    },
  ],
  example: { inputs: { isbn: '978-3-16-148410-0' }, headline: 'Valid ISBN-13' },
  compute: (inputs) => {
    // Text only (a plain integer number is also accepted): boolean /
    // array / object inputs must not stringify into a fake ISBN.
    // Bangla digits are normalised so ৯৭৮-… checks like 978-… (depth20A).
    const rawInput = inputs.isbn;
    const raw = (typeof rawInput === 'string'
      ? normalizeBanglaDigits(rawInput)
      : typeof rawInput === 'number' && Number.isSafeInteger(rawInput)
        ? String(rawInput)
        : ''
    ).trim().toUpperCase().replace(/[-\s]/g, '');
    if (!raw) {
      return {
        ok: false,
        error: {
          bn: 'আইএসবিএন নম্বরটি বসান।',
          en: 'Enter the ISBN number.',
        },
      };
    }
    let kind: 'ISBN-10' | 'ISBN-13' | null = null;
    let valid = false;
    let expected = '';
    if (raw.length === 10) {
      kind = 'ISBN-10';
      if (!/^\d{9}[\dX]$/.test(raw)) {
        return {
          ok: false,
          error: {
            bn: 'ISBN-10-এ প্রথম ৯টি সংখ্যা ও শেষে একটি সংখ্যা বা X থাকতে হবে।',
            en: 'An ISBN-10 needs nine digits followed by a digit or X.',
          },
        };
      }
      let sum = 0;
      for (let i = 0; i < 9; i += 1) sum += Number(raw[i]) * (10 - i);
      const check = (11 - (sum % 11)) % 11;
      expected = check === 10 ? 'X' : String(check);
      valid = raw[9] === expected;
    } else if (raw.length === 13) {
      kind = 'ISBN-13';
      if (!/^97[89]\d{10}$/.test(raw)) {
        return {
          ok: false,
          error: {
            bn: 'ISBN-13-এ ৯৭৮ বা ৯৭৯ দিয়ে শুরু হওয়া ১৩টি সংখ্যা থাকতে হবে।',
            en: 'An ISBN-13 needs 13 digits starting with 978 or 979.',
          },
        };
      }
      let sum = 0;
      for (let i = 0; i < 12; i += 1) sum += Number(raw[i]) * (i % 2 === 0 ? 1 : 3);
      expected = String((10 - (sum % 10)) % 10);
      valid = raw[12] === expected;
    } else {
      return {
        ok: false,
        error: {
          bn: 'আইএসবিএন ১০ বা ১৩ অক্ষরের হতে হবে — হাইফেন বাদে গুনে দেখুন।',
          en: 'An ISBN must be 10 or 13 characters long, not counting hyphens.',
        },
      };
    }
    const headline = valid ? `Valid ${kind}` : `Invalid ${kind}`;
    return {
      ok: true,
      headline,
      headlineLabel: { bn: 'ফলাফল', en: 'Result' },
      tiles: [
        { label: { bn: 'ধরন', en: 'Type' }, value: kind },
        { label: { bn: 'আপনার নম্বর', en: 'Your number' }, value: raw },
        { label: { bn: 'ঠিক চেক ডিজিট', en: 'Correct check digit' }, value: expected },
      ],
      note: {
        bn: valid
          ? 'চেক ডিজিট মিলেছে — নম্বরটি ঠিকভাবে লেখা হয়েছে। তবে এটি শুধু গাণিতিক যাচাই; বইটি সত্যিই আছে কি না, তা এতে বোঝা যায় না।'
          : `চেক ডিজিট মেলেনি — শেষ অক্ষরটি ${expected} হওয়া উচিত ছিল। নম্বরটি আবার মিলিয়ে দেখুন, হয়তো কোনো সংখ্যা ভুল লেখা হয়েছে।`,
        en: valid
          ? 'The check digit matches — the number is written correctly. This is only a mathematical check; it does not prove the book exists.'
          : `The check digit does not match — the last character should have been ${expected}. Check the number again; a digit may be mistyped.`,
      },
      copyText: `${raw}: ${headline} (correct check digit ${expected}).`,
    };
  },
};
