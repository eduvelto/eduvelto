// Eduvelto — Sentence Counter (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// A sentence ends at ".", "!" or "?" (with an optional closing quote
// or bracket after it). Words are split on whitespace.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function countSentences(text: string): number {
  // Decimals (3.50) and common abbreviations (Mr., Dr., e.g.) contain
  // full stops that do not end a sentence — mask them before matching.
  const masked = text
    .replace(/(\d)\.(\d)/g, '$1\u0001$2')
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e)\./gi, '$1\u0001');
  const hits = masked.match(/[^.!?]+[.!?]+["')\]]*/g);
  if (!hits) return 0;
  return hits.length;
}

export const sentenceCounterSpec: GeneratedToolSpec = {
  slug: 'sentence-counter',
  category: 'education',
  titleBn: 'বাক্য কাউন্টার',
  titleEn: 'Sentence Counter',
  descriptionBn: 'যেকোনো লেখা বসিয়ে বাক্য সংখ্যা, শব্দ সংখ্যা ও প্রতি বাক্যে গড় শব্দ বের করুন।',
  descriptionEn: 'Paste any text to count its sentences, words and average words per sentence.',
  crumbBn: 'বাক্য',
  crumbEn: 'Sentences',
  relatedSlugs: ['word-counter', 'character-counter', 'readability-score-checker'],
  icon: 'paragraph',
  keywords: [
    'sentence counter', 'count sentences in text', 'sentences and words counter',
    'বাক্য কাউন্টার', 'বাক্য গোনা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: বাক্য শেষ হয় ".", "!" বা "?" চিহ্নে — আপনার দেওয়া লেখা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Method: a sentence ends at “.”, “!” or “?” — calculated from the text you enter (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'textarea',
      label: { bn: 'লেখা', en: 'Text' },
      defaultText: 'The sun rose. Birds sang in the trees. It was a new day!',
      placeholder: { bn: 'এখানে লেখা বসান…', en: 'Paste your text here…' },
    },
  ],
  example: { inputs: { text: 'The sun rose. Birds sang in the trees. It was a new day!' }, headline: '3' },
  compute: (inputs) => {
    const text = String(inputs.text ?? '');
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
    if (words.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'লেখার ঘরে কিছু বসান।',
          en: 'Paste some text into the text field.',
        },
      };
    }
    const sentences = countSentences(text);
    if (sentences === 0) {
      return {
        ok: false,
        error: {
          bn: 'লেখায় অন্তত একটি বাক্য থাকতে হবে (. ! ? দিয়ে শেষ)।',
          en: 'The text needs at least one sentence (ending in . ! or ?).',
        },
      };
    }
    const average = words.length / sentences;
    return {
      ok: true,
      headline: fmt(sentences),
      headlineLabel: { bn: 'বাক্য সংখ্যা', en: 'Sentences' },
      tiles: [
        { label: { bn: 'শব্দ সংখ্যা', en: 'Words' }, value: fmt(words.length) },
        { label: { bn: 'প্রতি বাক্যে গড় শব্দ', en: 'Average words per sentence' }, value: fmt(average) },
        { label: { bn: 'অক্ষর সংখ্যা', en: 'Characters' }, value: fmt(text.length) },
      ],
      note: {
        bn: 'বাক্য ধরা হয় ".", "!" বা "?" চিহ্ন দেখে। সংক্ষিপ্ত রূপের বিন্দু (যেমন "ড." বা "Mr.") আলাদা বাক্য হিসেবে গোনা হতে পারে।',
        en: 'Sentences are counted by “.”, “!” or “?”. A full stop in an abbreviation (like “Mr.”) can be counted as a sentence end.',
      },
      copyText: `Sentence count: ${fmt(sentences)} sentences, ${fmt(words.length)} words, average ${fmt(average)} words per sentence.`,
    };
  },
};
