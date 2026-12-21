// Eduvelto — Online Class Data Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Mobile data used by online classes: weekly data = hours per week × the
// bandwidth of the chosen class quality; monthly data = weekly × weeks.
// Rates are Zoom's published bandwidth requirements (1 GB = 1,000 MB here):
// audio-only 30 MB/h, 1:1 standard 540 MB/h, 1:1 720p 1.08 GB/h,
// group 720p 1.35 GB/h, 1:1 1080p 1.62 GB/h, group 1080p 2.4 GB/h.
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

/** Megabytes per hour for each class quality (Zoom's published bandwidth requirements). */
const QUALITY_OPTIONS = [
  { value: '30', label: { bn: 'শুধু অডিও — ৩০ MB/ঘণ্টা', en: 'Audio only — 30 MB/hour' } },
  { value: '540', label: { bn: '১:১ সাধারণ — ৫৪০ MB/ঘণ্টা', en: '1:1 standard — 540 MB/hour' } },
  { value: '1080', label: { bn: '১:১ ৭২০p — ১.০৮ GB/ঘণ্টা', en: '1:1 720p — 1.08 GB/hour' } },
  { value: '1350', label: { bn: 'গ্রুপ ৭২০p — ১.৩৫ GB/ঘণ্টা', en: 'Group 720p — 1.35 GB/hour' } },
  { value: '1620', label: { bn: '১:১ ১০৮০p — ১.৬২ GB/ঘণ্টা', en: '1:1 1080p — 1.62 GB/hour' } },
  { value: '2400', label: { bn: 'গ্রুপ ১০৮০p — ২.৪ GB/ঘণ্টা', en: 'Group 1080p — 2.4 GB/hour' } },
];

const QUALITY_LABEL: Record<string, string> = {
  '30': 'Audio only',
  '540': '1:1 standard',
  '1080': '1:1 720p',
  '1350': 'Group 720p',
  '1620': '1:1 1080p',
  '2400': 'Group 1080p',
};

