// Eduvelto — Exam Time per Question Calculator (generated tool, 16 Dec 2026).
//
// Minutes per question = (total minutes − reserve minutes) ÷ number
// of questions. The reserve is time kept aside for reading the paper
// and revising answers at the end. Pure arithmetic.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth19B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display as 0 (depth19B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const examTimePerQuestionCalculatorSpec: GeneratedToolSpec = {
  slug: 'exam-time-per-question-calculator',
  category: 'education',
  titleBn: 'পরীক্ষার সময় ভাগ ক্যালকুলেটর',
  titleEn: 'Exam Time per Question Calculator',
  descriptionBn: 'মোট সময়, প্রশ্নের সংখ্যা ও রিভিশনের জন্য রাখা সময় থেকে প্রতি প্রশ্নে কত মিনিট পাবেন হিসাব করুন।',
  descriptionEn: 'Work out how many minutes you have for each exam question after keeping time aside for revision.',
  crumbBn: 'পরীক্ষার সময় ভাগ',
  crumbEn: 'Exam Time per Question',
  relatedSlugs: ['exam-countdown-timer', 'study-hours-planner', 'pomodoro-timer'],
  icon: 'stopwatch',
  keywords: [
    'exam time per question calculator', 'minutes per question exam', 'exam time management calculator',
    'পরীক্ষায় প্রতি প্রশ্নে সময়', 'পরীক্ষার সময় ভাগ', 'এমসিকিউ প্রতি প্রশ্নে সময়',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — মোট সময়, প্রশ্ন ও রিভিশনের সময় আপনার দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Pure arithmetic — total time, questions and revision time are yours to enter (December 2026).',
  },
  fields: [
    {
      key: 'totalMinutes',
      kind: 'number',
      label: { bn: 'মোট পরীক্ষার সময় (মিনিট)', en: 'Total exam time (minutes)' },
      hint: { bn: 'যেমন ৩ ঘণ্টা = ১৮০ মিনিট।', en: 'For example, 3 hours = 180 minutes.' },
      min: 1,
      max: 1440,
      step: 5,
      defaultValue: 180,
    },
    {
      key: 'questionCount',
      kind: 'number',
      label: { bn: 'প্রশ্নের সংখ্যা', en: 'Number of questions' },
      min: 1,
      max: 1000,
      step: 1,
      defaultValue: 7,
    },
    {
      key: 'reserveMinutes',
      kind: 'number',
      label: { bn: 'রিভিশনের জন্য রাখা সময় (মিনিট)', en: 'Time kept for revision (minutes)' },
      hint: { bn: 'শেষে উত্তর মিলিয়ে দেখার জন্য।', en: 'For checking your answers at the end.' },
      min: 0,
      max: 720,
      step: 5,
      defaultValue: 15,
    },
  ],
  example: {
    inputs: { totalMinutes: 180, questionCount: 7, reserveMinutes: 15 },
    headline: '23.57 মিনিট',
  },
  compute: (inputs) => {
    const total = num(inputs.totalMinutes);
    const questions = num(inputs.questionCount);
    const reserve = num(inputs.reserveMinutes);
    if (![total, questions, reserve].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'মোট সময়, প্রশ্নের সংখ্যা ও রিভিশনের সময় ঠিকভাবে বসান।',
          en: 'Enter the total time, number of questions and revision time correctly.',
        },
      };
    }
    if (total < 1 || total > 1440 || questions < 1 || questions > 1000 || !Number.isInteger(questions) || reserve < 0 || reserve > 720) {
      return {
        ok: false,
        error: {
          bn: 'মোট সময় ১–১,৪৪০ মিনিট ও প্রশ্ন ১–১,০০০টির মধ্যে হতে হবে।',
          en: 'Total time must be 1–1,440 minutes and questions 1–1,000.',
        },
      };
    }
    if (reserve >= total) {
      return {
        ok: false,
        error: {
          bn: 'রিভিশনের সময় মোট সময়ের চেয়ে কম হতে হবে।',
          en: 'Revision time must be less than the total exam time.',
        },
      };
    }
    const usable = total - reserve;
    const perQuestion = usable / questions;
    return {
      ok: true,
      headline: `${fmt(perQuestion)} মিনিট`,
      headlineLabel: { bn: 'প্রতি প্রশ্নে সময়', en: 'Time per question' },
      tiles: [
        { label: { bn: 'উত্তর লেখার সময়', en: 'Time for answering' }, value: `${fmt(usable)} মিনিট` },
        { label: { bn: 'রিভিশনের সময়', en: 'Revision time' }, value: `${fmt(reserve)} মিনিট` },
        { label: { bn: 'প্রতি প্রশ্নে সেকেন্ড', en: 'Seconds per question' }, value: `${fmt(perQuestion * 60)} সেকেন্ড` },
        { label: { bn: 'অর্ধেক প্রশ্ন শেষ করার লক্ষ্য', en: 'Halfway checkpoint' }, value: `${fmt(usable / 2)} মিনিটে` },
      ],
      note: {
        bn: 'সব প্রশ্নে সমান সময় লাগে না — কঠিন প্রশ্নে আটকে গেলে চিহ্ন দিয়ে পরের প্রশ্নে যান, রিভিশনের সময়ে ফিরে আসুন। অর্ধেক সময়ে অর্ধেক প্রশ্ন শেষ হয়েছে কিনা মিলিয়ে দেখুন।',
        en: 'Not every question takes the same time — if you get stuck, mark it, move on, and come back in the revision time. Check at the halfway point that half the questions are done.',
      },
      copyText: `Exam time: ${fmt(total)} minutes − ${fmt(reserve)} revision = ${fmt(usable)} minutes for ${fmt(questions)} questions = ${fmt(perQuestion)} minutes per question.`,
    };
  },
};
