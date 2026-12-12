// Eduvelto — Internet Data Usage Calculator (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Monthly data = hours per day × GB per hour × days. Rates are Netflix's
// published playback-setting figures (Help Center, "How can I control
// how much data Netflix uses"): Low 0.3, Medium 0.7, High HD 3,
// High Ultra HD 7 GB/hour. They are maximums for one device; actual
// use varies with network, device and codec.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const RATES: Record<string, number> = { low: 0.3, sd: 0.7, hd: 3, uhd: 7 };
const RATE_LABEL: Record<string, string> = {
  low: 'Low (SD)',
  sd: 'Medium (SD)',
  hd: 'High (HD 1080p)',
  uhd: 'Ultra HD (4K)',
};

export const internetDataUsageCalculatorSpec: GeneratedToolSpec = {
  slug: 'internet-data-usage-calculator',
  category: 'utility',
  titleBn: 'ইন্টারনেট ডেটা ব্যবহার ক্যালকুলেটর',
  titleEn: 'Internet Data Usage Calculator',
  descriptionBn: 'প্রতিদিন কত ঘণ্টা কোন মানের ভিডিও দেখেন, তা বসিয়ে মাসের মোট ডেটা ব্যবহার বের করুন।',
  descriptionEn: 'Enter your daily streaming hours and video quality to find your total monthly data use.',
  crumbBn: 'ডেটা ব্যবহার',
  crumbEn: 'Data Usage',
  relatedSlugs: ['download-time-calculator', 'data-storage-converter', 'online-class-data-calculator'],
  icon: 'speaker',
  keywords: [
    'internet data usage calculator', 'netflix data per hour', 'streaming data gb per month',
    'ইন্টারনেট ডেটা ব্যবহার ক্যালকুলেটর', 'স্ট্রিমিং ডেটা হিসাব', 'মাসে কত জিবি লাগবে',
  ],
  sourceNote: {
    bn: 'হার: Netflix Help Center — Low ০.৩, Medium ০.৭, HD ৩, Ultra HD ৭ GB/ঘণ্টা (ডিসেম্বর ২০২৬)।',
    en: 'Rates: Netflix Help Center — Low 0.3, Medium 0.7, HD 3, Ultra HD 7 GB/hour (December 2026).',
  },
  fields: [
    {
      key: 'hours',
      kind: 'number',
      label: { bn: 'প্রতিদিন স্ট্রিমিং (ঘণ্টা)', en: 'Streaming per day (hours)' },
      min: 0,
      max: 24,
      step: 0.5,
      defaultValue: 2,
    },
    {
      key: 'quality',
      kind: 'select',
      label: { bn: 'ভিডিওর মান', en: 'Video quality' },
      options: [
        { value: 'low', label: { bn: 'Low (SD) — ০.৩ GB/ঘণ্টা', en: 'Low (SD) — 0.3 GB/hour' } },
        { value: 'sd', label: { bn: 'Medium (SD) — ০.৭ GB/ঘণ্টা', en: 'Medium (SD) — 0.7 GB/hour' } },
        { value: 'hd', label: { bn: 'High (HD 1080p) — ৩ GB/ঘণ্টা', en: 'High (HD 1080p) — 3 GB/hour' } },
        { value: 'uhd', label: { bn: 'Ultra HD (4K) — ৭ GB/ঘণ্টা', en: 'Ultra HD (4K) — 7 GB/hour' } },
      ],
    },
    {
      key: 'days',
      kind: 'number',
      label: { bn: 'মাসে কত দিন', en: 'Days in the month' },
      min: 1,
      max: 31,
      step: 1,
      defaultValue: 30,
    },
  ],
  example: { inputs: { hours: 2, quality: 'hd', days: 30 }, headline: '180 GB' },
  compute: (inputs) => {
    const hours = Number(inputs.hours);
    const quality = String(inputs.quality);
    const days = Number(inputs.days);
    if (!Number.isFinite(hours) || !Number.isFinite(days) || !(quality in RATES)) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিদিনের ঘণ্টা, মান ও দিনের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the daily hours, quality and number of days correctly.',
        },
      };
    }
    if (hours < 0 || hours > 24) {
      return {
        ok: false,
        error: {
          bn: 'প্রতিদিনের স্ট্রিমিং ০ থেকে ২৪ ঘণ্টার মধ্যে হতে হবে।',
          en: 'Daily streaming must be between 0 and 24 hours.',
        },
      };
    }
    if (days < 1 || days > 31) {
      return {
        ok: false,
        error: {
          bn: 'দিনের সংখ্যা ১ থেকে ৩১-এর মধ্যে হতে হবে।',
          en: 'The number of days must be between 1 and 31.',
        },
      };
    }
    const rate = RATES[quality];
    const perDay = hours * rate;
    const totalHours = hours * days;
    const monthly = perDay * days;
    return {
      ok: true,
      headline: `${fmt(monthly)} GB`,
      headlineLabel: { bn: 'মাসে মোট ডেটা', en: 'Total data per month' },
      tiles: [
        { label: { bn: 'প্রতিদিন', en: 'Per day' }, value: `${fmt(perDay)} GB` },
        { label: { bn: 'মোট স্ট্রিমিং', en: 'Total streaming' }, value: `${fmt(totalHours)} ঘণ্টা` },
        { label: { bn: 'হার', en: 'Rate' }, value: `${fmt(rate)} GB/ঘণ্টা` },
      ],
      note: {
        bn: 'এই হার Netflix-এর প্রকাশিত সর্বোচ্চ মান — আসল ব্যবহার নেটওয়ার্ক, ডিভাইস ও কোডেকভেদে কম-বেশি হতে পারে। অন্যান্য অ্যাপের হার আলাদা।',
        en: 'These are Netflix’s published maximum rates — actual use varies with network, device and codec. Other apps use different rates.',
      },
      copyText: `Streaming ${fmt(hours)} h/day at ${RATE_LABEL[quality]} (${fmt(rate)} GB/h) × ${fmt(days)} days = ${fmt(monthly)} GB/month`,
    };
  },
};