export const onlineClassDataCalculatorSpec: GeneratedToolSpec = {
  slug: 'online-class-data-calculator',
  category: 'education',
  titleBn: 'অনলাইন ক্লাসের ডেটা ক্যালকুলেটর',
  titleEn: 'Online Class Data Calculator',
  descriptionBn: 'সপ্তাহে কত ঘণ্টা অনলাইন ক্লাস ও কোন মানের ভিডিও — তা থেকে সপ্তাহে ও বেছে নেওয়া সপ্তাহগুলোতে মোট কত ডেটা লাগবে, বের করুন।',
  descriptionEn: 'Work out how much data your online classes use per week and over your chosen number of weeks, from weekly hours and video quality.',
  crumbBn: 'ক্লাসের ডেটা',
  crumbEn: 'Class Data',
  relatedSlugs: ['data-storage-converter', 'internet-speed-test', 'study-hours-planner'],
  icon: 'speaker',
  keywords: [
    'online class data calculator', 'zoom data usage per hour', 'online class mb per hour',
    'অনলাইন ক্লাসের ডেটা ক্যালকুলেটর', 'জুম ক্লাসে কত ডেটা লাগে', 'online class data usage',
  ],
  sourceNote: {
    bn: 'হার: জুমের প্রকাশিত ব্যান্ডউইথ প্রয়োজনীয়তা অনুযায়ী — শুধু অডিও ৩০ MB/ঘণ্টা, ১:১ ৭২০p ১.০৮ GB/ঘণ্টা, গ্রুপ ১০৮০p ২.৪ GB/ঘণ্টা (ডিসেম্বর ২০২৬)।',
    en: 'Rates: per Zoom’s published bandwidth requirements — audio only 30 MB/hour, 1:1 720p 1.08 GB/hour, group 1080p 2.4 GB/hour (December 2026).',
  },
  fields: [
    {
      key: 'hours',
      kind: 'number',
      label: { bn: 'সপ্তাহে ক্লাসের ঘণ্টা', en: 'Class hours per week' },
      min: 0,
      step: 0.5,
      defaultValue: 10,
    },
    {
      key: 'quality',
      kind: 'select',
      label: { bn: 'ক্লাসের মান', en: 'Class quality' },
      options: QUALITY_OPTIONS,
    },
    {
      key: 'weeks',
      kind: 'number',
      label: { bn: 'সপ্তাহের সংখ্যা', en: 'Number of weeks' },
      min: 1,
      step: 1,
      defaultValue: 4,
    },
  ],
  example: { inputs: { hours: 10, quality: '1080', weeks: 4 }, headline: '10.8 GB/সপ্তাহ' },
  compute: (inputs) => {
    const hours = num(inputs.hours);
    const weeks = num(inputs.weeks);
    // Rate comes only from the allowlisted option values, so a
    // prototype-chain or boolean quality can never become a rate.
    const qualityKey = typeof inputs.quality === 'string' ? inputs.quality : '';
    const rateMB = QUALITY_OPTIONS.some((o) => o.value === qualityKey)
      ? Number(qualityKey)
      : Number.NaN;
    if (!Number.isFinite(hours) || !Number.isFinite(rateMB) || !Number.isFinite(weeks)) {
      return {
        ok: false,
        error: {
          bn: 'ঘণ্টা, মান ও সপ্তাহের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the hours, quality and number of weeks correctly.',
        },
      };
    }
    if (hours <= 0 || hours > 168) {
      return {
        ok: false,
        error: {
          bn: 'সপ্তাহে ক্লাসের ঘণ্টা ০-এর বেশি ও সর্বোচ্চ ১৬৮ হতে হবে।',
          en: 'Class hours per week must be greater than 0 and at most 168.',
        },
      };
    }
    if (weeks <= 0 || weeks > 52 || !Number.isInteger(weeks)) {
      return {
        ok: false,
        error: {
          bn: 'সপ্তাহের সংখ্যা ১ থেকে ৫২-এর মধ্যে পূর্ণসংখ্যা হতে হবে।',
          en: 'The number of weeks must be a whole number between 1 and 52.',
        },
      };
    }
    const weeklyMB = hours * rateMB;
    const weeklyGB = weeklyMB / 1000;
    const monthlyGB = weeklyGB * weeks;
    return {
      ok: true,
      headline: `${fmt(weeklyGB)} GB/সপ্তাহ`,
      headlineLabel: { bn: 'সপ্তাহে ডেটা লাগবে', en: 'Data needed per week' },
      tiles: [
        { label: { bn: `${fmt(weeks)} সপ্তাহে মোট ডেটা`, en: `Total data for ${fmt(weeks)} weeks` }, value: `${fmt(monthlyGB)} GB` },
        { label: { bn: 'সপ্তাহে (MB)', en: 'Per week (MB)' }, value: `${fmt(weeklyMB)} MB` },
        { label: { bn: 'প্রতি ঘণ্টায়', en: 'Per hour' }, value: `${fmt(rateMB)} MB` },
      ],
      note: {
        bn: `এখানে ১ GB = ১,০০০ MB ধরা হয়েছে। আসল ব্যবহার কিছুটা কম-বেশি হতে পারে — ভিডিও বন্ধ রাখলে শুধু অডিওর হার (৩০ MB/ঘণ্টা) প্রযোজ্য হয়।`,
        en: `Here 1 GB = 1,000 MB. Real usage can vary a little — with video off, only the audio-only rate (30 MB/hour) applies.`,
      },
      copyText: `${fmt(hours)} hours/week of ${QUALITY_LABEL[qualityKey] ?? 'online class'} for ${fmt(weeks)} weeks = ${fmt(weeklyGB)} GB/week, ${fmt(monthlyGB)} GB in total`,
    };
  },
};
