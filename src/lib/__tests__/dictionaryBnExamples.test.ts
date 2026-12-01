// Eduvelto — Bangla example translations tests (Dictionary Gaps Step 3,
// 1 Dec 2026).
//
// Pins the bn-examples overlay: exactly the 100 verified words from
// batches 01–02 (the Step-3 scope), one record each, whose English
// example matches the seed exactly, with a non-empty Bangla translation
// carrying the honest 'ai-translated' status. The 304 batch-03 verified
// words (1 Dec 2026) have NO Bangla-example record yet — that is a
// known gap, not a silent omission: the page must show no translation,
// never an invented one.

import { describe, expect, it } from 'vitest';
import BN_EXAMPLES_BATCH_01 from '../dictionary/bn-examples-batch-01.json';
import WORDS_BATCH_01 from '../dictionary/words-batch-01.json';
import VERIFICATION_BATCH_01 from '../dictionary/verification-batch-01.json';
import VERIFICATION_BATCH_02 from '../dictionary/verification-batch-02.json';
import {
  BN_EXAMPLE_RECORD_COUNT,
  bnExampleRecordFor,
  type BnExampleRecord,
} from '../dictionaryBnExamples';
import { VERIFIED_WORDS } from '../dictionaryWorld';

// Step 3 covers the verified words as of 30 Nov 2026 (batches 01–02:
// 16 + 84 = 100). Batch 03 (1 Dec 2026) added 304 more verified words
// with no Bangla-example record yet.
const STEP3_VERIFIED_WORDS = [
  ...(VERIFICATION_BATCH_01 as unknown as { w: string }[]).map((r) => r.w.toLowerCase()),
  ...(VERIFICATION_BATCH_02 as unknown as { w: string }[]).map((r) => r.w.toLowerCase()),
];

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
    expect(new Set(words)).toEqual(
      new Set(STEP3_VERIFIED_WORDS.map((w) => w.toLowerCase())),
    );
    for (const w of STEP3_VERIFIED_WORDS) {
      expect(bnExampleRecordFor(w)).toBeDefined();
    }
  });

  it('the 398 batch-03 + batch-04 + batch-05 + batch-06 + batch-07 verified words have no record yet (known gap)', () => {
    // Batch 03 verified 304 batch-02 words, batch 04 verified 9
    // batch-03 words, batch 05 verified 28 batch-04 words, batch 06
    // verified 34 batch-05 COCA words and batch 07 verified 23
    // batch-06 BNC words on 1 Dec 2026; their Bangla
    // example translations are not recorded yet. The page must show no
    // translation for them, never an invented one.
    expect(VERIFIED_WORDS).toHaveLength(498);
    const batch03Words = VERIFIED_WORDS.filter(
      (w) => !STEP3_VERIFIED_WORDS.includes(w),
    );
    expect(batch03Words).toHaveLength(398);
    for (const w of batch03Words) {
      expect(bnExampleRecordFor(w)).toBeUndefined();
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
