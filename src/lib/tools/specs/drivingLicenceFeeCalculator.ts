// Eduvelto — Driving Licence Fee Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// BRTA driving licence fees (BRTA Service Portal fee schedule, as reported
// October–November 2026): learner 1 category ৳518, 2 categories ৳748;
// new non-professional smart card (10 years) ৳4,557; new professional
// smart card (5 years) ৳2,832; renewal non-professional ৳4,212;
// renewal professional ৳2,487. Late fee ৳518 per year after the 15-day
// grace period following expiry.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as 0 (depth19B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const LICENCE_FEES: Record<string, { fee: number; renewal: boolean; bn: string; en: string; validityBn: string; validityEn: string }> = {
  'learner-1': { fee: 518, renewal: false, bn: 'লার্নার — ১ ক্যাটাগরি', en: 'Learner — 1 category', validityBn: 'পরীক্ষা পর্যন্ত', validityEn: 'Until the test' },
  'learner-2': { fee: 748, renewal: false, bn: 'লার্নার — ২ ক্যাটাগরি', en: 'Learner — 2 categories', validityBn: 'পরীক্ষা পর্যন্ত', validityEn: 'Until the test' },
  'new-non-professional': { fee: 4557, renewal: false, bn: 'নতুন — অপেশাদার', en: 'New — non-professional', validityBn: '১০ বছর', validityEn: '10 years' },
  'new-professional': { fee: 2832, renewal: false, bn: 'নতুন — পেশাদার', en: 'New — professional', validityBn: '৫ বছর', validityEn: '5 years' },
  'renewal-non-professional': { fee: 4212, renewal: true, bn: 'নবায়ন — অপেশাদার', en: 'Renewal — non-professional', validityBn: '১০ বছর', validityEn: '10 years' },
  'renewal-professional': { fee: 2487, renewal: true, bn: 'নবায়ন — পেশাদার', en: 'Renewal — professional', validityBn: '৫ বছর', validityEn: '5 years' },
};

