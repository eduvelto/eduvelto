// Eduvelto — IMEI Checker (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Luhn algorithm on the 15-digit IMEI: from the right, double every
// second digit (subtracting 9 when the doubled value exceeds 9) and sum
// all digits — a valid IMEI sums to a multiple of 10. The first 8 digits
// are the TAC (Type Allocation Code), the next 6 the serial number and
// the last digit the Luhn check digit.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits } from '../banglaDigits';

export const imeiCheckerSpec: GeneratedToolSpec = {
  slug: 'imei-checker',
  category: 'developer',
  titleBn: 'আইএমইআই চেকার',
  titleEn: 'IMEI Checker',
  descriptionBn: 'ফোনের আইএমইআই নম্বর লুন অ্যালগরিদমে ঠিক আছে কি না দেখুন ও TAC অংশটি জানুন।',
  descriptionEn: 'Check a phone’s IMEI number with the Luhn algorithm and see its TAC prefix.',
  crumbBn: 'আইএমইআই চেকার',
  crumbEn: 'IMEI Checker',
  relatedSlugs: ['ip-checker', 'country-calling-codes', 'credit-card-validator'],
  icon: 'phonePlus',
  keywords: [
    'imei checker', 'imei validator luhn', 'imei tac check',
    'আইএমইআই চেকার', 'আইএমইআই যাচাই', 'ফোনের আইএমইআই নম্বর',
  ],
  sourceNote: {
    bn: 'নিয়ম: লুন অ্যালগরিদম — ডান থেকে প্রতি দ্বিতীয় সংখ্যা দ্বিগুণ করে যোগফল ১০-এর গুণিতক হতে হবে; প্রথম ৮ সংখ্যা TAC (ডিসেম্বর ২০২৬)।',
    en: 'Rules: the Luhn algorithm — doubling every second digit from the right, the sum must be a multiple of 10; the first 8 digits are the TAC (December 2026).',
  },
  fields: [
    {
      key: 'imei',
      kind: 'text',
      label: { bn: 'আইএমইআই নম্বর', en: 'IMEI number' },
      placeholder: { bn: 'যেমন: 490154203237518', en: 'e.g. 490154203237518' },
      defaultText: '490154203237518',
    },
  ],
  example: { inputs: { imei: '490154203237518' }, headline: 'Valid IMEI' },
  compute: (inputs) => {
    const raw = normalizeBanglaDigits(typeof inputs.imei === 'string' ? inputs.imei : '').trim().replace(/[-\s]/g, '');
    if (!raw) {
      return {
        ok: false,
        error: {
          bn: 'আইএমইআই নম্বরটি বসান।',
          en: 'Enter the IMEI number.',
        },
      };
    }
    if (!/^\d{15}$/.test(raw)) {
      return {
        ok: false,
        error: {
          bn: 'আইএমইআই-তে ঠিক ১৫টি সংখ্যা থাকতে হবে।',
          en: 'An IMEI needs exactly 15 digits.',
        },
      };
    }
    // Luhn check, doubling every second digit from the right.
    let sum = 0;
    for (let i = 0; i < 15; i += 1) {
      let digit = Number(raw[14 - i]);
      if (i % 2 === 1) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
    }
    const valid = sum % 10 === 0;
    const tac = raw.slice(0, 8);
    const serial = raw.slice(8, 14);
    const checkDigit = raw[14];
    return {
      ok: true,
      headline: valid ? 'Valid IMEI' : 'Invalid IMEI',
      headlineLabel: { bn: 'ফলাফল', en: 'Result' },
      tiles: [
        { label: { bn: 'TAC (প্রথম ৮ সংখ্যা)', en: 'TAC (first 8 digits)' }, value: tac },
        { label: { bn: 'সিরিয়াল নম্বর', en: 'Serial number' }, value: serial },
        { label: { bn: 'চেক ডিজিট', en: 'Check digit' }, value: checkDigit },
        { label: { bn: 'লুন যোগফল', en: 'Luhn sum' }, value: String(sum) },
      ],
      note: {
        bn: valid
          ? 'লুন যোগফল ১০-এর গুণিতক — নম্বরটি ঠিকভাবে লেখা হয়েছে। তবে এটি শুধু গাণিতিক যাচাই; ফোনটি আসল কি চুরি যাওয়া, তা এতে বোঝা যায় না।'
          : 'লুন যোগফল ১০-এর গুণিতক হয়নি — নম্বরটি ভুল লেখা হয়েছে। ফোনের ডায়ালে *#06# চেপে আসল নম্বরটি আবার মিলিয়ে দেখুন।',
        en: valid
          ? 'The Luhn sum is a multiple of 10 — the number is written correctly. This is only a mathematical check; it does not prove the phone is genuine or not stolen.'
          : 'The Luhn sum is not a multiple of 10 — the number is mistyped. Dial *#06# on the phone and check the real number again.',
      },
      copyText: `${raw}: ${valid ? 'Valid' : 'Invalid'} IMEI (TAC ${tac}, serial ${serial}, Luhn sum ${sum}).`,
    };
  },
};
