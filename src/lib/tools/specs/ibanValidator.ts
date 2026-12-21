// Eduvelto — IBAN Validator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// ISO 13616 / ISO 7064 MOD 97-10: strip spaces, uppercase, move the first
// four characters to the end, replace letters with two digits (A=10 …
// Z=35) and take the remainder mod 97 — a valid IBAN leaves exactly 1.
// Check digits must be 02–98. The remainder is folded digit by digit so
// no big-number type is needed.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

export const ibanValidatorSpec: GeneratedToolSpec = {
  slug: 'iban-validator',
  category: 'developer',
  titleBn: 'আইব্যান চেকার',
  titleEn: 'IBAN Validator',
  descriptionBn: 'ব্যাংক অ্যাকাউন্টের আইব্যান নম্বর ISO 13616 mod-97 নিয়মে ঠিক আছে কি না, যাচাই করুন।',
  descriptionEn: 'Check an International Bank Account Number against the ISO 13616 mod-97 rule.',
  crumbBn: 'আইব্যান চেকার',
  crumbEn: 'IBAN Checker',
  relatedSlugs: ['credit-card-validator', 'currency-remittance-calculator', 'bank-emi-dps-fdr-calculator'],
  icon: 'hash',
  keywords: [
    'iban validator', 'iban check mod 97', 'international bank account number checker',
    'আইব্যান চেকার', 'আইব্যান যাচাই', 'ব্যাংক অ্যাকাউন্ট নম্বর যাচাই',
  ],
  sourceNote: {
    bn: 'নিয়ম: ISO 13616 / ISO 7064 MOD 97-10 — প্রথম ৪ অক্ষর শেষে নিয়ে অক্ষরকে সংখ্যায় বদলে ৯৭ দিয়ে ভাগশেষ ১ হতে হবে (ডিসেম্বর ২০২৬)।',
    en: 'Rules: ISO 13616 / ISO 7064 MOD 97-10 — move the first 4 characters to the end, turn letters into numbers, and the remainder mod 97 must be 1 (December 2026).',
  },
  fields: [
    {
      key: 'iban',
      kind: 'text',
      label: { bn: 'আইব্যান নম্বর', en: 'IBAN number' },
      placeholder: { bn: 'যেমন: GB29 NWBK 6016 1331 9268 19', en: 'e.g. GB29 NWBK 6016 1331 9268 19' },
      defaultText: 'GB29 NWBK 6016 1331 9268 19',
    },
  ],
  example: { inputs: { iban: 'GB29 NWBK 6016 1331 9268 19' }, headline: 'Valid IBAN' },
  compute: (inputs) => {
    const raw = normalizeBanglaDigits(typeof inputs.iban === 'string' ? inputs.iban : '').trim().toUpperCase().replace(/[\s-]+/g, '');
    if (!raw) {
      return {
        ok: false,
        error: {
          bn: 'আইব্যান নম্বরটি বসান।',
          en: 'Enter the IBAN number.',
        },
      };
    }
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(raw)) {
      return {
        ok: false,
        error: {
          bn: 'আইব্যানে ২টি দেশের অক্ষর, ২টি চেক সংখ্যা ও তারপর অ্যাকাউন্টের অংশ থাকতে হবে (মোট ১৫–৩৪ অক্ষর)।',
          en: 'An IBAN needs a 2-letter country code, 2 check digits and then the account part (15–34 characters in total).',
        },
      };
    }
    const checkDigits = Number(raw.slice(2, 4));
    if (checkDigits < 2 || checkDigits > 98) {
      return {
        ok: false,
        error: {
          bn: 'আইব্যানের চেক সংখ্যা ০২ থেকে ৯৮-এর মধ্যে হতে হবে।',
          en: 'IBAN check digits must be between 02 and 98.',
        },
      };
    }
    // MOD 97-10, folded digit by digit.
    const rearranged = raw.slice(4) + raw.slice(0, 4);
    let remainder = 0;
    for (const ch of rearranged) {
      const value = ch >= 'A' ? ch.charCodeAt(0) - 55 : Number(ch);
      remainder = (remainder * (value > 9 ? 100 : 10) + value) % 97;
    }
    const valid = remainder === 1;
    return {
      ok: true,
      headline: valid ? 'Valid IBAN' : 'Invalid IBAN',
      headlineLabel: { bn: 'ফলাফল', en: 'Result' },
      tiles: [
        { label: { bn: 'দেশের কোড', en: 'Country code' }, value: raw.slice(0, 2) },
        { label: { bn: 'চেক সংখ্যা', en: 'Check digits' }, value: raw.slice(2, 4) },
        { label: { bn: 'মোট অক্ষর', en: 'Length' }, value: String(raw.length) },
        { label: { bn: 'ভাগশেষ (mod 97)', en: 'Remainder (mod 97)' }, value: String(remainder) },
      ],
      note: {
        bn: valid
          ? 'mod-97 ভাগশেষ ১ — নম্বরটি ঠিকভাবে লেখা হয়েছে। তবে এটি শুধু গাণিতিক যাচাই; অ্যাকাউন্টটি সত্যিই খোলা আছে কি না, তা এতে বোঝা যায় না।'
          : 'mod-97 ভাগশেষ ১ হয়নি — নম্বরটি ভুল লেখা হয়েছে। দেশের কোড, চেক সংখ্যা ও অ্যাকাউন্টের অংশ আবার মিলিয়ে দেখুন।',
        en: valid
          ? 'The mod-97 remainder is 1 — the number is written correctly. This is only a mathematical check; it does not prove the account is open.'
          : 'The mod-97 remainder is not 1 — the number is mistyped. Check the country code, check digits and account part again.',
      },
      copyText: `${raw}: ${valid ? 'Valid' : 'Invalid'} IBAN (mod-97 remainder ${remainder}).`,
    };
  },
};
