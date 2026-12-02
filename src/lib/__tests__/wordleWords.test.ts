// Eduvelto Wordle — word-list provenance tests (2 Dec 2026).
//
// Every answer and every valid guess must be a real entry of
// Eduvelto's own dictionary (src/lib/dictionary.ts, 6,795 words).
// Nothing is invented. If the dictionary data changes, these tests
// fail loudly instead of letting the game drift.
import { describe, expect, it } from 'vitest';
import { DICTIONARY_WORDS } from '../dictionary';
import WORDS_BATCH_01 from '../dictionary/words-batch-01.json';
import WORDS_BATCH_02 from '../dictionary/words-batch-02.json';
import {
  dailyWordleWord,
  dhakaDateString,
  hashString,
  isValidWordleGuess,
  randomWordleWord,
  wordleEntry,
  WORDLE_ANSWER_SOURCE_COUNT,
  WORDLE_ANSWER_WORDS,
  WORDLE_GUESS_WORDS,
} from '../wordleWords';

const PROFANITY_BLOCKLIST = [
  'bitch',
  'fuck',
  'shit',
  'dick',
  'cock',
  'pussy',
  'whore',
  'slut',
  'bastard',
  'crap',
  'piss',
  'porn',
];

describe('wordle word lists come from the dictionary', () => {
  it('guards the answer-pool boundary (batch 01 + batch 02 sizes)', () => {
    expect(WORDS_BATCH_01.length).toBe(1000);
    expect(WORDS_BATCH_02.length).toBe(3987);
    expect(WORDLE_ANSWER_SOURCE_COUNT).toBe(1000 + 3987);
    expect(DICTIONARY_WORDS.length).toBe(6795);
  });

  it('has 871 five-letter guess words, all with a Bangla meaning + definition', () => {
    expect(WORDLE_GUESS_WORDS.length).toBe(871);
    const seen = new Set<string>();
    for (const w of WORDLE_GUESS_WORDS) {
      expect(w.w).toMatch(/^[a-z]{5}$/);
      expect(w.bn.trim().length).toBeGreaterThan(0);
      expect(w.def.trim().length).toBeGreaterThan(0);
      expect(seen.has(w.w)).toBe(false);
      seen.add(w.w);
    }
  });

  it('has 707 answer words, all inside the guess list', () => {
    expect(WORDLE_ANSWER_WORDS.length).toBe(707);
    const guessSet = new Set(WORDLE_GUESS_WORDS.map((w) => w.w));
    for (const w of WORDLE_ANSWER_WORDS) {
      expect(guessSet.has(w.w)).toBe(true);
    }
  });

  it('never puts a profanity or clinical word in the answer pool', () => {
    const answers = new Set(WORDLE_ANSWER_WORDS.map((w) => w.w));
    for (const bad of PROFANITY_BLOCKLIST) {
      expect(answers.has(bad)).toBe(false);
    }
    for (const clinical of ['sperm', 'urine', 'tumor', 'bowel', 'ulcer', 'fetal']) {
      expect(answers.has(clinical)).toBe(false);
    }
  });

  it('every answer word resolves to a dictionary entry with meaning', () => {
    for (const w of WORDLE_ANSWER_WORDS) {
      const entry = wordleEntry(w.w);
      expect(entry).toBeDefined();
      expect(entry?.bn).toBe(w.bn);
    }
  });

  it('validates guesses against the dictionary only', () => {
    expect(isValidWordleGuess('apple')).toBe(true);
    expect(isValidWordleGuess('APPLE')).toBe(true);
    expect(isValidWordleGuess('zzzzz')).toBe(false);
    expect(isValidWordleGuess('abcd')).toBe(false);
    expect(isValidWordleGuess('apples')).toBe(false);
  });
});

describe('daily word', () => {
  it('is deterministic per Dhaka date and always from the answer pool', () => {
    const answers = new Set(WORDLE_ANSWER_WORDS.map((w) => w.w));
    for (let day = 1; day <= 30; day++) {
      const date = `2026-12-${String(day).padStart(2, '0')}`;
      const first = dailyWordleWord(date);
      const second = dailyWordleWord(date);
      expect(first.w).toBe(second.w);
      expect(answers.has(first.w)).toBe(true);
    }
  });

  it('varies across dates (not one word for the whole month)', () => {
    const seen = new Set<string>();
    for (let day = 1; day <= 30; day++) {
      seen.add(dailyWordleWord(`2026-12-${String(day).padStart(2, '0')}`).w);
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  it('hashes deterministically', () => {
    expect(hashString('eduvelto-wordle:2026-12-02')).toBe(hashString('eduvelto-wordle:2026-12-02'));
    expect(hashString('eduvelto-wordle:2026-12-02')).not.toBe(hashString('eduvelto-wordle:2026-12-03'));
  });

  it('formats the Dhaka date', () => {
    // 2026-12-02 00:30 UTC is 06:30 in Dhaka — still 2 Dec.
    expect(dhakaDateString(new Date('2026-12-02T00:30:00Z'))).toBe('2026-12-02');
    // 2026-12-01 19:30 UTC is 2026-12-02 01:30 in Dhaka.
    expect(dhakaDateString(new Date('2026-12-01T19:30:00Z'))).toBe('2026-12-02');
  });

  it('picks practice words from the answer pool', () => {
    const answers = new Set(WORDLE_ANSWER_WORDS.map((w) => w.w));
    for (let i = 0; i < 20; i++) {
      expect(answers.has(randomWordleWord().w)).toBe(true);
    }
  });
});
