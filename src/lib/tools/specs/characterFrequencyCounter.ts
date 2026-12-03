// Eduvelto — Character Frequency Counter (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Count every letter in the text (case-insensitive, spaces
// ignored). The headline is the letter that appears the most,
// with its count. Ties go to the letter that comes first in the
// alphabet.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const characterFrequencyCounterSpec: GeneratedToolSpec = {
  slug: 'character-frequency-counter',
  category: 'text',
  titleBn: 'অক্ষর গণনা ক্যালকুলেটর',
  titleEn: 'Character Frequency Counter',
  descriptionBn: 'লেখার প্রতিটি অক্ষর কতবার এসেছে তা গুনে সবচেয়ে বেশি ব্যবহৃত অক্ষরটি দেখুন।',
  descriptionEn: 'Count how often each letter appears in your text and see which one is used the most.',
  crumbBn: 'অক্ষর গণনা',
  crumbEn: 'Character Frequency',
  relatedSlugs: ['character-counter', 'word-counter', 'keyword-density-checker'],
  icon: 'chartCheck',
  keywords: [
    'character frequency counter', 'most frequent letter', 'letter count in text',
    'অক্ষর গণনা', 'কোন অক্ষর কতবার',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: ব্যবহারকারীর দেওয়া লেখা — বড়-ছোট হাতের পার্থক্য ছাড়া প্রতিটি অক্ষর গোনা হয়, ফাঁকা জায়গা বাদ দিয়ে (ডিসেম্বর ২০২৬)।',
    en: 'Method: user-entered text — every letter is counted case-insensitively, with spaces ignored (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'textarea',
      label: { bn: 'লেখা', en: 'Text' },
      defaultText: 'hello world',
      placeholder: { bn: 'এখানে লেখা বসান…', en: 'Paste your text here…' },
    },
  ],
  example: { inputs: { text: 'hello world' }, headline: 'l — 3 times' },
  compute: (inputs) => {
    const text = String(inputs.text ?? '');
    const letters = text.toLowerCase().match(/\p{L}/gu) ?? [];
    if (letters.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'লেখার ঘরে অন্তত একটি অক্ষর বসান।',
          en: 'Enter at least one letter in the text box.',
        },
      };
    }
    const counts = new Map<string, number>();
    for (const letter of letters) {
      counts.set(letter, (counts.get(letter) ?? 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    const [topLetter, topCount] = sorted[0];
    const headline = `${topLetter} — ${topCount} ${topCount === 1 ? 'time' : 'times'}`;
    return {
      ok: true,
      headline,
      headlineLabel: { bn: 'সবচেয়ে বেশি ব্যবহৃত অক্ষর', en: 'Most frequent character' },
      tiles: [
        { label: { bn: 'মোট অক্ষর', en: 'Total letters' }, value: fmt(letters.length) },
        { label: { bn: 'আলাদা অক্ষর', en: 'Unique letters' }, value: fmt(counts.size) },
        { label: { bn: 'সবচেয়ে বেশি ব্যবহৃত অক্ষর', en: 'Most frequent character' }, value: headline },
      ],
      note: {
        bn: 'বড় হাতের ও ছোট হাতের একই অক্ষর একসঙ্গে গোনা হয়, আর ফাঁকা জায়গা গণনায় আসে না। সমান সংখ্যায় থাকলে বর্ণমালায় আগে আসা অক্ষরটিকে ধরা হয়।',
        en: 'Uppercase and lowercase forms of the same letter are counted together, and spaces are not counted. On a tie, the letter that comes first in the alphabet is shown.',
      },
      copyText: `Character frequency: most frequent is '${topLetter}' (${topCount} times) out of ${letters.length} letters, ${counts.size} unique.`,
    };
  },
};
