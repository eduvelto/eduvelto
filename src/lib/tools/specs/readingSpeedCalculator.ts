// Eduvelto — Reading Speed Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Reading speed = words ÷ minutes, in words per minute (WPM).
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
  return words.length;
}

function speedLabel(wpm: number): string {
  if (wpm < 100) return 'Slow';
  if (wpm < 200) return 'Average';
  if (wpm < 300) return 'Fast';
  return 'Very fast';
}

export const readingSpeedCalculatorSpec: GeneratedToolSpec = {
  slug: 'reading-speed-calculator',
  category: 'education',
  titleBn: 'পড়ার গতি ক্যালকুলেটর',
  titleEn: 'Reading Speed Calculator',
  descriptionBn: 'একটি অনুচ্ছেদ ও পড়তে লাগা সময় বসিয়ে প্রতি মিনিটে কত শব্দ পড়েন (WPM) তা বের করুন।',
  descriptionEn: 'Paste a passage and the time it took to read it to find your reading speed in words per minute (WPM).',
  crumbBn: 'পড়ার গতি',
  crumbEn: 'Reading Speed',
  relatedSlugs: ['reading-time-calculator', 'typing-speed-test', 'book-reading-goal-calculator'],
  icon: 'openBook',
  keywords: [
    'reading speed calculator', 'words per minute test', 'how fast do I read',
    'পড়ার গতি ক্যালকুলেটর', 'প্রতি মিনিটে কত শব্দ',
  ],
  sourceNote: {
    bn: 'সূত্র: পড়ার গতি (WPM) = শব্দ সংখ্যা ÷ মিনিট — আপনার দেওয়া লেখা ও সময় দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Formula: reading speed (WPM) = words ÷ minutes, calculated from the text and time you enter (December 2026).',
  },
  fields: [
    {
      key: 'passage',
      kind: 'textarea',
      label: { bn: 'অনুচ্ছেদ', en: 'Passage' },
      defaultText:
        'Reading every day builds vocabulary, focus and confidence. A short daily habit can change how fast you learn, how well you remember and how clearly you think. Start with ten minutes each morning, choose a book you enjoy, and keep a simple note of new words you meet along the way.',
      placeholder: { bn: 'যে লেখাটি পড়েছেন তা এখানে বসান…', en: 'Paste the text you read here…' },
    },
    {
      key: 'minutes',
      kind: 'number',
      label: { bn: 'পড়তে সময় লেগেছে (মিনিট)', en: 'Time taken (minutes)' },
      min: 0.1,
      max: 600,
      step: 0.1,
      defaultValue: 1,
    },
  ],
  example: {
    inputs: {
      passage:
        'Reading every day builds vocabulary, focus and confidence. A short daily habit can change how fast you learn, how well you remember and how clearly you think. Start with ten minutes each morning, choose a book you enjoy, and keep a simple note of new words you meet along the way.',
      minutes: 0.25,
    },
    headline: '204 WPM',
  },
  compute: (inputs) => {
    const passage = String(inputs.passage ?? '');
    const minutes = Number(inputs.minutes);
    const words = countWords(passage);
    if (words === 0) {
      return {
        ok: false,
        error: {
          bn: 'অনুচ্ছেদের ঘরে কিছু লেখা বসান।',
          en: 'Paste some text into the passage field.',
        },
      };
    }
    if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 600) {
      return {
        ok: false,
        error: {
          bn: 'সময় ০-এর বেশি এবং ৬০০ মিনিটের মধ্যে হতে হবে।',
          en: 'Time must be greater than 0 and up to 600 minutes.',
        },
      };
    }
    const wpm = words / minutes;
    return {
      ok: true,
      headline: `${fmt(wpm)} WPM`,
      headlineLabel: { bn: 'পড়ার গতি', en: 'Reading speed' },
      tiles: [
        { label: { bn: 'শব্দ সংখ্যা', en: 'Words' }, value: fmt(words) },
        { label: { bn: 'সময়', en: 'Time' }, value: `${fmt(minutes)} মিনিট` },
        { label: { bn: 'গতির মাত্রা', en: 'Speed level' }, value: speedLabel(wpm) },
      ],
      note: {
        bn: 'গতি = শব্দ ÷ মিনিট। কঠিন লেখায় গতি কমে, সহজ লেখায় বাড়ে — তাই একই লেখা দিয়ে বারবার মেপে তুলনা করুন।',
        en: 'Speed is words ÷ minutes. Hard text slows you down and easy text speeds you up, so compare readings of the same text.',
      },
      copyText: `Reading speed: ${fmt(words)} words in ${fmt(minutes)} min → ${fmt(wpm)} WPM (${speedLabel(wpm)}).`,
    };
  },
};
