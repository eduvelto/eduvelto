// Eduvelto — Revision Scheduler (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Spaced-repetition review dates at day offsets 1, 3, 7, 14 and 30
// from the start date — the common expanding ladder built on
// Ebbinghaus's forgetting curve (1885). Example: start 2026-12-03
// → reviews 2026-12-04, 2026-12-06, 2026-12-10, 2026-12-17,
// 2027-01-02. Date arithmetic is pure (Date.UTC from the entered
// date only, same pattern as moonPhaseCalculator) — no Date.now.
// The ladder itself is a convenient convention: no study proves
// 1-3-7-14-30 optimal; what the evidence supports is that spacing
// beats cramming (Cepeda et al., 2006).
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits, parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth21B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

const OFFSETS = [1, 3, 7, 14, 30];

function addDays(year: number, month: number, day: number, days: number): string {
  // Date.UTC maps years 0-99 to 1900-1999, so set the year
  // explicitly; format manually so years past 9999 stay readable
  // instead of an ISO slice like "+010000-01" (depth21B).
  const date = new Date(Date.UTC(2000, month - 1, day, 12, 0, 0));
  date.setUTCFullYear(year);
  const shifted = new Date(date.getTime() + days * 86400000);
  const y = String(shifted.getUTCFullYear()).padStart(4, '0');
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const revisionSchedulerSpec: GeneratedToolSpec = {
  slug: 'revision-scheduler',
  category: 'education',
  titleBn: 'রিভিশন সময়সূচি ক্যালকুলেটর',
  titleEn: 'Revision Scheduler',
  descriptionBn: 'শুরুর তারিখ ও বিষয়ের সংখ্যা দিলে ১-৩-৭-১৪-৩০ দিনের ব্যবধানে রিভিশনের তারিখ পান।',
  descriptionEn: 'Enter a start date and your topics to get review dates spaced 1, 3, 7, 14 and 30 days apart.',
  crumbBn: 'রিভিশন সময়সূচি',
  crumbEn: 'Revision Schedule',
  relatedSlugs: ['syllabus-completion-calculator', 'study-hours-planner', 'exam-countdown-timer'],
  icon: 'calendarCheck',
  keywords: [
    'revision scheduler', 'spaced repetition schedule', 'review dates calculator',
    'রিভিশন সময়সূচি ক্যালকুলেটর', 'স্পেসড রিপিটিশন', 'পড়া রিভিশনের তারিখ',
  ],
  sourceNote: {
    bn: 'ব্যবধান ১-৩-৭-১৪-৩০ দিন — প্রচলিত সম্প্রসারণশীল ধারা (Ebbinghaus-এর ভুলে যাওয়ার বক্ররেখা, ১৮৮৫); কোনো গবেষণা এই ধারাকে সর্বোত্তম প্রমাণ করেনি।',
    en: 'Gaps of 1-3-7-14-30 days — the common expanding ladder (Ebbinghaus’s forgetting curve, 1885); no study proves this ladder optimal.',
  },
  fields: [
    {
      key: 'startDate',
      kind: 'date',
      label: { bn: 'শেখা শুরুর তারিখ', en: 'First learning date' },
      defaultText: '2026-12-03',
    },
    {
      key: 'topics',
      kind: 'number',
      label: { bn: 'বিষয়ের সংখ্যা', en: 'Number of topics' },
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 5,
    },
  ],
  example: { inputs: { startDate: '2026-12-03', topics: 5 }, headline: '2026-12-04' },
  compute: (inputs) => {
    const raw =
      typeof inputs.startDate === 'string' ? normalizeBanglaDigits(inputs.startDate.trim()) : '';
    const topics = num(inputs.topics);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) {
      return {
        ok: false,
        error: {
          bn: 'সঠিক তারিখ বসান (বছর-মাস-দিন)।',
          en: 'Enter a valid date (year-month-day).',
        },
      };
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const check = new Date(Date.UTC(2000, month - 1, day, 12, 0, 0));
    check.setUTCFullYear(year);
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      return {
        ok: false,
        error: {
          bn: 'এই তারিখটি বাস্তবে নেই — দিন ও মাস মিলিয়ে দেখুন।',
          en: 'That date does not exist — check the day and month.',
        },
      };
    }
    if (!Number.isFinite(topics) || !Number.isInteger(topics) || topics < 1 || topics > 100) {
      return {
        ok: false,
        error: {
          bn: 'বিষয়ের সংখ্যা ১ থেকে ১০০-এর মধ্যে হতে হবে।',
          en: 'The number of topics must be between 1 and 100.',
        },
      };
    }
    const dates = OFFSETS.map((off) => addDays(year, month, day, off));
    const ordinalsBn = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম'];
    const ordinalsEn = ['1st', '2nd', '3rd', '4th', '5th'];
    return {
      ok: true,
      headline: dates[0],
      headlineLabel: { bn: 'প্রথম রিভিশন', en: 'First review' },
      tiles: dates.map((date, i) => ({
        label: {
          bn: `${ordinalsBn[i]} রিভিশন (${toBanglaDigits(OFFSETS[i])} দিন পর)`,
          en: `Review ${ordinalsEn[i]} (after ${OFFSETS[i]} day${OFFSETS[i] === 1 ? '' : 's'})`,
        },
        value: date,
      })),
      note: {
        bn: 'প্রতিটি রিভিশনে নিজে মনে করার চেষ্টা করুন, তারপর নোট মিলিয়ে দেখুন। ১-৩-৭-১৪-৩০ ধারা একটি প্রচলিত নিয়ম — উপযুক্ত ব্যবধান বিষয় ও পরীক্ষার দূরত্বের ওপর নির্ভর করে।',
        en: 'At each review, try to recall the material yourself before checking your notes. The 1-3-7-14-30 ladder is a common convention — the ideal gap depends on the subject and how far away the exam is.',
      },
      copyText: `Revision plan for ${topics} topic${topics === 1 ? '' : 's'} from ${raw}: reviews on ${dates.join(', ')}.`,
    };
  },
};
