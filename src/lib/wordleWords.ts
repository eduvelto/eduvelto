// Eduvelto Wordle — word lists (2 Dec 2026, Eduvelto Games).
//
// The words come ONLY from Eduvelto's own dictionary data
// (src/lib/dictionary.ts — 6,795 entries in words-batch-01..06).
// Nothing is invented: every answer and every valid guess is an
// entry of that dictionary, with a real Bangla meaning and an
// English definition for the reveal.
//
// Answer pool: the 5-letter words of words-batch-01 (1,000 entries)
// + words-batch-02 (3,987 entries) — the Oxford 5000, i.e. the most
// common words, so the daily word is always guessable. The 5-letter
// words of batches 03–06 (NGSL/NAWL/COCA/BNC) are valid guesses
// only — they include clinical terms (tumour, urine, sperm) and the
// dictionary's kept profanity word, which must never be a daily
// answer. The boundary is guarded by wordleWords.test.ts: if the
// batch files change size, the test fails loudly instead of
// silently widening the answer pool.

import { DICTIONARY_WORDS, type DictionaryWord } from './dictionary';

/** words-batch-01.json (1,000) + words-batch-02.json (3,987). */
export const WORDLE_ANSWER_SOURCE_COUNT = 1000 + 3987;

function isFiveLetterWord(w: DictionaryWord): boolean {
  return /^[a-z]{5}$/.test(w.w);
}

/** All 5-letter dictionary words (6 batches): valid guesses. */
export const WORDLE_GUESS_WORDS: readonly DictionaryWord[] = DICTIONARY_WORDS.filter(isFiveLetterWord);

/** 5-letter words of the Oxford 5000 (batches 01+02): daily answers. */
export const WORDLE_ANSWER_WORDS: readonly DictionaryWord[] = DICTIONARY_WORDS.slice(
  0,
  WORDLE_ANSWER_SOURCE_COUNT,
).filter(isFiveLetterWord);

const WORDLE_GUESS_SET: ReadonlySet<string> = new Set(WORDLE_GUESS_WORDS.map((w) => w.w));

export function isValidWordleGuess(word: string): boolean {
  return WORDLE_GUESS_SET.has(word.toLowerCase());
}

export function wordleEntry(word: string): DictionaryWord | undefined {
  const lower = word.toLowerCase();
  return DICTIONARY_WORDS.find((w) => w.w === lower);
}

/** Dhaka date as YYYY-MM-DD (the daily word follows Dhaka time). */
export function dhakaDateString(when: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(when);
}

/** FNV-1a hash — deterministic, no dependencies. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** The daily answer for a Dhaka date — same date, same word. */
export function dailyWordleWord(date: string): DictionaryWord {
  const index = hashString(`eduvelto-wordle:${date}`) % WORDLE_ANSWER_WORDS.length;
  return WORDLE_ANSWER_WORDS[index];
}

/** A random answer for practice mode (a fresh word every round). */
export function randomWordleWord(): DictionaryWord {
  const index = Math.floor(Math.random() * WORDLE_ANSWER_WORDS.length);
  return WORDLE_ANSWER_WORDS[index];
}
