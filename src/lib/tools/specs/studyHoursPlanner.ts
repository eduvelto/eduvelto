// Eduvelto — Study Hours Planner (generated tool, tools-generator batch 02, 2 Dec 2026).
//
// Total chapters, chapters completed, days left and hours per chapter ->
// chapters per day + hours per day needed. Days left of 0 returns ok:false.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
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
    const total = Number(inputs.totalChapters);
    const completed = Number(inputs.completedChapters);
    const days = Number(inputs.daysLeft);
    const hoursPer = Number(inputs.hoursPerChapter);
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
    if (!Number.isInteger(total) || !Number.isInteger(completed) || total > 100000) {
      return {
        ok: false,
        error: {
          bn: 'অধ্যায়ের সংখ্যা পূর্ণ সংখ্যায় বসান।',
          en: 'Enter the chapter counts as whole numbers.',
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
        bn: `${fmt(remaining)}টি অধ্যায় ${fmt(days)} দিনে শেষ করতে প্রতিদিন ${fmt(perDay)}টি অধ্যায়, অর্থাৎ ${fmt(hoursPerDay)} ঘণ্টা পড়তে হবে।`,
        en: `To finish ${fmt(remaining)} chapters in ${fmt(days)} days, study ${fmt(perDay)} chapters a day — ${fmt(hoursPerDay)} hours a day.`,
      },
      copyText: `Study plan: ${fmt(perDay)} chapters/day (${fmt(hoursPerDay)} hours/day) for ${fmt(days)} days`,
    };
  },
};
