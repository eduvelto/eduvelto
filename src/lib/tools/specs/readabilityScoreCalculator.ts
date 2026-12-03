// Eduvelto — Readability Score Calculator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Flesch Reading Ease = 206.835 − 1.015 × (words/sentences) − 84.6 ×
// (syllables/words); Flesch–Kincaid grade = 0.39 × (words/sentences)
// + 11.8 × (syllables/words) − 15.59. Syllables use the vowel-group
// heuristic: count groups of vowels, minus one for a trailing silent
// "e" (count never below 1 per word).
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length === 0) return 0;
  const groups = clean.match(/[aeiouy]+/g);
  let count = groups ? groups.length : 0;
  if (clean.endsWith('e') && count > 1) count -= 1;
  return Math.max(1, count);
}

function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter((w) => w.length > 0);
}

function countSentences(text: string): number {
  const hits = text.match(/[^.!?]+[.!?]+["')\]]*/g);
  if (!hits) return splitWords(text).length > 0 ? 1 : 0;
  return hits.length;
}

function easeLabel(score: number): string {
  if (score >= 90) return 'Very easy';
  if (score >= 80) return 'Easy';
  if (score >= 70) return 'Fairly easy';
  if (score >= 60) return 'Standard';
  if (score >= 50) return 'Fairly difficult';
  if (score >= 30) return 'Difficult';
  return 'Very confusing';
}

export const readabilityScoreCalculatorSpec: GeneratedToolSpec = {
  slug: 'readability-score-calculator',
  category: 'education',
  titleBn: 'পঠনযোগ্যতা স্কোর ক্যালকুলেটর',
  titleEn: 'Readability Score Calculator',
  descriptionBn: 'লেখা বসিয়ে ফ্লেশ রিডিং ইজ স্কোর ও ফ্লেশ-কিনকেইড গ্রেড বের করুন — লেখাটি কতটা সহজে পড়া যায় তা জানুন।',
  descriptionEn: 'Paste your text to find its Flesch Reading Ease score and Flesch–Kincaid grade — how easy it is to read.',
  crumbBn: 'পঠনযোগ্যতা স্কোর',
  crumbEn: 'Readability Score',
  relatedSlugs: ['readability-score-checker', 'word-counter', 'keyword-density-checker'],
  icon: 'countDoc',
  keywords: [
    'readability score calculator', 'flesch reading ease', 'flesch kincaid grade level',
    'পঠনযোগ্যতা স্কোর ক্যালকুলেটর', 'ফ্লেশ রিডিং ইজ',
  ],
  sourceNote: {
    bn: 'সূত্র: ফ্লেশ রিডিং ইজ = ২০৬.৮৩৫ − ১.০১৫ × (শব্দ/বাক্য) − ৮৪.৬ × (সিলেবল/শব্দ); ফ্লেশ-কিনকেইড গ্রেড = ০.৩৯ × (শব্দ/বাক্য) + ১১.৮ × (সিলেবল/শব্দ) − ১৫.৫৯ — ফ্লেশ ১৯৪৮, কিনকেইড ও সহকর্মী ১৯৭৫ (ডিসেম্বর ২০২৬)।',
    en: 'Formulas: Flesch Reading Ease = 206.835 − 1.015 × (words/sentences) − 84.6 × (syllables/words); Flesch–Kincaid grade = 0.39 × (words/sentences) + 11.8 × (syllables/words) − 15.59 — Flesch 1948, Kincaid et al. 1975 (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'textarea',
      label: { bn: 'লেখা', en: 'Text' },
      defaultText:
        'Education opens doors to new opportunities and helps students understand the world around them. Regular study builds knowledge step by step.',
      placeholder: { bn: 'এখানে লেখা বসান…', en: 'Paste your text here…' },
    },
  ],
  example: {
    inputs: {
      text: 'Education opens doors to new opportunities and helps students understand the world around them. Regular study builds knowledge step by step.',
    },
    headline: '47.12',
  },
  compute: (inputs) => {
    const text = String(inputs.text ?? '');
    const words = splitWords(text);
    const sentences = countSentences(text);
    if (words.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'লেখার ঘরে কিছু বসান।',
          en: 'Paste some text into the text field.',
        },
      };
    }
    if (sentences === 0) {
      return {
        ok: false,
        error: {
          bn: 'লেখায় অন্তত একটি বাক্য থাকতে হবে।',
          en: 'The text needs at least one sentence.',
        },
      };
    }
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
    const wps = words.length / sentences;
    const spw = syllables / words.length;
    const ease = 206.835 - 1.015 * wps - 84.6 * spw;
    const grade = 0.39 * wps + 11.8 * spw - 15.59;
    return {
      ok: true,
      headline: fmt(ease),
      headlineLabel: { bn: 'ফ্লেশ রিডিং ইজ স্কোর', en: 'Flesch Reading Ease score' },
      tiles: [
        { label: { bn: 'ফ্লেশ-কিনকেইড গ্রেড', en: 'Flesch–Kincaid grade' }, value: fmt(grade) },
        { label: { bn: 'শব্দ / বাক্য / সিলেবল', en: 'Words / sentences / syllables' }, value: `${fmt(words.length)} / ${fmt(sentences)} / ${fmt(syllables)}` },
        { label: { bn: 'মাত্রা', en: 'Level' }, value: easeLabel(ease) },
      ],
      note: {
        bn: 'স্কোর ০–১০০-এর মধ্যে — যত বেশি, লেখা তত সহজ। সিলেবল গোনা হয় স্বরধ্বনির দল ধরে (শেষের নীরব "e" বাদে), তাই বিরল শব্দে হিসাব একটু এদিক-ওদিক হতে পারে।',
        en: 'The score runs 0–100 — higher means easier to read. Syllables are counted by vowel groups (minus a trailing silent “e”), so rare words can shift the count slightly.',
      },
      copyText: `Readability: Flesch Reading Ease ${fmt(ease)} (${easeLabel(ease)}), Flesch–Kincaid grade ${fmt(grade)} — ${fmt(words.length)} words, ${fmt(sentences)} sentences, ${fmt(syllables)} syllables.`,
    };
  },
};
