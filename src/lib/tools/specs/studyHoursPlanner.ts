// Eduvelto — Study Hours Planner (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Total chapters, chapters completed, days left and hours per chapter ->
// chapters per day + hours per day needed. Days left of 0 returns ok:false.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals (or exponential form)
  // so they never display as a fake 0 (depth22A).
  const a = Math.abs(n);
  if (n !== 0 && a < 1e-12) return n.toExponential(2);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const studyHoursPlannerSpec: GeneratedToolSpec = {
  slug: 'study-hours-planner',
  category: 'education',
  titleBn: 'পড়ার সময় পরিকল্পনাকারী',
  titleEn: 'Study Hours Planner',
  descriptionBn: 'বাকি অধ্যায় ও দিন থেকে প্রতিদিন কত পড়তে হবে তা হিসাব করুন।',
  descriptionEn: 'Plan how many chapters and hours to study each day before your exam.',
  crumbBn: 'পড়ার পরিকল্পনা',
  crumbEn: 'Study Plan',
  relatedSlugs: ['study-routine-maker', 'pomodoro-timer', 'exam-countdown-timer'],
  icon: 'clock',
  keywords: [
    'study hours planner', 'study plan calculator', 'chapters per day calculator',
    'পড়ার সময় পরিকল্পনা', 'অধ্যায় হিসাব', 'পরীক্ষার প্রস্তুতি পরিকল্পনা',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'totalChapters',
      kind: 'number',
      label: { bn: 'মোট অধ্যায়', en: 'Total chapters' },
      min: 1,
      step: 1,
      defaultValue: 20,
    },
    {
      key: 'completedChapters',
      kind: 'number',
      label: { bn: 'শেষ করা অধ্যায়', en: 'Chapters completed' },
      min: 0,
      step: 1,
      defaultValue: 8,
    },
    {
      key: 'daysLeft',
      kind: 'number',
      label: { bn: 'বাকি দিন', en: 'Days left' },
      min: 0,
      step: 1,
      defaultValue: 6,
    },
    {
      key: 'hoursPerChapter',
      kind: 'number',
      label: { bn: 'প্রতি অধ্যায়ে ঘণ্টা', en: 'Hours per chapter' },
      min: 0,
      step: 0.5,
      defaultValue: 2,
    },
  ],
  example: { inputs: { totalChapters: 20, completedChapters: 8, daysLeft: 6, hoursPerChapter: 2 }, headline: '2' },
  compute: (inputs) => {
    const total = num(inputs.totalChapters);
    const completed = num(inputs.completedChapters);
    const days = num(inputs.daysLeft);
    const hoursPer = num(inputs.hoursPerChapter);
    if (
      !Number.isFinite(total) || !Number.isFinite(completed) || !Number.isFinite(days)
      || !Number.isFinite(hoursPer) || total <= 0 || completed < 0 || days < 0 || hoursPer < 0
    ) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো মান ঠিকভাবে বসান।',
          en: 'Enter all values correctly.',
        },
      };
    }
    if (
      !Number.isInteger(total) || !Number.isInteger(completed)
      || !Number.isInteger(days) || total > 100000 || days > 100000
    ) {
      return {
        ok: false,
        error: {
          bn: 'অধ্যায় ও দিনের সংখ্যা পূর্ণ সংখ্যায় বসান (সর্বোচ্চ ১,০০,০০০)।',
          en: 'Enter the chapter and day counts as whole numbers (at most 100,000).',
        },
      };
    }
    if (completed > total) {
      return {
        ok: false,
        error: {
          bn: 'শেষ করা অধ্যায় মোট অধ্যায়ের চেয়ে বেশি হতে পারবে না।',
          en: 'Completed chapters cannot be more than total chapters.',
        },
      };
    }
    const remaining = total - completed;
    if (remaining <= 0) {
      return {
        ok: true,
        headline: '0',
        headlineLabel: { bn: 'প্রতিদিন পড়তে হবে (অধ্যায়)', en: 'Chapters per day' },
        tiles: [
          { label: { bn: 'প্রতিদিন ঘণ্টা', en: 'Hours per day' }, value: '0' },
          { label: { bn: 'বাকি অধ্যায়', en: 'Remaining chapters' }, value: '0' },
          { label: { bn: 'বাকি দিন', en: 'Days left' }, value: fmt(days) },
        ],
        note: {
          bn: 'সব অধ্যায় শেষ হয়ে গেছে — এখন শুধু রিভিশন করুন।',
          en: 'All chapters are done — now just revise.',
        },
        copyText: 'All chapters complete — revision only.',
      };
    }
    if (days <= 0) {
      return {
        ok: false,
        error: {
          bn: 'বাকি দিন ০ হলে পরিকল্পনা করা যায় না — পরীক্ষার আগে অন্তত ১ দিন বাকি থাকতে হবে।',
          en: 'A plan needs at least 1 day left before the exam — days left is 0.',
        },
      };
    }
    if (hoursPer <= 0) {
      return {
        ok: false,
        error: {
          bn: 'প্রতি অধ্যায়ে ঘণ্টা ০-এর বেশি হতে হবে — নাহলে প্রতিদিনের ঘণ্টা শূন্য দেখাবে।',
          en: 'Hours per chapter must be more than 0 — otherwise the daily hours would show as zero.',
        },
      };
    }
    const perDay = remaining / days;
    const hoursPerDay = perDay * hoursPer;
    if (!Number.isFinite(perDay) || !Number.isFinite(hoursPerDay)) {
      return {
        ok: false,
        error: {
          bn: 'সবগুলো সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter all the numbers correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: fmt(perDay),
      headlineLabel: { bn: 'প্রতিদিন পড়তে হবে (অধ্যায়)', en: 'Chapters per day' },
      tiles: [
        { label: { bn: 'প্রতিদিন ঘণ্টা', en: 'Hours per day' }, value: fmt(hoursPerDay) },
        { label: { bn: 'বাকি অধ্যায়', en: 'Remaining chapters' }, value: fmt(remaining) },
        { label: { bn: 'বাকি দিন', en: 'Days left' }, value: fmt(days) },
      ],
      note: {
        bn: `${toBanglaDigits(fmt(remaining))}টি অধ্যায় ${toBanglaDigits(fmt(days))} দিনে শেষ করতে প্রতিদিন ${toBanglaDigits(fmt(perDay))}টি অধ্যায়, অর্থাৎ ${toBanglaDigits(fmt(hoursPerDay))} ঘণ্টা পড়তে হবে।`,
        en: `To finish ${fmt(remaining)} chapters in ${fmt(days)} days, study ${fmt(perDay)} chapters a day — ${fmt(hoursPerDay)} hours a day.`,
      },
      copyText: `Study plan: ${fmt(perDay)} chapters/day (${fmt(hoursPerDay)} hours/day) for ${fmt(days)} days`,
    };
  },
};
