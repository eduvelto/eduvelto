// Eduvelto — Mobile Budget Guide (generated tool, tools-generator, Services hub, 3 Dec 2026).
//
// Given a budget in taka, this says what specifications to look for
// (RAM, storage, camera, battery, display) — it lists NO phone
// prices and names NO phone model: prices change daily and any
// static price would go stale. Check the current price at an
// official brand store before buying.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Show poisha exactly: 29,999.5 must not display as 30,000 while
  // sitting in the tier below (phase2 fix5, 18 Dec 2026).
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

interface Tier {
  min: number;
  max: number;
  bn: string;
  en: string;
  ram: string;
  storage: string;
  camera: string;
  battery: string;
  display: string;
}

const TIERS: Tier[] = [
  {
    min: 0,
    max: 14999,
    bn: 'বাজেট ফোন',
    en: 'Budget phone',
    ram: '৪ জিবি বা বেশি',
    storage: '৬৪ জিবি বা বেশি',
    camera: '১৩ মেগাপিক্সেল বা বেশি',
    battery: '৫,০০০ mAh বা বেশি',
    display: 'HD+',
  },
  {
    min: 15000,
    max: 29999,
    bn: 'মিড-রেঞ্জ',
    en: 'Mid-range',
    ram: '৬–৮ জিবি',
    storage: '১২৮ জিবি',
    camera: '৫০ মেগাপিক্সেল',
    battery: '৫,০০০ mAh বা বেশি',
    display: '৯০ Hz, Full HD+',
  },
  {
    min: 30000,
    max: 59999,
    bn: 'আপার মিড-রেঞ্জ',
    en: 'Upper mid-range',
    ram: '৮–১২ জিবি',
    storage: '১২৮–২৫৬ জিবি',
    camera: '৫০ মেগাপিক্সেল, OIS থাকলে ভালো',
    battery: '৫,০০০ mAh বা বেশি',
    display: '১২০ Hz, AMOLED',
  },
  {
    min: 60000,
    max: 1000000,
    bn: 'ফ্ল্যাগশিপ',
    en: 'Flagship',
    ram: '১২ জিবি বা বেশি',
    storage: '২৫৬ জিবি বা বেশি',
    camera: 'ফ্ল্যাগশিপ ক্যামেরা',
    battery: '৫,০০০ mAh বা বেশি',
    display: '১২০ Hz, LTPO AMOLED',
  },
];

const PRIORITY_NOTES: Record<string, { bn: string; en: string }> = {
  general: {
    bn: 'সবদিক মিলিয়ে দেখুন — শুধু একটা স্পেসিফিকেশন দেখে কিনবেন না।',
    en: 'Look at the whole package — do not buy on a single specification.',
  },
  battery: {
    bn: 'ব্যাটারি অগ্রাধিকার: ৫,০০০ mAh বা বেশি নিন, আর চার্জার বাক্সে আছে কিনা দেখুন।',
    en: 'Battery first: take 5,000 mAh or more, and check whether a charger is in the box.',
  },
  camera: {
    bn: 'ক্যামেরা অগ্রাধিকার: মেগাপিক্সেলের চেয়ে OIS ও সেন্সরের আকার বেশি জরুরি।',
    en: 'Camera first: OIS and sensor size matter more than megapixels.',
  },
  gaming: {
    bn: 'গেমিং অগ্রাধিকার: শক্তিশালী চিপসেট ও ১২০ Hz ডিসপ্লে দেখুন, ৮ জিবি র‍্যাম কমপক্ষে।',
    en: 'Gaming first: look for a strong chipset and a 120 Hz display, with at least 8 GB of RAM.',
  },
};

