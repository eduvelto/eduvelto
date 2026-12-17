// Eduvelto — Sentence Counter (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// A sentence ends at ".", "!", "?" or the Bangla dari "।" (with an
// optional closing quote or bracket after it). A trailing fragment
// with no ending mark still counts as one sentence. Words are split
// on whitespace; punctuation-only tokens are not words.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  if (n === 0) return '0'; // never '-0'
  // Tiny non-zero averages keep enough decimals so they never
  // display as a fake 0 (depth21C).
  const a = Math.abs(n);
  const digits =
    a < 0.01 ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2)) : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function countSentences(text: string): number {
  // Decimals (3.50, 1.2.3) and common abbreviations (Mr., Dr., e.g.)
  // contain full stops that do not end a sentence — mask them before
  // matching (depth21C: "e.g." used to keep its first dot and split
  // the sentence; "etc." is masked only mid-sentence, so a sentence
  // ending in "etc." still ends there).
  let masked = text;
  let previous: string;
  do {
    previous = masked;
    masked = masked.replace(/(\d)\.(\d)/g, '$1\u0001$2');
  } while (masked !== previous);
  masked = masked
    .replace(/\b(?:e\.g|i\.e)\./gi, (m) => m.replace(/\./g, '\u0001'))
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs)\./gi, '$1\u0001')
    .replace(/\b[Ee]tc\.(?=\s+[a-z])/g, 'etc\u0001')
    .replace(/\b([A-Z])\.(?=\s+[A-Z])/g, '$1\u0001');
  let count = 0;
  let lastEnd = 0;
  for (const hit of masked.matchAll(/[^.!?।]+[.!?।]+["'”’)\]]*/g)) {
    count += 1;
    lastEnd = (hit.index ?? 0) + hit[0].length;
  }
  // A trailing fragment without an ending mark ("Hello world. This
  // is unfinished") is still a sentence — ignoring it inflated the
  // average words per sentence (depth21C).
  if (/[\p{L}\p{N}]/u.test(masked.slice(lastEnd))) count += 1;
  return count;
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
    bn: 'পদ্ধতি: বাক্য শেষ হয় ".", "!", "?" বা দাঁড়ি (।) চিহ্নে; শেষে চিহ্ন ছাড়া অংশও একটি বাক্য ধরা হয় — আপনার দেওয়া লেখা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Method: a sentence ends at “.”, “!”, “?” or the Bangla dari “।”; a trailing part with no ending mark also counts as one sentence — calculated from the text you enter (December 2026).',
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
    const text = typeof inputs.text === 'string' ? inputs.text : '';
    // Punctuation-only tokens ("Hello . World .") are not words.
    const words = text
      .trim()
      .split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w));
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
    const average = words.length / sentences;
    return {
      ok: true,
      headline: fmt(sentences),
      headlineLabel: { bn: 'বাক্য সংখ্যা', en: 'Sentences' },
      tiles: [
        { label: { bn: 'শব্দ সংখ্যা', en: 'Words' }, value: fmt(words.length) },
        { label: { bn: 'প্রতি বাক্যে গড় শব্দ', en: 'Average words per sentence' }, value: fmt(average) },
        { label: { bn: 'অক্ষর সংখ্যা', en: 'Characters' }, value: fmt([...text].length) },
      ],
      note: {
        bn: 'বাক্য ধরা হয় ".", "!", "?" বা দাঁড়ি (।) চিহ্ন দেখে; শেষে চিহ্ন ছাড়া অংশও একটি বাক্য। "Mr.", "Dr.", "e.g."-এর মতো সংক্ষিপ্ত রূপের বিন্দু বাক্যের শেষ ধরা হয় না, তবে অন্য সংক্ষিপ্ত রূপে গণনা এদিক-ওদিক হতে পারে।',
        en: 'Sentences are counted by “.”, “!”, “?” or the Bangla dari “।”; a trailing part with no ending mark counts as one sentence. Full stops in abbreviations like “Mr.”, “Dr.” and “e.g.” are not sentence ends, but other abbreviations can still shift the count.',
      },
      copyText: `Sentence count: ${fmt(sentences)} sentences, ${fmt(words.length)} words, average ${fmt(average)} words per sentence.`,
    };
  },
};
