// Eduvelto — Syllabus Completion Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Completion % = chapters done ÷ total chapters × 100.
// Chapters per day needed = (total − done) ÷ days left.
// On track means 1 chapter a day or less is enough; more than that
// is a tight schedule. Pure arithmetic on the user's own numbers.
import { parseLocalizedNumber } from '../banglaDigits';
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// Blank/missing/boolean inputs must never become 0 (a false result);
// Bangla-digit strings parse like the UI.
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

export const syllabusCompletionCalculatorSpec: GeneratedToolSpec = {
  slug: 'syllabus-completion-calculator',
  category: 'education',
  titleBn: 'সিলেবাস সমাপ্তি ক্যালকুলেটর',
  titleEn: 'Syllabus Completion Calculator',
  descriptionBn: 'মোট অধ্যায়, শেষ করা অধ্যায় ও বাকি দিন থেকে প্রতিদিন কত অধ্যায় পড়তে হবে, হিসাব করুন।',
  descriptionEn: 'Work out your completion percentage and the chapters per day needed from total chapters, done chapters and days left.',
  crumbBn: 'সিলেবাস',
  crumbEn: 'Syllabus',
  relatedSlugs: ['study-hours-planner', 'exam-marks-needed-calculator', 'attendance-calculator'],
  icon: 'clipboardCheck',
  keywords: [
    'syllabus completion calculator', 'chapters per day to finish syllabus', 'exam preparation planner',
    'সিলেবাস সমাপ্তি ক্যালকুলেটর', 'সিলেবাস শেষ করতে কত দিন', 'পরীক্ষার প্রস্তুতি হিসাব',
  ],
  sourceNote: {
    bn: 'হিসাব আপনার দেওয়া সংখ্যার ভিত্তিতে — কোনো বাইরের তথ্য ব্যবহৃত হয়নি (ডিসেম্বর ২০২৬)।',
    en: 'Calculated from the numbers you enter — no outside figures are used (December 2026).',
  },
  fields: [
    {
      key: 'total',
      kind: 'number',
      label: { bn: 'মোট অধ্যায়', en: 'Total chapters' },
      min: 1,
      step: 1,
      defaultValue: 12,
    },
    {
      key: 'done',
      kind: 'number',
      label: { bn: 'শেষ করা অধ্যায়', en: 'Chapters completed' },
      min: 0,
      step: 1,
      defaultValue: 7,
    },
    {
      key: 'days',
      kind: 'number',
      label: { bn: 'বাকি দিন', en: 'Days left' },
      min: 1,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { total: 12, done: 7, days: 10 }, headline: '58.33%' },
  compute: (inputs) => {
    const total = num(inputs.total);
    const done = num(inputs.done);
    const days = num(inputs.days);
    if (!Number.isFinite(total) || !Number.isFinite(done) || !Number.isFinite(days)) {
      return {
        ok: false,
        error: {
          bn: 'তিনটি সংখ্যাই ঠিকভাবে বসান।',
          en: 'Enter all three numbers correctly.',
        },
      };
    }
    if (!Number.isInteger(total) || !Number.isInteger(done) || !Number.isInteger(days)) {
      return {
        ok: false,
        error: {
          bn: 'অধ্যায় ও দিনের সংখ্যা পূর্ণ সংখ্যা হতে হবে।',
          en: 'Chapters and days must be whole numbers.',
        },
      };
    }
    if (total < 1) {
      return {
        ok: false,
        error: {
          bn: 'মোট অধ্যায় অন্তত ১ হতে হবে।',
          en: 'Total chapters must be at least 1.',
        },
      };
    }
    if (done < 0 || done > total) {
      return {
        ok: false,
        error: {
          bn: 'শেষ করা অধ্যায় ০ থেকে মোট অধ্যায়ের মধ্যে হতে হবে।',
          en: 'Completed chapters must be between 0 and the total.',
        },
      };
    }
    if (days < 1) {
      return {
        ok: false,
        error: {
          bn: 'বাকি দিন অন্তত ১ হতে হবে।',
          en: 'Days left must be at least 1.',
        },
      };
    }
    const pct = (done / total) * 100;
    const remaining = total - done;
    const perDay = remaining / days;
    const status =
      remaining === 0
        ? 'শেষ / Complete'
        : perDay <= 1
          ? 'ঠিক পথে / On track'
          : 'চাপে আছে / Tight schedule';
    return {
      ok: true,
      headline: `${fmt(pct)}%`,
      headlineLabel: { bn: 'সিলেবাস সম্পূর্ণ', en: 'Syllabus complete' },
      tiles: [
        { label: { bn: 'বাকি অধ্যায়', en: 'Chapters left' }, value: fmt(remaining) },
        { label: { bn: 'প্রতিদিন পড়তে হবে', en: 'Chapters per day' }, value: fmt(perDay) },
        { label: { bn: 'অবস্থা', en: 'Status' }, value: status },
      ],
      note: {
        bn: 'প্রতিদিন ১টি অধ্যায় বা তার কম লাগলে সময়মতো শেষ করা সহজ; বেশি লাগলে রিভিশনের সময় রাখতে পড়ার গতি বাড়ান।',
        en: 'One chapter a day or less is easy to keep up; if you need more, pick up the pace so revision time stays in the plan.',
      },
      copyText: `Syllabus: ${fmt(done)} of ${fmt(total)} chapters done (${fmt(pct)}%), ${fmt(remaining)} left in ${fmt(days)} days = ${fmt(perDay)} chapters/day`,
    };
  },
};
