// Eduvelto — programmatic dictionary word pages (Dictionary v1, 30 Nov 2026;
// Batch 02 expansion, 1 Dec 2026).
//
// 4,987 English words as learning entries: one English definition, one
// Bangla meaning, one example sentence, and pronunciation (IPA) when the
// entry carries it. The data lives in ./dictionary/words-batch-01.json
// (1,000 entries) + ./dictionary/words-batch-02.json (3,987 entries,
// Oxford 5000 words 1001–5000), each {w, pos, def, bn, ex, ipa?}, and is
// bundled with the lazily-loaded dictionary pages only — it is NOT
// imported by lib/seo.ts, so the entry chunk stays small (see
// INTEGRATION.md for the SEO approach).
//
// HONESTY: these are standard learning entries, never labelled
// "verified". A field that is absent is omitted on the page —
// nothing is invented (no guessed IPA, no invented meaning).
// This module is NOT the Dictionary tool (src/lib/tools/dictionary.ts
// + src/pages/tools/DictionaryTool.tsx): that is a small search
// widget; this is the per-word page data.

import WORDS_BATCH_01 from './dictionary/words-batch-01.json';
import WORDS_BATCH_02 from './dictionary/words-batch-02.json';

export interface DictionaryWord {
  /** The English word (lowercase, URL-safe). */
  w: string;
  /** Part of speech: n | v | adj | adv | pron | prep | det | num | conj | aux | interj. */
  pos: string;
  /** English definition, in plain learner English. */
  def: string;
  /** Bangla meaning. */
  bn: string;
  /** Example sentence (correct English, using the word). */
  ex: string;
  /** IPA pronunciation, when the entry carries one. */
  ipa?: string;
}

/** All 4,987 dictionary words, in data-file order (batch 01, then batch 02). */
export const DICTIONARY_WORDS: readonly DictionaryWord[] = [
  ...(WORDS_BATCH_01 as unknown as readonly DictionaryWord[]),
  ...(WORDS_BATCH_02 as unknown as readonly DictionaryWord[]),
];

/** Exact word count the data files must hold (guarded by dictionary.test.ts). */
export const DICTIONARY_WORD_COUNT = 4987;

/** Index/browse path (under the /:lang prefix). */
export const DICTIONARY_INDEX_PATH = '/dictionary';

/** Part-of-speech labels, Bangla + English. */
export const DICTIONARY_POS_LABELS: Record<string, { bn: string; en: string }> = {
  n: { bn: 'বিশেষ্য', en: 'noun' },
  v: { bn: 'ক্রিয়া', en: 'verb' },
  adj: { bn: 'বিশেষণ', en: 'adjective' },
  adv: { bn: 'ক্রিয়া বিশেষণ', en: 'adverb' },
  pron: { bn: 'সর্বনাম', en: 'pronoun' },
  prep: { bn: 'অব্যয়', en: 'preposition' },
  det: { bn: 'নির্দেশক', en: 'determiner' },
  num: { bn: 'সংখ্যা', en: 'number' },
  conj: { bn: 'সংযোজক', en: 'conjunction' },
  aux: { bn: 'সহায়ক ক্রিয়া', en: 'auxiliary verb' },
  interj: { bn: 'বিস্ময়বোধক', en: 'interjection' },
};

export function dictionaryPosLabel(pos: string, lang: string): string {
  const label = DICTIONARY_POS_LABELS[pos];
  if (!label) return pos;
  // Non-Bangla languages fall back to the English label (repo-wide
  // convention: `lang === 'bn' ? … : …` ternaries render English).
  return lang === 'bn' ? label.bn : label.en;
}

/** URL slug for a word: lowercase, spaces become hyphens, anything
 *  else that is not a–z, 0–9 or hyphen is dropped. Every word in the
 *  data file is already slug-safe; this is the single choke point so
 *  a future word with a space or apostrophe still routes cleanly. */
export function dictionarySlug(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Look a word up by its URL slug (case-insensitive). Unknown slugs
 *  return undefined — the page then renders the honest not-found
 *  state, never a guessed entry. */
export function dictionaryWordBySlug(slug: string): DictionaryWord | undefined {
  const wanted = dictionarySlug(slug);
  if (!wanted) return undefined;
  return DICTIONARY_WORDS.find((entry) => dictionarySlug(entry.w) === wanted);
}

/** Path of one word page, e.g. '/dictionary/book'. */
export function dictionaryWordPath(word: string): string {
  return `/dictionary/${dictionarySlug(word)}`;
}

/** Every word-page path (4,987) — the prerender + sitemap source.
 *  Imported by scripts/prerender.mjs (see INTEGRATION.md). */
export function dictionaryRoutes(): string[] {
  return DICTIONARY_WORDS.map((entry) => dictionaryWordPath(entry.w));
}

/** Neighbour entries in data-file order, for the prev/next links on
 *  a word page. Either side may be undefined (first/last word). */
export function dictionaryNeighbours(word: string): {
  prev: DictionaryWord | undefined;
  next: DictionaryWord | undefined;
} {
  const index = DICTIONARY_WORDS.findIndex((entry) => dictionarySlug(entry.w) === dictionarySlug(word));
  if (index === -1) return { prev: undefined, next: undefined };
  return {
    prev: index > 0 ? DICTIONARY_WORDS[index - 1] : undefined,
    next: index < DICTIONARY_WORDS.length - 1 ? DICTIONARY_WORDS[index + 1] : undefined,
  };
}
