// Eduvelto — Assignment Workload Planner (generated tool, tools-generator batch 04, 3 Dec 2026).
//
// Per-day target = total pages (or words) ÷ days left. Example:
// 60 pages ÷ 10 days = 6 pages/day. The workload band is a rough
// guide only: pages ≤5/day light, ≤15/day steady, above that heavy;
// words ≤500/day light, ≤1,500/day steady, above that heavy.
// Pure arithmetic on the figures the user enters.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Number field value, also accepting Bangla-digit strings (৬০). */
function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') return parseLocalizedNumber(v) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const assignmentWorkloadPlannerSpec: GeneratedToolSpec = {
  slug: 'assignment-workload-planner',
  category: 'education',
  titleBn: 'অ্যাসাইনমেন্ট কাজের পরিকল্পক',
  titleEn: 'Assignment Workload Planner',
  descriptionBn: 'মোট পৃষ্ঠা ও বাকি দিন থেকে প্রতিদিন কতটুকু লিখতে হবে, তা হিসাব করে নিন।',
  descriptionEn: 'Work out how much to write each day from your total pages and the days you have left.',
  crumbBn: 'অ্যাসাইনমেন্ট পরিকল্পনা',
  crumbEn: 'Workload Plan',
  relatedSlugs: ['study-hours-planner', 'syllabus-completion-calculator', 'book-reading-goal-calculator'],
  icon: 'clipboardCheck',
  keywords: [
    'assignment workload planner', 'pages per day calculator', 'how much to write each day',
    'অ্যাসাইনমেন্ট কাজের পরিকল্পক', 'প্রতিদিন কত পৃষ্ঠা লিখব', 'অ্যাসাইনমেন্ট পরিকল্পনা',
  ],
  sourceNote: {
    bn: 'শুধু আপনার দেওয়া সংখ্যা দিয়ে হিসাব — বাইরের কোনো তথ্য ব্যবহৃত হয়নি।',
    en: 'Calculated only from the figures you enter — no outside data is used.',
  },
  fields: [
    {
      key: 'total',
      kind: 'number',
      label: { bn: 'মোট পৃষ্ঠা বা শব্দ', en: 'Total pages or words' },
      min: 1,
      max: 100000,
      step: 1,
      defaultValue: 60,
    },
    {
      key: 'unit',
      kind: 'select',
      label: { bn: 'একক', en: 'Unit' },
      options: [
        { value: 'pages', label: { bn: 'পৃষ্ঠা', en: 'Pages' } },
        { value: 'words', label: { bn: 'শব্দ', en: 'Words' } },
      ],
    },
    {
      key: 'daysLeft',
      kind: 'number',
      label: { bn: 'বাকি দিন', en: 'Days left' },
      min: 1,
      max: 365,
      step: 1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { total: 60, unit: 'pages', daysLeft: 10 }, headline: '6 পৃষ্ঠা/দিন' },
  compute: (inputs) => {
    const total = num(inputs.total);
    const unit = String(inputs.unit ?? '');
    const days = num(inputs.daysLeft);
    if (!Number.isFinite(total) || !Number.isFinite(days)) {
      return {
        ok: false,
        error: {
          bn: 'মোট পরিমাণ ও বাকি দিন ঠিকভাবে বসান।',
          en: 'Enter the total amount and days left correctly.',
        },
      };
    }
    if (unit !== 'pages' && unit !== 'words') {
      return {
        ok: false,
        error: {
          bn: 'একক বাছুন — পৃষ্ঠা বা শব্দ।',
          en: 'Choose a unit — pages or words.',
        },
      };
    }
    if (total < 1 || total > 100000) {
      return {
        ok: false,
        error: {
          bn: 'মোট পরিমাণ ১ থেকে ১,০০,০০০-এর মধ্যে হতে হবে।',
          en: 'The total must be between 1 and 100,000.',
        },
      };
    }
    if (days < 1 || days > 365) {
      return {
        ok: false,
        error: {
          bn: 'বাকি দিন ১ থেকে ৩৬৫-এর মধ্যে হতে হবে।',
          en: 'Days left must be between 1 and 365.',
        },
      };
    }
    const perDay = total / days;
    const unitLabel = unit === 'pages' ? 'pages' : 'words';
    const unitLabelBn = unit === 'pages' ? 'পৃষ্ঠা' : 'শব্দ';
    const lightLimit = unit === 'pages' ? 5 : 500;
    const steadyLimit = unit === 'pages' ? 15 : 1500;
    const band =
      perDay <= lightLimit
        ? 'হালকা / Light'
        : perDay <= steadyLimit
          ? 'স্থির গতি / Steady pace'
          : 'ভারী / Heavy load';
    return {
      ok: true,
      headline: `${fmt(perDay)} ${unitLabelBn}/দিন`,
      headlineLabel: { bn: `প্রতিদিনের লক্ষ্য (${unitLabelBn})`, en: `Daily target (${unitLabel})` },
      tiles: [
        { label: { bn: `মোট (${unitLabelBn})`, en: `Total (${unitLabel})` }, value: fmt(total) },
        { label: { bn: 'বাকি দিন', en: 'Days left' }, value: fmt(days) },
        { label: { bn: 'কাজের চাপ', en: 'Workload' }, value: band },
      ],
      note: {
        bn: 'চাপের মাত্রা একটি আনুমানিক ধারণা — পৃষ্ঠায় দিনে ৫ বা তার কম হালকা, ১৫ পর্যন্ত স্থির গতি, তার বেশি ভারী; শব্দে ৫০০ বা তার কম হালকা, ১,৫০০ পর্যন্ত স্থির গতি, তার বেশি ভারী। ভারী দিনগুলো দুই বেলায় ভাগ করে নিন।',
        en: 'The workload band is a rough guide — 5 or fewer pages a day is light, up to 15 is a steady pace, above that heavy; for words, 500 or fewer is light, up to 1,500 steady, above that heavy. Split heavy days into two sessions.',
      },
      copyText: `Workload: ${fmt(perDay)} ${unitLabel}/day for ${fmt(days)} days (${fmt(total)} ${unitLabel} total) — ${band}.`,
    };
  },
};
