// Eduvelto — Vocabulary Goal Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Words to learn per day = total words ÷ days left. Pure arithmetic —
// the review note reminds the learner to revise earlier words too,
// because new words fade without revision.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const vocabularyGoalCalculatorSpec: GeneratedToolSpec = {
  slug: 'vocabulary-goal-calculator',
  category: 'education',
  titleBn: 'শব্দভান্ডার লক্ষ্য ক্যালকুলেটর',
  titleEn: 'Vocabulary Goal Calculator',
  descriptionBn: 'কতগুলো শব্দ শিখতে চান ও কত দিন বাকি — তা থেকে প্রতিদিন কতগুলো শব্দ শিখতে হবে, বের করুন।',
  descriptionEn: 'Work out how many words to learn each day from your target word count and the days you have left.',
  crumbBn: 'শব্দভান্ডার লক্ষ্য',
  crumbEn: 'Vocabulary Goal',
  relatedSlugs: ['book-reading-goal-calculator', 'vocabulary-trainer', 'flashcard-maker'],
  icon: 'flashcard',
  keywords: [
    'vocabulary goal calculator', 'words per day calculator', 'learn vocabulary plan',
    'শব্দভান্ডার লক্ষ্য ক্যালকুলেটর', 'প্রতিদিন কত শব্দ শিখব', 'vocabulary target planner',
  ],
  sourceNote: {
    bn: 'হিসাবটি সরল ভাগ — প্রতিদিনের শব্দ = মোট শব্দ ÷ বাকি দিন; সংখ্যাগুলো আপনার নিজের দেওয়া (ডিসেম্বর ২০২৬)।',
    en: 'Pure arithmetic — words per day = total words ÷ days left; the figures are your own entries (December 2026).',
  },
  fields: [
    {
      key: 'words',
      kind: 'number',
      label: { bn: 'শিখতে চাওয়া শব্দের সংখ্যা', en: 'Words to learn' },
      min: 1,
      max: 10000000,
      step: 1,
      defaultValue: 300,
    },
    {
      key: 'days',
      kind: 'number',
      label: { bn: 'বাকি দিন', en: 'Days left' },
      min: 1,
      max: 36500,
      step: 1,
      defaultValue: 30,
    },
  ],
  example: { inputs: { words: 300, days: 30 }, headline: '10 শব্দ/দিন' },
  compute: (inputs) => {
    const words = num(inputs.words);
    const days = num(inputs.days);
    if (!Number.isFinite(words) || !Number.isFinite(days)) {
      return {
        ok: false,
        error: {
          bn: 'শব্দের সংখ্যা ও দিন — দুটোই ঠিকভাবে বসান।',
          en: 'Enter the word count and the number of days correctly.',
        },
      };
    }
    // Whole words and whole days only, with sane planning caps so a
    // huge entry cannot print an unreadable figure (depth22C).
    if (!Number.isInteger(words) || words <= 0 || words > 10000000) {
      return {
        ok: false,
        error: {
          bn: 'শব্দের সংখ্যা পুরো সংখ্যায় ১ থেকে ১,০০,০০,০০০-এর মধ্যে বসান।',
          en: 'Enter the number of words as a whole number from 1 to 10,000,000.',
        },
      };
    }
    if (!Number.isInteger(days) || days <= 0 || days > 36500) {
      return {
        ok: false,
        error: {
          bn: 'বাকি দিন পুরো সংখ্যায় ১ থেকে ৩৬,৫০০-এর মধ্যে বসান — দিন ০ হলে প্রতিদিনের হিসাবের মানে হয় না।',
          en: 'Enter the days left as a whole number from 1 to 36,500 — with 0 days the per-day figure is not defined.',
        },
      };
    }
    const perDay = words / days;
    const perWeek = perDay * 7;
    if (!Number.isFinite(perDay) || !Number.isFinite(perWeek)) {
      return {
        ok: false,
        error: {
          bn: 'শব্দ ও দিনের সংখ্যা ঠিকভাবে বসান।',
          en: 'Enter the words and days correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: `${fmt(perDay)} শব্দ/দিন`,
      headlineLabel: { bn: 'প্রতিদিন শিখতে হবে', en: 'Words to learn per day' },
      tiles: [
        { label: { bn: 'প্রতি সপ্তাহে', en: 'Per week' }, value: `${fmt(perWeek)} শব্দ` },
        { label: { bn: 'মোট শব্দ', en: 'Total words' }, value: fmt(words) },
        { label: { bn: 'মোট দিন', en: 'Total days' }, value: fmt(days) },
      ],
      note: {
        // Below one word a day, say it the usable way round; a
        // fractional daily figure rounds UP to finish on time.
        bn: `${
          perDay < 1
            ? `অর্থাৎ প্রায় প্রতি ${fmt(days / words)} দিনে ১টি শব্দ। `
            : Number.isInteger(perDay)
              ? ''
              : `পূর্ণ সংখ্যায় ধরলে প্রতিদিন ${fmt(Math.ceil(perDay))}টি করে শিখলে সময়মতো শেষ হবে। `
        }নতুন শব্দ মনে রাখতে প্রতিদিন আগের দিনের শব্দগুলোও একবার ঝালিয়ে নিন — শুধু নতুন শব্দ শিখলেই পুরোনোগুলো ভুলে যাওয়ার ঝুঁকি থাকে।`,
        en: `${
          perDay < 1
            ? `That is about 1 word every ${fmt(days / words)} days. `
            : Number.isInteger(perDay)
              ? ''
              : `In whole words, learning ${fmt(Math.ceil(perDay))} a day finishes on time. `
        }To remember new words, revise the previous day’s words each day too — learning only new words risks forgetting the older ones.`,
      },
      copyText: `Learn ${fmt(words)} words in ${fmt(days)} days = ${fmt(perDay)} words/day`,
    };
  },
};
