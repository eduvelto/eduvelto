// Eduvelto — Sleep Debt Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Sleep debt = (target hours per night − average hours slept) ×
// nights. The target comes from the National Sleep Foundation's
// 2015 guidance: adults aged 18–64 need 7–9 hours a night.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const sleepDebtCalculatorSpec: GeneratedToolSpec = {
  slug: 'sleep-debt-calculator',
  category: 'health',
  titleBn: 'ঘুমের ঘাটতি ক্যালকুলেটর',
  titleEn: 'Sleep Debt Calculator',
  descriptionBn: 'প্রতি রাতে কত ঘণ্টা ঘুমান আর লক্ষ্য কত, সেই হিসেবে মোট ঘুমের ঘাটতি বের করুন।',
  descriptionEn: 'Work out your total sleep debt from how long you sleep each night against your nightly target.',
  crumbBn: 'ঘুমের ঘাটতি',
  crumbEn: 'Sleep Debt',
  relatedSlugs: ['sleep-cycle-calculator', 'bmi-calculator', 'water-intake-calculator'],
  icon: 'moon',
  keywords: [
    'sleep debt calculator', 'how much sleep do i owe', 'sleep deficit hours',
    'ঘুমের ঘাটতি ক্যালকুলেটর', 'ঘুমের ঋণ', 'কত ঘণ্টা ঘুম দরকার',
  ],
  sourceNote: {
    bn: 'নির্দেশনা: প্রাপ্তবয়স্কদের (১৮–৬৪ বছর) প্রতি রাতে ৭–৯ ঘণ্টা ঘুমের পরামর্শ — National Sleep Foundation, ২০১৫ (ডিসেম্বর ২০২৬)।',
    en: 'Guidance: adults aged 18–64 are advised to sleep 7–9 hours a night — National Sleep Foundation, 2015 (December 2026).',
  },
  fields: [
    {
      key: 'hours',
      kind: 'number',
      label: { bn: 'প্রতি রাতে গড়ে ঘুম (ঘণ্টা)', en: 'Average sleep per night (hours)' },
      min: 0,
      max: 24,
      step: 0.5,
      defaultValue: 6,
    },
    {
      key: 'nights',
      kind: 'number',
      label: { bn: 'কত রাত', en: 'Number of nights' },
      min: 1,
      max: 365,
      step: 1,
      defaultValue: 7,
    },
    {
      key: 'target',
      kind: 'select',
      label: { bn: 'লক্ষ্য (প্রতি রাতে ঘণ্টা)', en: 'Target (hours per night)' },
      options: [
        { value: '7', label: { bn: '৭ ঘণ্টা', en: '7 hours' } },
        { value: '8', label: { bn: '৮ ঘণ্টা', en: '8 hours' } },
        { value: '9', label: { bn: '৯ ঘণ্টা', en: '9 hours' } },
      ],
    },
  ],
  example: { inputs: { hours: 6, nights: 7, target: '8' }, headline: '14 ঘণ্টা' },
  compute: (inputs) => {
    const hours = num(inputs.hours);
    const nights = num(inputs.nights);
    const target = num(inputs.target);
    if (!Number.isFinite(hours) || !Number.isFinite(nights) || !Number.isFinite(target)) {
      return {
        ok: false,
        error: {
          bn: 'ঘুমের ঘণ্টা, রাতের সংখ্যা ও লক্ষ্য ঠিকভাবে বসান।',
          en: 'Enter the sleep hours, number of nights and target correctly.',
        },
      };
    }
    if (hours < 0 || hours > 24) {
      return {
        ok: false,
        error: {
          bn: 'প্রতি রাতের ঘুম ০ থেকে ২৪ ঘণ্টার মধ্যে হতে হবে।',
          en: 'Sleep per night must be between 0 and 24 hours.',
        },
      };
    }
    if (!Number.isInteger(nights) || nights < 1 || nights > 365) {
      return {
        ok: false,
        error: {
          bn: 'রাতের সংখ্যা ১ থেকে ৩৬৫-এর মধ্যে হতে হবে।',
          en: 'The number of nights must be between 1 and 365.',
        },
      };
    }
    if (target !== 7 && target !== 8 && target !== 9) {
      return {
        ok: false,
        error: {
          bn: 'লক্ষ্য ৭, ৮ বা ৯ ঘণ্টার মধ্যে একটা বাছুন।',
          en: 'Choose 7, 8 or 9 hours as the target.',
        },
      };
    }
    const debt = (target - hours) * nights;
    const actualTotal = hours * nights;
    const targetTotal = target * nights;
    const inDebt = debt > 0;
    return {
      ok: true,
      headline: `${fmt(Math.max(0, debt))} ঘণ্টা`,
      headlineLabel: { bn: 'মোট ঘুমের ঘাটতি', en: 'Total sleep debt' },
      tiles: [
        { label: { bn: 'লক্ষ্য মোট ঘুম', en: 'Target total sleep' }, value: `${fmt(targetTotal)} ঘণ্টা` },
        { label: { bn: 'আসল মোট ঘুম', en: 'Actual total sleep' }, value: `${fmt(actualTotal)} ঘণ্টা` },
        {
          label: { bn: 'অবস্থা', en: 'Status' },
          value: inDebt ? 'ঘাটতিতে / In debt' : debt < 0 ? 'উদ্বৃত্ত / Surplus' : 'লক্ষ্য পূরণ / On target',
        },
      ],
      note: {
        bn:
          debt < 0
            ? `লক্ষ্যের চেয়ে ${fmt(-debt)} ঘণ্টা বেশি ঘুম হয়েছে, তাই ঘাটতি ০। ঘুমের ঘাটতি এক রাতে পুরোপুরি পূরণ হয় না — কয়েক রাত ধরে নিয়মিত ঘুমিয়ে ধীরে ধীরে পূরণ করুন।`
            : 'ঘুমের ঘাটতি এক রাতে পুরোপুরি পূরণ হয় না — কয়েক রাত ধরে নিয়মিত ঘুমিয়ে ধীরে ধীরে পূরণ করুন।',
        en:
          debt < 0
            ? `You slept ${fmt(-debt)} hours more than the target, so the debt is 0. Sleep debt is not repaid in a single night — catch up gradually over several nights of regular sleep.`
            : 'Sleep debt is not repaid in a single night — catch up gradually over several nights of regular sleep.',
      },
      copyText: `Sleep debt: ${fmt(Math.max(0, debt))} hours over ${fmt(nights)} nights (slept ${fmt(hours)}h/night, target ${fmt(target)}h/night${debt < 0 ? `, surplus ${fmt(-debt)} hours` : ''})`,
    };
  },
};
