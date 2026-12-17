// Eduvelto — Syllable Counter (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Vowel-group heuristic: count groups of vowels (a, e, i, o, u, y)
// in each word, minus one for a trailing silent "e" (never below 1
// syllable per word). It is a heuristic, not a dictionary lookup.
import type { GeneratedToolSpec } from './types';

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

function cleanWord(word: string): string {
  // Strip accents (café -> cafe) so accented letters still count (depth22A).
  return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
}

function countSyllables(word: string): number {
  const clean = cleanWord(word);
  if (clean.length === 0) return 0;
  const groups = clean.match(/[aeiouy]+/g);
  let count = groups ? groups.length : 0;
  // A trailing silent "e" is dropped — except consonant + "le"
  // (table, apple, syllable), where the "le" is its own syllable (depth22A).
  if (clean.endsWith('e') && count > 1 && !/[^aeiouy]le$/.test(clean)) count -= 1;
  return Math.max(1, count);
}

export const syllableCounterSpec: GeneratedToolSpec = {
  slug: 'syllable-counter',
  category: 'education',
  titleBn: 'সিলেবল কাউন্টার',
  titleEn: 'Syllable Counter',
  descriptionBn: 'যেকোনো লেখা বসিয়ে মোট সিলেবল, শব্দ সংখ্যা ও প্রতি শব্দে গড় সিলেবল বের করুন।',
  descriptionEn: 'Paste any text to count its total syllables, words and average syllables per word.',
  crumbBn: 'সিলেবল',
  crumbEn: 'Syllables',
  relatedSlugs: ['word-counter', 'character-counter', 'readability-score-checker'],
  icon: 'scanText',
  keywords: [
    'syllable counter', 'count syllables in text', 'syllables per word',
    'সিলেবল কাউন্টার', 'সিলেবল গোনা',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: স্বরধ্বনির দল গোনার নিয়ম (শেষের নীরব "e" বাদে) — আপনার দেওয়া লেখা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Method: the vowel-group rule (minus a trailing silent “e”), calculated from the text you enter (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'textarea',
      label: { bn: 'লেখা', en: 'Text' },
      defaultText: 'Education opens doors',
      placeholder: { bn: 'এখানে লেখা বসান…', en: 'Paste your text here…' },
    },
  ],
  example: { inputs: { text: 'Education opens doors' }, headline: '7' },
  compute: (inputs) => {
    const text = typeof inputs.text === 'string' ? inputs.text : '';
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
    const letterWords = words.filter((w) => cleanWord(w).length > 0);
    if (letterWords.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'ইংরেজি শব্দ বসান।',
          en: 'Enter some English words.',
        },
      };
    }
    const counts = letterWords.map((w) => countSyllables(w));
    const total = counts.reduce((sum, c) => sum + c, 0);
    const average = total / letterWords.length;
    const breakdown = letterWords.slice(0, 30).map((w, i) => `${w.replace(/[^A-Za-z]/g, '').slice(0, 24)}: ${counts[i]}`).join(' · ') + (letterWords.length > 30 ? ' …' : '');
    return {
      ok: true,
      headline: fmt(total),
      headlineLabel: { bn: 'মোট সিলেবল', en: 'Total syllables' },
      tiles: [
        { label: { bn: 'শব্দ সংখ্যা', en: 'Words' }, value: fmt(letterWords.length) },
        { label: { bn: 'প্রতি শব্দে গড় সিলেবল', en: 'Average syllables per word' }, value: fmt(average) },
        { label: { bn: 'শব্দভিত্তিক হিসাব', en: 'Per-word count' }, value: breakdown },
      ],
      note: {
        bn: 'সিলেবল গোনা হয় স্বরধ্বনির দল ধরে — শেষের নীরব "e" বাদ দেওয়া হয়। বিরল বা বিদেশি শব্দে হিসাব একটু এদিক-ওদিক হতে পারে।',
        en: 'Syllables are counted by vowel groups, minus a trailing silent “e”. Rare or foreign words can shift the count slightly.',
      },
      copyText: `Syllable count: ${fmt(total)} syllables in ${fmt(letterWords.length)} words (average ${fmt(average)} per word). ${breakdown}.`,
    };
  },
};
