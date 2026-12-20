// Stage A enrichment overlay (accel-v7 lane1 + Worker 1/5 +
// quality-v7, 20 Dec 2026): pins batches 01–09 — the 270 weakest indexable-core
// words, each with a second original example, its Bangla translation
// and a usage note. Guards against filler/duplicates and against the
// gate being tightened before coverage exists (core must stay 1,811).
import { describe, expect, it } from 'vitest';
import {
  ENRICHED_WORD_COUNT,
  enrichmentRecordFor,
} from '../dictionaryEnrichment';
import { INDEXABLE_DICTIONARY_WORDS } from '../dictionaryThinWords';
import { dictionaryWordBySlug } from '../dictionary';
import BATCH_01 from '../dictionary/enrichment-batch-01.json';
import BATCH_02 from '../dictionary/enrichment-batch-02.json';
import BATCH_03 from '../dictionary/enrichment-batch-03.json';
import BATCH_04 from '../dictionary/enrichment-batch-04.json';
import BATCH_05 from '../dictionary/enrichment-batch-05.json';
import BATCH_06 from '../dictionary/enrichment-batch-06.json';
import BATCH_07 from '../dictionary/enrichment-batch-07.json';
import BATCH_08 from '../dictionary/enrichment-batch-08.json';
import BATCH_09 from '../dictionary/enrichment-batch-09.json';

const ALL_BATCHES = [BATCH_01, BATCH_02, BATCH_03, BATCH_04, BATCH_05, BATCH_06, BATCH_07, BATCH_08, BATCH_09];
const ALL_WORDS = ALL_BATCHES.flatMap((b) =>
  b.map((r) => r.w.toLowerCase()),
);

describe('dictionary enrichment batches 01-09', () => {
  it('covers exactly 270 words, all inside the indexable core', () => {
    for (const batch of ALL_BATCHES) expect(batch).toHaveLength(30);
    expect(ENRICHED_WORD_COUNT).toBe(270);
    expect(new Set(ALL_WORDS).size).toBe(270);
    for (const w of ALL_WORDS) {
      expect(enrichmentRecordFor(w), w).toBeDefined();
      expect(INDEXABLE_DICTIONARY_WORDS.has(w), w).toBe(true);
    }
    expect(INDEXABLE_DICTIONARY_WORDS.size).toBe(1811);
  });

  it('every record is complete, unique and Bangla where required', () => {
    const seen = new Set<string>();
    for (const w of ALL_WORDS) {
      const r = enrichmentRecordFor(w)!;
      const entry = dictionaryWordBySlug(w)!;
      expect(entry, w).toBeDefined();
      expect(r.ex2.split(/\s+/).length, w).toBeGreaterThanOrEqual(5);
      expect(r.ex2, w).not.toBe(entry.ex);
      expect(seen.has(r.ex2), w).toBe(false);
      seen.add(r.ex2);
      expect(/[\u0980-\u09FF]/.test(r.ex2Bn), w).toBe(true);
      expect(/[\u0980-\u09FF]/.test(r.usageBn), w).toBe(true);
      expect(r.usageBn.length, w).toBeGreaterThan(20);
    }
  });

  it('words without a record stay unenriched (no invented filler)', () => {
    expect(enrichmentRecordFor('ability')).toBeUndefined();
    expect(enrichmentRecordFor('education')).toBeUndefined();
  });
});
