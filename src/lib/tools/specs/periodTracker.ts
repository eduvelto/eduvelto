// Eduvelto — Period Tracker (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Next period = last period start + cycle length; ovulation ≈ next
// period − 14 days; fertile window = ovulation − 5 days to ovulation
// + 1 day. All results are estimates — cycles vary from month to month.
import type { GeneratedToolSpec } from './types';

import { normalizeBanglaDigits, parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth20C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

export const periodTrackerSpec: GeneratedToolSpec = {
  slug: 'period-tracker',
  category: 'health',
  titleBn: 'মাসিক চক্র ট্র্যাকার',
  titleEn: 'Period Tracker',
  descriptionBn: 'শেষ মাসিকের তারিখ ও চক্রের দৈর্ঘ্য বসিয়ে পরের মাসিক, ডিম্বস্ফোটন ও উর্বর দিনের আনুমানিক হিসাব পান।',
  descriptionEn: 'Enter your last period date and cycle length to estimate your next period, ovulation day and fertile window.',
  crumbBn: 'মাসিক চক্র',
  crumbEn: 'Period',
  relatedSlugs: ['ovulation-calculator', 'pregnancy-due-date-calculator', 'calendar-3-in-1'],
  icon: 'calendarHeart',
  keywords: [
    'period tracker', 'menstrual cycle calculator', 'next period date', 'ovulation estimate',
    'মাসিক চক্র ট্র্যাকার', 'পরের মাসিকের তারিখ', 'ডিম্বস্ফোটনের হিসাব',
  ],
  sourceNote: {
    bn: 'নিয়ম: পরের মাসিক = শেষ মাসিক + চক্রের দৈর্ঘ্য; ডিম্বস্ফোটন ≈ পরের মাসিক − ১৪ দিন — সাধারণ চক্রের ধারণা (ডিসেম্বর ২০২৬)। এগুলো অনুমান মাত্র।',
    en: 'Rule: next period = last period + cycle length; ovulation ≈ next period − 14 days — the standard cycle model (December 2026). These are estimates only.',
  },
  fields: [
    {
      key: 'lastPeriod',
      kind: 'date',
      label: { bn: 'শেষ মাসিক শুরুর তারিখ', en: 'Last period start date' },
      defaultText: '2026-11-20',
    },
    {
      key: 'cycleLength',
      kind: 'number',
      label: { bn: 'চক্রের দৈর্ঘ্য (দিন)', en: 'Cycle length (days)' },
      min: 21,
      max: 45,
      step: 1,
      defaultValue: 28,
    },
  ],
  example: { inputs: { lastPeriod: '2026-11-20', cycleLength: 28 }, headline: '18 Dec 2026' },
  compute: (inputs) => {
    const lastMs = typeof inputs.lastPeriod === 'string' ? parseDate(inputs.lastPeriod) : null;
    const cycle = num(inputs.cycleLength);
    if (lastMs === null) {
      return {
        ok: false,
        error: {
          bn: 'শেষ মাসিকের সঠিক তারিখ বসান (বছর-মাস-দিন)।',
          en: 'Enter a valid last period date (year-month-day).',
        },
      };
    }
    if (!Number.isFinite(cycle) || cycle < 21 || cycle > 45 || !Number.isInteger(cycle)) {
      return {
        ok: false,
        error: {
          bn: 'চক্রের দৈর্ঘ্য ২১ থেকে ৪৫ দিনের মধ্যে হতে হবে।',
          en: 'Cycle length must be between 21 and 45 days.',
        },
      };
    }
    const nextMs = lastMs + cycle * DAY_MS;
    const ovulationMs = nextMs - 14 * DAY_MS;
    const fertileStartMs = ovulationMs - 5 * DAY_MS;
    const fertileEndMs = ovulationMs + 1 * DAY_MS;
    return {
      ok: true,
      headline: formatDate(nextMs),
      headlineLabel: { bn: 'পরের মাসিকের আনুমানিক তারিখ', en: 'Estimated next period' },
      tiles: [
        { label: { bn: 'ডিম্বস্ফোটনের আনুমানিক দিন', en: 'Estimated ovulation day' }, value: formatDate(ovulationMs) },
        { label: { bn: 'উর্বর সময়', en: 'Fertile window' }, value: `${formatDate(fertileStartMs)} – ${formatDate(fertileEndMs)}` },
        { label: { bn: 'চক্রের দৈর্ঘ্য', en: 'Cycle length' }, value: `${fmt(cycle)} দিন` },
      ],
      note: {
        bn: 'এগুলো আনুমানিক হিসাব — চক্র মাসে মাসে বদলাতে পারে। চিকিৎসা সংক্রান্ত সিদ্ধান্তের জন্য ডাক্তারের পরামর্শ নিন।',
        en: 'These are estimates — cycles can vary month to month. Consult a doctor for medical decisions.',
      },
      copyText: `Period tracker: last period ${formatDate(lastMs)}, ${fmt(cycle)}-day cycle → next period ${formatDate(nextMs)}, ovulation ${formatDate(ovulationMs)}, fertile window ${formatDate(fertileStartMs)} – ${formatDate(fertileEndMs)}. Estimates only.`,
    };
  },
};
