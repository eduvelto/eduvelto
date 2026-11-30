// Eduvelto — Bangla example translations tests (Dictionary Gaps Step 3,
// 1 Dec 2026).
//
// Pins the bn-examples overlay: exactly the 100 verified words, one
// record each, whose English example matches the seed exactly, with a
// non-empty Bangla translation carrying the honest 'ai-translated'
// status. Anything outside the 100 verified words has no record —
// the page must show no translation, never an invented one.

import { describe, expect, it } from 'vitest';
import BN_EXAMPLES_BATCH_01 from '../dictionary/bn-examples-batch-01.json';
import WORDS_BATCH_01 from '../dictionary/words-batch-01.json';
import {
  BN_EXAMPLE_RECORD_COUNT,
  bnExampleRecordFor,
  type BnExampleRecord,
} from '../dictionaryBnExamples';
import { VERIFIED_WORDS } from '../dictionaryWorld';

const RECORDS = BN_EXAMPLES_BATCH_01 as unknown as BnExampleRecord[];
const SEED_EXAMPLES = new Map(
  (WORDS_BATCH_01 as unknown as { w: string; ex?: string }[]).map((w) => [
    w.w.toLowerCase(),
    w.ex ?? '',
  ]),
);

describe('dictionaryBnExamples (Step 3, 1 Dec 2026)', () => {
  it('covers exactly the 100 verified words, one record each', () => {
    expect(BN_EXAMPLE_RECORD_COUNT).toBe(100);
    expect(RECORDS).toHaveLength(100);
    const words = RECORDS.map((r) => r.w.toLowerCase());
    expect(new Set(words).size).toBe(100);
    expect(new Set(words)).toEqual(new Set(VERIFIED_WORDS.map((w) => w.toLowerCase())));
    for (const w of VERIFIED_WORDS) {
      expect(bnExampleRecordFor(w)).toBeDefined();
    }
  });

  it('every record translates the seed English example exactly', () => {
    for (const r of RECORDS) {
      expect(SEED_EXAMPLES.get(r.w.toLowerCase())).toBe(r.ex);
      expect(r.ex.length).toBeGreaterThan(0);
    }
  });

  it('every translation is non-empty Bangla, honestly labelled ai-translated', () => {
    for (const r of RECORDS) {
      expect(r.bn.trim().length).toBeGreaterThan(0);
      expect(r.bn).toMatch(/[\u0980-\u09FF]/);
      expect(r.status).toBe('ai-translated');
      expect(r.checkedAt).toBe('2026-12-01');
    }
  });

  it('returns undefined for words outside the verified 100', () => {
    expect(bnExampleRecordFor('elephant')).toBeUndefined();
    expect(bnExampleRecordFor('book')).toBeUndefined();
    expect(bnExampleRecordFor('happy')).toBeUndefined();
    expect(bnExampleRecordFor('')).toBeUndefined();
  });

  it('looks up case-insensitively', () => {
    expect(bnExampleRecordFor('TIME')?.bn).toBe('এখন কয়টা বাজে?');
    expect(bnExampleRecordFor(' Time ')?.w).toBe('time');
  });
});
