// Eduvelto — Pregnancy Week Calculator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// From the first day of the last menstrual period (LMP) and an explicit
// "as of" date: days = asOf − LMP; weeks = floor(days / 7); due date =
// LMP + 280 days (Naegele's rule). An estimate only.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function parseDate(raw: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalizeBanglaDigits(raw.trim()));
  if (!match) return null;
  const ms = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== Number(match[1]) ||
    check.getUTCMonth() !== Number(match[2]) - 1 ||
    check.getUTCDate() !== Number(match[3])
  ) {
    return null;
  }
  return ms;
}

function formatDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const DAY_MS = 86400000;

export const pregnancyWeekCalculatorSpec: GeneratedToolSpec = {
  slug: 'pregnancy-week-calculator',
  category: 'health',
  titleBn: 'গর্ভাবস্থার সপ্তাহ ক্যালকুলেটর',
  titleEn: 'Pregnancy Week Calculator',
  descriptionBn: 'শেষ মাসিকের তারিখ ও হিসাবের তারিখ বসিয়ে গর্ভাবস্থার সপ্তাহ, ত্রৈমাসিক ও সম্ভাব্য প্রসবের তারিখ জানুন।',
  descriptionEn: 'Enter the first day of your last period and a date to find the pregnancy week, trimester and expected due date.',
  crumbBn: 'গর্ভাবস্থার সপ্তাহ',
  crumbEn: 'Pregnancy Week',
  relatedSlugs: ['conception-date-calculator', 'pregnancy-due-date-calculator', 'period-tracker'],
  icon: 'calendarHeart',
  keywords: [
    'pregnancy week calculator', 'how many weeks pregnant', 'pregnancy trimester calculator',
    'গর্ভাবস্থার সপ্তাহ ক্যালকুলেটর', 'কত সপ্তাহের গর্ভবতী',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: নেগেলে সূত্র — সম্ভাব্য প্রসবের তারিখ = শেষ মাসিক + ২৮০ দিন (ACOG কমিটি মতামত ৭০০; ডিসেম্বর ২০২৬)।',
    en: 'Method: Naegele’s rule — expected due date = last period + 280 days (ACOG Committee Opinion 700; December 2026).',
  },
  fields: [
    {
      key: 'lmpDate',
      kind: 'date',
      label: { bn: 'শেষ মাসিক শুরুর তারিখ', en: 'First day of last period' },
      defaultText: '2026-09-01',
    },
    {
      key: 'asOfDate',
      kind: 'date',
      label: { bn: 'হিসাবের তারিখ', en: 'Calculate as of date' },
      defaultText: '2026-12-03',
    },
  ],
  example: { inputs: { lmpDate: '2026-09-01', asOfDate: '2026-12-03' }, headline: '13 সপ্তাহ, 2 দিন' },
  compute: (inputs) => {
    const lmp = typeof inputs.lmpDate === 'string' ? parseDate(inputs.lmpDate) : null;
    const asOf = typeof inputs.asOfDate === 'string' ? parseDate(inputs.asOfDate) : null;
    if (lmp === null || asOf === null) {
      return {
        ok: false,
        error: {
          bn: 'শেষ মাসিকের তারিখ ও হিসাবের তারিখ ঠিকভাবে বসান।',
          en: 'Enter the last period date and the calculation date correctly.',
        },
      };
    }
    const days = Math.round((asOf - lmp) / DAY_MS);
    if (days < 0 || days > 300) {
      return {
        ok: false,
        error: {
          bn: 'তারিখ দুটি ঠিক নয় — হিসাবের তারিখ শেষ মাসিকের পরে এবং ৩০০ দিনের মধ্যে হতে হবে।',
          en: 'The dates are not valid — the calculation date must be after the last period and within 300 days of it.',
        },
      };
    }
    const weeks = Math.floor(days / 7);
    const extraDays = days % 7;
    const trimester = weeks <= 13 ? 1 : weeks <= 27 ? 2 : 3;
    const trimesterBn = trimester === 1 ? 'প্রথম ত্রৈমাসিক' : trimester === 2 ? 'দ্বিতীয় ত্রৈমাসিক' : 'তৃতীয় ত্রৈমাসিক';
    const trimesterEn = trimester === 1 ? '1st trimester' : trimester === 2 ? '2nd trimester' : '3rd trimester';
    const due = formatDate(lmp + 280 * DAY_MS);
    return {
      ok: true,
      headline: `${weeks} সপ্তাহ, ${extraDays} দিন`,
      headlineLabel: { bn: 'গর্ভাবস্থার বয়স', en: 'Pregnancy age' },
      tiles: [
        { label: { bn: 'ত্রৈমাসিক', en: 'Trimester' }, value: trimesterBn },
        { label: { bn: 'সম্ভাব্য প্রসবের তারিখ', en: 'Expected due date' }, value: due },
        { label: { bn: 'মোট দিন', en: 'Total days' }, value: `${fmt(days)} দিন` },
      ],
      note: {
        bn: days > 280
          ? 'সম্ভাব্য প্রসবের তারিখ পেরিয়ে গেছে — এটি আনুমানিক হিসাব মাত্র, দ্রুত চিকিৎসকের সঙ্গে যোগাযোগ করুন।'
          : 'এটি একটি আনুমানিক হিসাব — নেগেলে সূত্রে প্রসবের তারিখ = শেষ মাসিক + ২৮০ দিন। সঠিক তথ্যের জন্য চিকিৎসকের সঙ্গে কথা বলুন।',
        en: days > 280
          ? 'The expected due date has passed — this is an estimate only; contact a doctor promptly.'
          : 'This is an estimate only — by Naegele’s rule the due date is the last period + 280 days. Confirm with a doctor for accurate information.',
      },
      copyText: `Pregnancy week: LMP ${normalizeBanglaDigits(String(inputs.lmpDate).trim())}, as of ${normalizeBanglaDigits(String(inputs.asOfDate).trim())} → ${weeks} weeks, ${extraDays} days (${trimesterEn}), due ${due}.`,
    };
  },
};
