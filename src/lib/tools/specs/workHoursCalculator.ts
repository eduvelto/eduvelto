// Eduvelto — Work Hours Calculator (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Worked hours from start time, end time and unpaid break minutes.
// Times are 24-hour HH:MM. End must be after start — overnight
// shifts are not supported in v1.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits, parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth17A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function parseTime(raw: string): number | null {
  // Bangla digits accepted: the bn placeholder itself shows ০৯:০০,
  // which the Latin-only regex used to reject (depth17A).
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(normalizeBanglaDigits(raw.trim()));
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export const workHoursCalculatorSpec: GeneratedToolSpec = {
  slug: 'work-hours-calculator',
  category: 'utility',
  titleBn: 'কাজের সময় ক্যালকুলেটর',
  titleEn: 'Work Hours Calculator',
  descriptionBn: 'শুরুর সময়, শেষের সময় ও বিরতি থেকে মোট কাজের ঘণ্টা, ওভারটাইম ও মোট সময়ের হিসাব করুন।',
  descriptionEn: 'Work out total hours, overtime and the full span from start time, end time and unpaid break minutes.',
  crumbBn: 'কাজের সময়',
  crumbEn: 'Work Hours',
  relatedSlugs: ['salary-to-hourly-converter', 'overtime-pay-calculator', 'attendance-calculator'],
  icon: 'clock',
  keywords: [
    'work hours calculator', 'hours worked calculator', 'shift hours calculator',
    'time to hours', 'কাজের সময় ক্যালকুলেটর', 'কর্মঘণ্টা হিসাব',
  ],
  sourceNote: {
    bn: 'শুধু সময়ের হিসাব — শুরুর সময়, শেষের সময় ও বিরতি আপনার দেওয়া।',
    en: 'Time arithmetic only — start time, end time and break are user-entered.',
  },
  fields: [
    {
      key: 'start',
      kind: 'text',
      label: { bn: 'শুরুর সময় (২৪ ঘণ্টা)', en: 'Start time (24-hour)' },
      placeholder: { bn: '০৯:০০', en: '09:00' },
      defaultText: '09:00',
    },
    {
      key: 'end',
      kind: 'text',
      label: { bn: 'শেষের সময় (২৪ ঘণ্টা)', en: 'End time (24-hour)' },
      placeholder: { bn: '১৮:০০', en: '18:00' },
      defaultText: '18:00',
    },
    {
      key: 'breakMinutes',
      kind: 'number',
      label: { bn: 'বিনা বেতনের বিরতি (মিনিট)', en: 'Unpaid break (minutes)' },
      min: 0,
      step: 1,
      defaultValue: 60,
    },
  ],
  example: { inputs: { start: '09:00', end: '18:00', breakMinutes: 60 }, headline: '8' },
  compute: (inputs) => {
    const start = parseTime(typeof inputs.start === 'string' ? inputs.start : '');
    const end = parseTime(typeof inputs.end === 'string' ? inputs.end : '');
    const breakMinutes = num(inputs.breakMinutes);
    if (start === null || end === null) {
      return {
        ok: false,
        error: {
          bn: 'সময় ২৪ ঘণ্টার ধাঁচে লিখুন — যেমন ০৯:০০।',
          en: 'Write times in 24-hour format — for example 09:00.',
        },
      };
    }
    if (end <= start) {
      return {
        ok: false,
        error: {
          bn: 'শেষের সময় শুরুর সময়ের পরে হতে হবে — রাতের শিফট এই সংস্করণে নেই।',
          en: 'End time must be after start time — overnight shifts are not supported in this version.',
        },
      };
    }
    const span = end - start;
    if (!Number.isFinite(breakMinutes) || breakMinutes < 0 || breakMinutes >= span || !Number.isInteger(breakMinutes)) {
      return {
        ok: false,
        error: {
          bn: 'বিরতি ০ বা তার বেশি পূর্ণ মিনিট হতে হবে, আর মোট সময়ের চেয়ে কম।',
          en: 'Break must be a whole number of minutes, 0 or more, and less than the total span.',
        },
      };
    }
    const hours = (span - breakMinutes) / 60;
    const overtime = Math.max(0, hours - 8);
    return {
      ok: true,
      headline: fmt(hours),
      headlineLabel: { bn: 'মোট কাজের সময় (ঘণ্টা)', en: 'Total worked hours' },
      tiles: [
        { label: { bn: 'ওভারটাইম (৮ ঘণ্টার বেশি)', en: 'Overtime (beyond 8 hours)' }, value: fmt(overtime) },
        { label: { bn: 'মোট সময় (ঘণ্টা)', en: 'Total span (hours)' }, value: fmt(span / 60) },
      ],
      note: {
        bn: `মোট সময় ${fmt(span / 60)} ঘণ্টা থেকে ${fmt(breakMinutes)} মিনিট বিরতি বাদ দেওয়া হয়েছে।`,
        en: `${fmt(breakMinutes)} minutes of break were taken off the ${fmt(span / 60)}-hour span.`,
      },
      copyText: `Worked ${fmt(hours)} hours (${String(inputs.start)}–${String(inputs.end)}, ${fmt(breakMinutes)} min break)`,
    };
  },
};