export const mobileBudgetPickerSpec: GeneratedToolSpec = {
  slug: 'mobile-budget-picker',
  category: 'utility',
  titleBn: 'মোবাইল বাজেট গাইড',
  titleEn: 'Mobile Budget Guide',
  descriptionBn: 'বাজেট বসান — সেই বাজেটে কেমন র‍্যাম, স্টোরেজ, ক্যামেরা ও ব্যাটারি দেখা উচিত তা জানুন।',
  descriptionEn: 'Enter your budget and see what RAM, storage, camera and battery to look for at that price.',
  crumbBn: 'মোবাইল গাইড',
  crumbEn: 'Mobile Guide',
  relatedSlugs: ['screen-size-calculator', 'phone-number-validator', 'internet-data-usage-calculator'],
  icon: 'phoneCoin',
  keywords: [
    'mobile budget guide bangladesh', 'phone buying guide budget taka', 'what specs to look for in a phone',
    'মোবাইল বাজেট গাইড', 'মোবাইল কেনার গাইড', 'বাজেটে মোবাইল',
  ],
  sourceNote: {
    bn: 'বাজেট আপনি বসাবেন; স্পেসিফিকেশন-নির্দেশিকা মাত্র (ডিসেম্বর ২০২৬-এর ধারণা) — এখানে কোনো ফোনের দাম দেওয়া হয়নি, দাম প্রতিদিন বদলায়।',
    en: 'You enter the budget; this is a specification guide only (December 2026 guidance) — no phone price is listed here, prices change daily.',
  },
  fields: [
    {
      key: 'budget',
      kind: 'number',
      label: { bn: 'বাজেট (টাকা)', en: 'Budget (taka)' },
      hint: { bn: 'ফোনের জন্য কত টাকা খরচ করতে চান।', en: 'How much you want to spend on the phone.' },
      min: 5000,
      max: 200000,
      step: 500,
      defaultValue: 20000,
    },
    {
      key: 'priority',
      kind: 'select',
      label: { bn: 'কোনটা বেশি জরুরি', en: 'What matters most' },
      options: [
        { value: 'general', label: { bn: 'সবদিক মিলিয়ে', en: 'Balanced overall' } },
        { value: 'battery', label: { bn: 'ব্যাটারি', en: 'Battery' } },
        { value: 'camera', label: { bn: 'ক্যামেরা', en: 'Camera' } },
        { value: 'gaming', label: { bn: 'গেমিং', en: 'Gaming' } },
      ],
    },
  ],
  example: { inputs: { budget: 20000, priority: 'general' }, headline: 'মিড-রেঞ্জ' },
  compute: (inputs) => {
    const budget = num(inputs.budget);
    // Own-key lookup only: 'constructor'/'__proto__' must not pass
    // through the prototype chain as a fake priority (depth20B).
    const priorityKey = typeof inputs.priority === 'string' ? inputs.priority : '';
    const priority = Object.prototype.hasOwnProperty.call(PRIORITY_NOTES, priorityKey)
      ? PRIORITY_NOTES[priorityKey]
      : undefined;
    if (!Number.isFinite(budget) || !priority) {
      return {
        ok: false,
        error: {
          bn: 'বাজেট ও অগ্রাধিকার ঠিকভাবে বসান।',
          en: 'Enter the budget and pick what matters most correctly.',
        },
      };
    }
    // Fractional taka is real money (29,999.50); tiers are picked by
    // their lower bound, so it lands in mid-range, and fmt shows the
    // fraction instead of rounding up to the next tier (fix5).
    if (budget < 5000 || budget > 200000) {
      return {
        ok: false,
        error: {
          bn: 'বাজেট ৫,০০০ থেকে ২,০০,০০০ টাকার মধ্যে হতে হবে।',
          en: 'The budget must be between ৳5,000 and ৳200,000.',
        },
      };
    }
    const tier = [...TIERS].reverse().find((t) => budget >= t.min) ?? TIERS[0];
    return {
      ok: true,
      headline: tier.bn,
      headlineLabel: { bn: 'এই বাজেটে', en: 'At this budget' },
      tiles: [
        { label: { bn: 'র‍্যাম', en: 'RAM' }, value: tier.ram },
        { label: { bn: 'স্টোরেজ', en: 'Storage' }, value: tier.storage },
        { label: { bn: 'ক্যামেরা', en: 'Camera' }, value: tier.camera },
        { label: { bn: 'ব্যাটারি', en: 'Battery' }, value: tier.battery },
        { label: { bn: 'ডিসপ্লে', en: 'Display' }, value: tier.display },
        { label: { bn: 'বাজেট', en: 'Budget' }, value: `৳${fmt(budget)}` },
      ],
      note: {
        bn: `${priority.bn} দাম প্রতিদিন বদলায় — কেনার আগে অফিসিয়াল ব্র্যান্ড স্টোরে আজকের দাম মিলিয়ে নিন, আর ওয়ারেন্টি অফিসিয়াল কিনা দেখুন।`,
        en: `${priority.en} Prices change daily — check today's price at an official brand store before buying, and confirm the warranty is official.`,
      },
      copyText: `Mobile budget ৳${fmt(budget)} (${tier.en}): RAM ${tier.ram}, storage ${tier.storage}, camera ${tier.camera}, battery ${tier.battery}, display ${tier.display}.`,
    };
  },
};