export const drivingLicenceFeeCalculatorSpec: GeneratedToolSpec = {
  slug: 'driving-licence-fee-calculator',
  category: 'utility',
  titleBn: 'ড্রাইভিং লাইসেন্স ফি ক্যালকুলেটর',
  titleEn: 'Driving Licence Fee Calculator',
  descriptionBn: 'লার্নার, নতুন লাইসেন্স বা নবায়ন — বিআরটিএর ফি অনুযায়ী মোট কত লাগবে তা বের করুন।',
  descriptionEn: 'Work out the total BRTA fee for a learner licence, a new licence or a renewal.',
  crumbBn: 'লাইসেন্স ফি',
  crumbEn: 'Licence Fee',
  relatedSlugs: ['e-passport-fee-calculator', 'application-fee-calculator', 'govt-job-age-calculator'],
  icon: 'idCard',
  keywords: [
    'driving licence fee calculator bangladesh', 'brta licence fee learner renewal', 'brta smart card fee',
    'ড্রাইভিং লাইসেন্স ফি ক্যালকুলেটর', 'বিআরটিএ লাইসেন্স ফি', 'লার্নার লাইসেন্স ফি',
  ],
  sourceNote: {
    bn: 'ফি: বিআরটিএর অফিসিয়াল পেজ অনুযায়ী (brta.gov.bd, হালনাগাদ ৩০ জুন ২০২৬; ১৮ ডিসেম্বর ২০২৬ যাচাই) — লার্নার ও নতুন লাইসেন্সের মোটে ৬০ টাকা ডাক খরচ ধরা আছে। নবায়নের অঙ্ক প্রতিবেদিত মোট — সরকারি মূল ফি ও ডাক খরচ আলাদা করে নিশ্চিত তথ্য নেই, তাই আলাদা করে দেখানো হয়নি; আবেদনের সময় BSP-তে দেখানো অঙ্কই চূড়ান্ত।',
    en: 'Fees: official BRTA page (brta.gov.bd, updated 30 June 2026; checked 18 December 2026) — learner and new-licence totals include the ৳60 postal charge. Renewal figures are reported totals — the government base fee and postal charge are not separately confirmed, so no split is shown; the amount shown on BSP when you apply is final.',
  },
  fields: [
    {
      key: 'licenceType',
      kind: 'select',
      label: { bn: 'লাইসেন্সের ধরন', en: 'Licence type' },
      options: [
        { value: 'learner-1', label: { bn: 'লার্নার — ১ ক্যাটাগরি (৫১৮ টাকা)', en: 'Learner — 1 category (৳518)' } },
        { value: 'learner-2', label: { bn: 'লার্নার — ২ ক্যাটাগরি (৭৪৮ টাকা)', en: 'Learner — 2 categories (৳748)' } },
        { value: 'new-non-professional', label: { bn: 'নতুন — অপেশাদার, ১০ বছর (৪,৫৫৭ টাকা)', en: 'New — non-professional, 10 years (৳4,557)' } },
        { value: 'new-professional', label: { bn: 'নতুন — পেশাদার, ৫ বছর (২,৮৩২ টাকা)', en: 'New — professional, 5 years (৳2,832)' } },
        { value: 'renewal-non-professional', label: { bn: 'নবায়ন — অপেশাদার, ১০ বছর (৪,২১২ টাকা)', en: 'Renewal — non-professional, 10 years (৳4,212)' } },
        { value: 'renewal-professional', label: { bn: 'নবায়ন — পেশাদার, ৫ বছর (২,৪৮৭ টাকা)', en: 'Renewal — professional, 5 years (৳2,487)' } },
      ],
    },
    {
      key: 'lateYears',
      kind: 'number',
      label: { bn: 'মেয়াদোত্তীর্ণের পর কত বছর দেরি (নবায়নের ক্ষেত্রে)', en: 'Years late after expiry (for renewals)' },
      hint: { bn: 'মেয়াদ শেষের ১৫ দিনের মধ্যে নবায়ন করলে দেরি ফি লাগে না।', en: 'No late fee applies when renewing within 15 days of expiry.' },
      min: 0,
      max: 10,
      step: 1,
      defaultValue: 0,
    },
  ],
  example: { inputs: { licenceType: 'new-non-professional', lateYears: 0 }, headline: '৳4,557' },
  compute: (inputs) => {
    const typeKey = typeof inputs.licenceType === 'string' ? inputs.licenceType : '';
    // Own-property check rejects prototype-chain values like 'constructor'/'toString',
    // which would otherwise headline a NaN fee as ok (depth19B).
    const lic = Object.prototype.hasOwnProperty.call(LICENCE_FEES, typeKey) ? LICENCE_FEES[typeKey] : undefined;
    const lateYears = num(inputs.lateYears);
    if (!lic || !Number.isFinite(lateYears)) {
      return {
        ok: false,
        error: {
          bn: 'লাইসেন্সের ধরন বাছুন ও দেরির বছর ঠিকভাবে বসান।',
          en: 'Pick the licence type and enter the years late correctly.',
        },
      };
    }
    if (lateYears < 0 || lateYears > 10 || !Number.isInteger(lateYears)) {
      return {
        ok: false,
        error: {
          bn: 'দেরির বছর ০ থেকে ১০-এর মধ্যে হতে হবে।',
          en: 'The years late must be between 0 and 10.',
        },
      };
    }
    const lateFee = lic.renewal ? 518 * lateYears : 0;
    const total = lic.fee + lateFee;
    return {
      ok: true,
      headline: `৳${fmt(total)}`,
      headlineLabel: { bn: 'মোট ফি', en: 'Total fee' },
      tiles: [
        { label: { bn: 'লাইসেন্স ফি', en: 'Licence fee' }, value: `৳${fmt(lic.fee)}` },
        { label: { bn: 'দেরি ফি', en: 'Late fee' }, value: `৳${fmt(lateFee)}` },
        { label: { bn: 'মেয়াদ', en: 'Validity' }, value: lic.validityBn },
      ],
      note: {
        bn: 'মেয়াদ শেষের ১৫ দিনের পর নবায়ন করলে প্রতি বছর দেরির জন্য ৫১৮ টাকা ফি যোগ হয়। ফি সময়ে সময়ে বদলায় — টাকা দেওয়ার আগে বিআরটিএ সার্ভিস পোর্টালে মিলিয়ে নিন।',
        en: 'Renewing more than 15 days after expiry adds a late fee of ৳518 per year. Fees change from time to time — check the BRTA Service Portal before you pay.',
      },
      copyText: `Driving licence fee: ${lic.en} → licence fee ৳${fmt(lic.fee)}, late fee ৳${fmt(lateFee)}, total ৳${fmt(total)} (${lic.validityEn}).`,
    };
  },
};
