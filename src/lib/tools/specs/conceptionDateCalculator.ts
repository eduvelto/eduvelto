// Eduvelto — Conception Date Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Naegele's rule: due date = first day of last period + 280 days, so
// conception ≈ due date − 266 days; from the last period,
// conception ≈ last period + 14 days. Both are estimates.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits } from '../banglaDigits';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDate(raw: unknown): number | null {
  if (typeof raw !== 'string') return null;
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

export const conceptionDateCalculatorSpec: GeneratedToolSpec = {
  slug: 'conception-date-calculator',
  category: 'health',
  titleBn: 'গর্ভধারণের তারিখ ক্যালকুলেটর',
  titleEn: 'Conception Date Calculator',
  descriptionBn: 'সম্ভাব্য প্রসবের তারিখ বা শেষ মাসিকের তারিখ থেকে গর্ভধারণের আনুমানিক তারিখ বের করুন।',
  descriptionEn: 'Estimate the likely conception date from an expected due date or the first day of the last period.',
  crumbBn: 'গর্ভধারণের তারিখ',
  crumbEn: 'Conception Date',
  relatedSlugs: ['pregnancy-due-date-calculator', 'ovulation-calculator', 'calendar-3-in-1'],
  icon: 'calendarCheck',
  keywords: [
    'conception date calculator', 'when did I conceive', 'due date minus 266 days',
    'গর্ভধারণের তারিখ ক্যালকুলেটর', 'গর্ভধারণের আনুমানিক তারিখ',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: নেগেলে সূত্র — প্রসবের তারিখ = শেষ মাসিক + ২৮০ দিন, তাই গর্ভধারণ ≈ প্রসবের তারিখ − ২৬৬ দিন; শেষ মাসিক থেকে গর্ভধারণ ≈ শেষ মাসিক + ১৪ দিন (ACOG, কমিটি মতামত ৭০০; ডিসেম্বর ২০২৬)।',
    en: 'Method: Naegele’s rule — due date = last period + 280 days, so conception ≈ due date − 266 days; from the last period, conception ≈ last period + 14 days (ACOG Committee Opinion 700; December 2026).',
  },
  fields: [
    {
      key: 'method',
      kind: 'select',
      label: { bn: 'হিসাবের ভিত্তি', en: 'Calculate from' },
      options: [
        { value: 'due-date', label: { bn: 'সম্ভাব্য প্রসবের তারিখ', en: 'Expected due date' } },
        { value: 'last-period', label: { bn: 'শেষ মাসিকের তারিখ', en: 'Last period date' } },
      ],
    },
    {
      key: 'dueDate',
      kind: 'date',
      label: { bn: 'সম্ভাব্য প্রসবের তারিখ', en: 'Expected due date' },
      defaultText: '2026-10-08',
    },
    {
      key: 'lastPeriod',
      kind: 'date',
      label: { bn: 'শেষ মাসিক শুরুর তারিখ', en: 'Last period start date' },
      defaultText: '2026-01-01',
    },
  ],
  example: { inputs: { method: 'due-date', dueDate: '2026-10-08', lastPeriod: '2026-01-01' }, headline: '15 Jan 2026' },
  compute: (inputs) => {
    const method = typeof inputs.method === 'string' ? inputs.method : inputs.method == null ? 'due-date' : '';
    // An unknown method previously fell through to the due-date branch.
    if (method !== 'due-date' && method !== 'last-period') {
      return {
        ok: false,
        error: {
          bn: 'হিসাবের ভিত্তি বাছুন — প্রসবের তারিখ বা শেষ মাসিকের তারিখ।',
          en: 'Choose the basis: expected due date or last period date.',
        },
      };
    }
    const dueMs = parseDate(inputs.dueDate);
    const lastMs = parseDate(inputs.lastPeriod);
    let conceptionMs: number | null = null;
    let dueOutMs: number | null = null;
    if (method === 'last-period') {
      if (lastMs === null) {
        return {
          ok: false,
          error: {
            bn: 'শেষ মাসিকের সঠিক তারিখ বসান (বছর-মাস-দিন)।',
            en: 'Enter a valid last period date (year-month-day).',
          },
        };
      }
      conceptionMs = lastMs + 14 * DAY_MS;
      dueOutMs = lastMs + 280 * DAY_MS;
    } else {
      if (dueMs === null) {
        return {
          ok: false,
          error: {
            bn: 'সম্ভাব্য প্রসবের সঠিক তারিখ বসান (বছর-মাস-দিন)।',
            en: 'Enter a valid expected due date (year-month-day).',
          },
        };
      }
      conceptionMs = dueMs - 266 * DAY_MS;
      dueOutMs = dueMs;
    }
    const conceptionYear = new Date(conceptionMs).getUTCFullYear();
    if (conceptionYear < 1900 || conceptionYear > 2200) {
      return {
        ok: false,
        error: {
          bn: 'তারিখটি বাস্তবসম্মত সীমার বাইরে — সঠিক তারিখ বসান।',
          en: 'The date is outside a realistic range — enter a valid date.',
        },
      };
    }
    const windowStartMs = conceptionMs - 5 * DAY_MS;
    return {
      ok: true,
      headline: formatDate(conceptionMs),
      headlineLabel: { bn: 'গর্ভধারণের আনুমানিক তারিখ', en: 'Estimated conception date' },
      tiles: [
        { label: { bn: 'সম্ভাব্য প্রসবের তারিখ', en: 'Expected due date' }, value: formatDate(dueOutMs) },
        { label: { bn: 'সম্ভাব্য সময়সীমা', en: 'Likely window' }, value: `${formatDate(windowStartMs)} – ${formatDate(conceptionMs)}` },
        { label: { bn: 'হিসাবের ভিত্তি', en: 'Based on' }, value: method === 'last-period' ? 'শেষ মাসিক + ১৪ দিন' : 'প্রসবের তারিখ − ২৬৬ দিন' },
      ],
      note: {
        bn: 'এটি আনুমানিক তারিখ — আসল গর্ভধারণের দিন কয়েক দিন এদিক-ওদিক হতে পারে। চিকিৎসা সংক্রান্ত সিদ্ধান্তের জন্য ডাক্তারের পরামর্শ নিন।',
        en: 'This is an estimated date — the true conception day can fall a few days either side. Consult a doctor for medical decisions.',
      },
      copyText: `Conception date estimate: ${formatDate(conceptionMs)} (likely window ${formatDate(windowStartMs)} – ${formatDate(conceptionMs)}), due date ${formatDate(dueOutMs)}. Estimate only.`,
    };
  },
};
