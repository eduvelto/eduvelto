// Eduvelto — Leave Accrual Calculator (generated tool, 17 Dec 2026).
//
// Pro-rata accrual only: accrued = annual leave × fraction of the
// leave year worked. The annual entitlement is whatever the user
// enters from their own contract or office policy — no legal
// entitlement is stated or assumed here.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero balances keep enough decimals so they never
  // display as a fake 0 or -0 (depth23A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function parseDate(value: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  const [, y, m, d] = match;
  // setUTCFullYear, not Date.UTC: Date.UTC maps years 0-99 onto
  // 1900-1999, wrongly rejecting e.g. 0099-01-01 (depth23A).
  const date = new Date(0);
  date.setUTCFullYear(Number(y), Number(m) - 1, Number(d));
  date.setUTCHours(0, 0, 0, 0);
  const time = date.getTime();
  // Reject overflow dates such as 2026-02-31 rolling into March.
  if (date.getUTCFullYear() !== Number(y) || date.getUTCMonth() !== Number(m) - 1
    || date.getUTCDate() !== Number(d)) {
    return undefined;
  }
  return time;
}

export const leaveAccrualCalculatorSpec: GeneratedToolSpec = {
  slug: 'leave-accrual-calculator',
  category: 'finance',
  titleBn: 'ছুটি জমার হিসাব ক্যালকুলেটর',
  titleEn: 'Leave Accrual Calculator',
  descriptionBn: 'বার্ষিক ছুটি ও কাজের মাস বসিয়ে জমা ছুটি ও বাকি ছুটির ব্যালেন্স হিসাব করুন।',
  descriptionEn: 'Enter annual leave days and months worked to calculate accrued leave and your remaining balance.',
  crumbBn: 'ছুটি জমার হিসাব',
  crumbEn: 'Leave Accrual',
  relatedSlugs: ['leave-encashment-calculator', 'work-hours-calculator', 'salary-net-pay-calculator'],
  icon: 'calendarCheck',
  keywords: [
    'leave accrual calculator', 'pro rata leave calculator', 'accrued leave balance',
    'ছুটি জমার হিসাব', 'আনুপাতিক ছুটি হিসাব', 'বাকি ছুটি কত দিন',
  ],
  sourceNote: {
    bn: 'সূত্র: জমা ছুটি = বার্ষিক ছুটি × (কাজের সময় ÷ পুরো বছর) — বার্ষিক ছুটি আপনার নিজের নিয়োগপত্র বা অফিসের নীতি থেকে বসান (ডিসেম্বর ২০২৬)।',
    en: 'Formula: accrued leave = annual leave × (time worked ÷ full year) — enter the annual leave from your own contract or office policy (December 2026).',
  },
  fields: [
    {
      key: 'annualLeaveDays',
      kind: 'number',
      label: { bn: 'বছরে মোট ছুটি (দিন)', en: 'Annual leave (days per year)' },
      hint: {
        bn: 'আপনার নিয়োগপত্র বা অফিসের নীতিতে যত দিন লেখা আছে তত বসান।',
        en: 'Enter the days stated in your contract or office policy.',
      },
      min: 1,
      max: 365,
      step: 0.5,
      defaultValue: 20,
    },
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'কাজের সময় কীভাবে দেবেন', en: 'How to give the time worked' },
      options: [
        { value: 'months', label: { bn: 'মাস হিসেবে', en: 'In months' } },
        { value: 'dates', label: { bn: 'শুরুর ও শেষের তারিখ দিয়ে', en: 'By start and end date' } },
      ],
    },
    {
      key: 'monthsWorked',
      kind: 'number',
      label: { bn: 'এই ছুটির বছরে কাজের মাস', en: 'Months worked in this leave year' },
      hint: {
        bn: 'অর্ধেক মাস হলে ৬.৫-এর মতো ভগ্নাংশও বসানো যায়।',
        en: 'Fractions such as 6.5 are fine for part months.',
      },
      min: 0,
      max: 12,
      step: 0.5,
      defaultValue: 6,
    },
    {
      key: 'startDate',
      kind: 'date',
      label: { bn: 'শুরুর তারিখ (তারিখ মোডে)', en: 'Start date (date mode)' },
      defaultText: '2026-01-01',
    },
    {
      key: 'endDate',
      kind: 'date',
      label: { bn: 'শেষের তারিখ (তারিখ মোডে)', en: 'End date (date mode)' },
      defaultText: '2026-07-01',
    },
    {
      key: 'usedLeaveDays',
      kind: 'number',
      label: { bn: 'এর মধ্যে নেওয়া ছুটি (দিন)', en: 'Leave already taken (days)' },
      min: 0,
      max: 365,
      step: 0.5,
      defaultValue: 3,
    },
  ],
  example: {
    inputs: {
      annualLeaveDays: 20, mode: 'months', monthsWorked: 6,
      startDate: '2026-01-01', endDate: '2026-07-01', usedLeaveDays: 3,
    },
    headline: '7 দিন',
  },
  compute: (inputs) => {
    const annual = num(inputs.annualLeaveDays);
    const mode = typeof inputs.mode === 'string' ? inputs.mode : inputs.mode == null ? 'months' : '';
    const months = num(inputs.monthsWorked);
    const used = num(inputs.usedLeaveDays);
    if (!Number.isFinite(annual) || annual < 1 || annual > 365
      || !Number.isFinite(used) || used < 0 || used > 365) {
      return {
        ok: false,
        error: {
          bn: 'বার্ষিক ছুটি ১–৩৬৫ দিন ও নেওয়া ছুটি ০–৩৬৫ দিনের মধ্যে বসান।',
          en: 'Annual leave must be 1–365 days and leave taken 0–365 days.',
        },
      };
    }
    let fraction: number;
    let periodLabel: { bn: string; en: string };
    let periodValue: string;
    if (mode === 'dates') {
      const start = parseDate(typeof inputs.startDate === 'string' ? inputs.startDate : '');
      const end = parseDate(typeof inputs.endDate === 'string' ? inputs.endDate : '');
      if (start === undefined || end === undefined || end < start) {
        return {
          ok: false,
          error: {
            bn: 'শুরুর ও শেষের তারিখ ঠিকভাবে বসান — শেষের তারিখ শুরুর আগে হতে পারে না।',
            en: 'Enter valid start and end dates — the end cannot be before the start.',
          },
        };
      }
      const days = Math.round((end - start) / 86_400_000);
      if (days > 366) {
        return {
          ok: false,
          error: {
            bn: 'তারিখের ব্যবধান এক বছরের (৩৬৬ দিন) বেশি হলে বছর অনুযায়ী আলাদা করে হিসাব করুন।',
            en: 'For a span longer than one year (366 days), calculate each leave year separately.',
          },
        };
      }
      // Cap at a full year: a 366-day leap-year span must not accrue
      // more than the annual entitlement (depth23A).
      fraction = Math.min(1, days / 365);
      periodLabel = { bn: 'কাজের সময়', en: 'Time worked' };
      periodValue = `${fmt(days)} days`;
    } else if (mode === 'months') {
      if (!Number.isFinite(months) || months < 0 || months > 12) {
        return {
          ok: false,
          error: {
            bn: 'কাজের মাস ০ থেকে ১২-এর মধ্যে বসান।',
            en: 'Months worked must be between 0 and 12.',
          },
        };
      }
      fraction = months / 12;
      periodLabel = { bn: 'কাজের সময়', en: 'Time worked' };
      periodValue = `${fmt(months)} months`;
    } else {
      return {
        ok: false,
        error: {
          bn: 'কাজের সময় মাস হিসেবে নাকি তারিখ দিয়ে দেবেন তা বেছে নিন।',
          en: 'Choose whether to give the time worked in months or by dates.',
        },
      };
    }
    const accrued = annual * fraction;
    const balance = accrued - used;
    const perMonth = annual / 12;
    return {
      ok: true,
      headline: `${fmt(balance)} দিন`,
      headlineLabel: { bn: 'বাকি ছুটির ব্যালেন্স', en: 'Remaining leave balance' },
      tiles: [
        { label: { bn: 'জমা ছুটি', en: 'Accrued leave' }, value: `${fmt(accrued)} days` },
        { label: { bn: 'নেওয়া ছুটি', en: 'Leave taken' }, value: `${fmt(used)} days` },
        { label: periodLabel, value: periodValue },
        { label: { bn: 'প্রতি মাসে জমে', en: 'Accrues per month' }, value: `${fmt(perMonth)} days` },
      ],
      note: {
        bn: balance < 0
          ? 'ব্যালেন্স ঋণাত্মক মানে জমা ছুটির চেয়ে বেশি ছুটি নেওয়া হয়েছে। আসল নিয়ম আপনার অফিসের নীতিতেই থাকবে — গোল করা, ছুটি পরের বছরে নেওয়া বা আগাম ছুটির নিয়ম অফিস অনুযায়ী বদলায়, তাই ছুটির আবেদনের আগে অফিস থেকে নিশ্চিত হয়ে নিন।'
          : 'এটি আনুপাতিক (প্রো-রাটা) হিসাব মাত্র। আসল নিয়ম আপনার অফিসের নীতিতেই থাকবে — গোল করা, ছুটি পরের বছরে নেওয়া বা সাপ্তাহিক ছুটি গণনার নিয়ম অফিস অনুযায়ী বদলায়, তাই ছুটির আবেদনের আগে অফিস থেকে নিশ্চিত হয়ে নিন।',
        en: balance < 0
          ? 'A negative balance means more leave has been taken than has accrued so far. Your employer policy governs the real rules — rounding, carrying leave forward and advance leave vary by office, so confirm with your office before applying.'
          : 'This is a pro-rata calculation only. Your employer policy governs the real rules — rounding, carrying leave forward and how weekends count vary by office, so confirm with your office before applying.',
      },
      copyText: `Leave accrual: ${fmt(annual)} days/year, accrued ${fmt(accrued)} days, taken ${fmt(used)} days, balance ${fmt(balance)} days.`,
    };
  },
};
