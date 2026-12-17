// Eduvelto — Phone Number Validator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Bangladesh: 11 digits starting 01, third digit 3–9; operator from the
// prefix. International: + followed by 7–15 digits. Anything else is
// not a valid phone number.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const OPERATORS: Record<string, { bn: string; en: string }> = {
  '013': { bn: 'গ্রামীণফোন', en: 'Grameenphone' },
  '017': { bn: 'গ্রামীণফোন', en: 'Grameenphone' },
  '018': { bn: 'রবি', en: 'Robi' },
  '019': { bn: 'বাংলালিংক', en: 'Banglalink' },
  '014': { bn: 'বাংলালিংক', en: 'Banglalink' },
  '015': { bn: 'টেলিটক', en: 'Teletalk' },
  '016': { bn: 'এয়ারটেল', en: 'Airtel' },
};

// Common country dial codes, longest match wins (e.g. +44, not +442).
const DIAL_CODES = new Set(
  ('1 7 20 27 30 31 32 33 34 36 39 40 41 43 44 45 46 47 48 49 51 52 53 54 55 56 57 58 '
    + '60 61 62 63 64 65 66 81 82 84 86 90 91 92 93 94 95 98 211 212 213 214 215 216 217 218 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 '
    + '251 252 253 254 255 256 257 258 260 261 262 263 264 265 266 267 268 269 290 291 292 293 294 295 297 298 299 '
    + '350 351 352 353 354 355 356 357 358 359 370 371 372 373 374 375 376 377 378 379 380 381 382 383 385 386 387 389 420 421 423 '
    + '500 501 502 503 504 505 506 507 508 509 590 591 592 593 594 595 596 597 598 599 '
    + '670 671 672 673 674 675 676 677 678 679 680 681 682 683 685 686 687 688 689 690 691 692 '
    + '850 852 853 855 856 870 871 872 873 874 875 876 877 878 880 881 882 883 886 888 '
    + '960 961 962 963 964 965 966 967 968 970 971 972 973 974 975 976 977 978 979 992 993 994 995 996 997 998').split(' '),
);

function dialCodeFor(digits: string): string | null {
  for (const len of [3, 2, 1]) {
    const prefix = digits.slice(0, len);
    if (DIAL_CODES.has(prefix)) return prefix;
  }
  return null;
}

export const phoneNumberValidatorSpec: GeneratedToolSpec = {
  slug: 'phone-number-validator',
  category: 'developer',
  titleBn: 'ফোন নম্বর ভ্যালিডেটর',
  titleEn: 'Phone Number Validator',
  descriptionBn: 'ফোন নম্বর বসিয়ে তা বাংলাদেশি নাকি আন্তর্জাতিক নম্বর, আর অপারেটর কোনটি তা জেনে নিন।',
  descriptionEn: 'Enter a phone number to check whether it is a Bangladeshi or international number and which operator it belongs to.',
  crumbBn: 'ফোন নম্বর',
  crumbEn: 'Phone Number',
  relatedSlugs: ['imei-checker', 'country-calling-codes', 'ip-checker'],
  icon: 'phonePlus',
  keywords: [
    'phone number validator', 'Bangladesh mobile operator check', 'validate phone number',
    'ফোন নম্বর ভ্যালিডেটর', 'মোবাইল নম্বর যাচাই',
  ],
  sourceNote: {
    bn: 'নিয়ম: বাংলাদেশি নম্বর এগারো অঙ্কের, ০১ দিয়ে শুরু, তৃতীয় অঙ্ক ৩–৯; আন্তর্জাতিক নম্বর + দিয়ে শুরু (ডিসেম্বর ২০২৬)।',
    en: 'Rule: a Bangladeshi number has 11 digits, starts with 01, third digit 3–9; an international number starts with + (December 2026).',
  },
  fields: [
    {
      key: 'phoneNumber',
      kind: 'text',
      label: { bn: 'ফোন নম্বর', en: 'Phone number' },
      defaultText: '01712345678',
      placeholder: { bn: 'যেমন: 01712345678', en: 'e.g. 01712345678' },
    },
  ],
  example: { inputs: { phoneNumber: '01712345678' }, headline: 'সঠিক আকারের ফোন নম্বর' },
  compute: (inputs) => {
    const raw = typeof inputs.phoneNumber === 'string' ? inputs.phoneNumber.trim() : '';
    // Bangla digits and common separators (spaces, hyphens, dots,
    // parentheses) are accepted and stripped (depth20C).
    let cleaned = normalizeBanglaDigits(raw).replace(/[\s\-().]/g, '');
    // 880… / 00880… without '+' is the same Bangladeshi number.
    if (/^8801[3-9]\d{8}$/.test(cleaned)) cleaned = `+${cleaned}`;
    if (/^008801[3-9]\d{8}$/.test(cleaned)) cleaned = `+${cleaned.slice(2)}`;
    const invalid = {
      ok: false as const,
      error: {
        bn: 'এই নম্বরটি সঠিক ফোন নম্বর নয় — বাংলাদেশি নম্বর এগারো অঙ্কের (০১ দিয়ে শুরু) অথবা + দিয়ে শুরু আন্তর্জাতিক নম্বর হতে হবে।',
        en: 'This is not a valid phone number — a Bangladeshi number has 11 digits (starting with 01), or an international number starts with +.',
      },
    };
    if (/^01[3-9]\d{8}$/.test(cleaned)) {
      const prefix = cleaned.slice(0, 3);
      const operator = OPERATORS[prefix];
      return {
        ok: true,
        headline: 'সঠিক আকারের ফোন নম্বর',
        headlineLabel: { bn: 'বাংলাদেশি মোবাইল নম্বর', en: 'Bangladeshi mobile number' },
        tiles: [
          { label: { bn: 'নম্বর', en: 'Number' }, value: cleaned },
          { label: { bn: 'অপারেটর', en: 'Operator' }, value: `${operator.en} · ${operator.bn}` },
          { label: { bn: 'ধরন', en: 'Format' }, value: 'Bangladeshi mobile · বাংলাদেশি মোবাইল' },
          { label: { bn: 'অঙ্কের সংখ্যা', en: 'Digits' }, value: fmt(cleaned.length) },
        ],
        note: {
          bn: 'নম্বরটি বাংলাদেশি মোবাইল নম্বরের গঠন মেনে চলে। অপারেটর প্রিফিক্স থেকে ধরা — নম্বর অন্য অপারেটরে নেওয়া হলে (পোর্ট করা হলে) নাম নাও মিলতে পারে। এটি শুধু গঠন যাচাই — নম্বরটি চালু আছে কি না তা এখানে জানা যায় না।',
          en: 'The number follows the Bangladeshi mobile format. The operator is from the prefix — if the number was ported to another operator the name may differ. This checks the format only — it cannot tell whether the number is active.',
        },
        copyText: `Phone number ${cleaned} is a valid Bangladeshi mobile number (${operator.en}).`,
      };
    }
    // A +880 number must still be a real Bangladeshi mobile shape:
    // +8801212345678 (012…) is not valid just because it has a +.
    if (/^\+880/.test(cleaned) && !/^\+8801[3-9]\d{8}$/.test(cleaned)) {
      return invalid;
    }
    if (/^\+[1-9]\d{6,14}$/.test(cleaned)) {
      const digits = cleaned.slice(1);
      const code = dialCodeFor(digits);
      const bdOperator = code === '880' ? OPERATORS[`0${digits.slice(3, 5)}`] : undefined;
      return {
        ok: true,
        headline: 'সঠিক আকারের আন্তর্জাতিক নম্বর',
        headlineLabel: { bn: 'আন্তর্জাতিক নম্বর', en: 'International number' },
        tiles: [
          { label: { bn: 'নম্বর', en: 'Number' }, value: cleaned },
          { label: { bn: 'দেশের কোড', en: 'Country dial code' }, value: code ? `+${code}` : '—' },
          ...(bdOperator
            ? [{ label: { bn: 'অপারেটর (প্রিফিক্স থেকে)', en: 'Operator (from prefix)' }, value: `${bdOperator.en} · ${bdOperator.bn}` }]
            : []),
          { label: { bn: 'ধরন', en: 'Format' }, value: 'International · আন্তর্জাতিক' },
          { label: { bn: 'অঙ্কের সংখ্যা', en: 'Digits' }, value: fmt(digits.length) },
        ],
        note: {
          bn: 'নম্বরটি আন্তর্জাতিক গঠন মেনে চলে (+ দিয়ে শুরু, ৭–১৫ অঙ্ক)। এটি শুধু গঠন যাচাই — নম্বরটি চালু আছে কি না তা এখানে জানা যায় না।',
          en: 'The number follows the international format (starts with +, 7–15 digits). This checks the format only — it cannot tell whether the number is active.',
        },
        copyText: code
          ? `Phone number ${cleaned} is a valid international number (dial code +${code}).`
          : `Phone number ${cleaned} follows the international format; its country dial code was not recognised.`,
      };
    }
    return invalid;
  },
};
