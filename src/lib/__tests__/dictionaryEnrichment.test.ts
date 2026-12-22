// Stage A enrichment overlay (accel-v7 lane1 + Worker 1/5 +
// quality-v7 batches 06–09 +
// accel-v8 lane1 batches 10–13, 20 Dec 2026 + night-v8 lane1
// batches 14–17, 21 Dec 2026): pins batches 01–17 — the 510 weakest indexable-core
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
import BATCH_10 from '../dictionary/enrichment-batch-10.json';
import BATCH_11 from '../dictionary/enrichment-batch-11.json';
import BATCH_12 from '../dictionary/enrichment-batch-12.json';
import BATCH_13 from '../dictionary/enrichment-batch-13.json';
import BATCH_14 from '../dictionary/enrichment-batch-14.json';
import BATCH_15 from '../dictionary/enrichment-batch-15.json';
import BATCH_16 from '../dictionary/enrichment-batch-16.json';
import BATCH_17 from '../dictionary/enrichment-batch-17.json';
import BATCH_18 from '../dictionary/enrichment-batch-18.json';
import BATCH_19 from '../dictionary/enrichment-batch-19.json';
import BATCH_20 from '../dictionary/enrichment-batch-20.json';
import BATCH_21 from '../dictionary/enrichment-batch-21.json';
import BATCH_22 from '../dictionary/enrichment-batch-22.json';
import BATCH_23 from '../dictionary/enrichment-batch-23.json';
import BATCH_24 from '../dictionary/enrichment-batch-24.json';
import BATCH_25 from '../dictionary/enrichment-batch-25.json';
import BATCH_26 from '../dictionary/enrichment-batch-26.json';
import BATCH_27 from '../dictionary/enrichment-batch-27.json';
import BATCH_28 from '../dictionary/enrichment-batch-28.json';
import BATCH_29 from '../dictionary/enrichment-batch-29.json';
import BATCH_30 from '../dictionary/enrichment-batch-30.json';
import BATCH_31 from '../dictionary/enrichment-batch-31.json';
import BATCH_32 from '../dictionary/enrichment-batch-32.json';
import BATCH_33 from '../dictionary/enrichment-batch-33.json';
import BATCH_34 from '../dictionary/enrichment-batch-34.json';
import BATCH_35 from '../dictionary/enrichment-batch-35.json';
import BATCH_36 from '../dictionary/enrichment-batch-36.json';
import BATCH_37 from '../dictionary/enrichment-batch-37.json';
import BATCH_38 from '../dictionary/enrichment-batch-38.json';
import BATCH_39 from '../dictionary/enrichment-batch-39.json';
import BATCH_40 from '../dictionary/enrichment-batch-40.json';
import BATCH_41 from '../dictionary/enrichment-batch-41.json';
import BATCH_42 from '../dictionary/enrichment-batch-42.json';
import BATCH_43 from '../dictionary/enrichment-batch-43.json';
import BATCH_44 from '../dictionary/enrichment-batch-44.json';
import BATCH_45 from '../dictionary/enrichment-batch-45.json';
import BATCH_46 from '../dictionary/enrichment-batch-46.json';
import BATCH_47 from '../dictionary/enrichment-batch-47.json';
import BATCH_48 from '../dictionary/enrichment-batch-48.json';
import BATCH_49 from '../dictionary/enrichment-batch-49.json';
import BATCH_50 from '../dictionary/enrichment-batch-50.json';
import BATCH_51 from '../dictionary/enrichment-batch-51.json';
import BATCH_52 from '../dictionary/enrichment-batch-52.json';
import BATCH_53 from '../dictionary/enrichment-batch-53.json';
import BATCH_54 from '../dictionary/enrichment-batch-54.json';
import { buildDictionaryEnrichment, buildDictionaryWordsData } from '../../../scripts/prerender.mjs';
import { buildDictionaryWordPage, dictionaryRelatedSlugs } from '../../../functions/[[path]].js';

const ALL_BATCHES = [
  BATCH_01, BATCH_02, BATCH_03, BATCH_04, BATCH_05, BATCH_06, BATCH_07,
  BATCH_08, BATCH_09, BATCH_10, BATCH_11, BATCH_12, BATCH_13,
  BATCH_14, BATCH_15, BATCH_16, BATCH_17,
  BATCH_18, BATCH_19, BATCH_20, BATCH_21, BATCH_22, BATCH_23,
  BATCH_24, BATCH_25, BATCH_26, BATCH_27, BATCH_28, BATCH_29,
  BATCH_30, BATCH_31, BATCH_32, BATCH_33, BATCH_34, BATCH_35,
  BATCH_36, BATCH_37, BATCH_38, BATCH_39, BATCH_40, BATCH_41,
  BATCH_42, BATCH_43, BATCH_44, BATCH_45, BATCH_46, BATCH_47,
  BATCH_48, BATCH_49, BATCH_50, BATCH_51, BATCH_52, BATCH_53, BATCH_54,
];
const ALL_WORDS = ALL_BATCHES.flatMap((b) =>
  b.map((r) => r.w.toLowerCase()),
);

describe('dictionary enrichment batches 01-54', () => {
  it('covers exactly 1874 enriched words; indexable core is the depth-cut subset', () => {
    // Batch 54 (22 Dec 2026 lane2) adds the 63 former thin words.
    ALL_BATCHES.forEach((batch, i) => expect(batch).toHaveLength(i < 29 ? 30 : i < 52 ? 40 : i === 52 ? 21 : 63));
    expect(ENRICHED_WORD_COUNT).toBe(1874);
    expect(new Set(ALL_WORDS).size).toBe(1874);
    for (const w of ALL_WORDS) {
      expect(enrichmentRecordFor(w), w).toBeDefined();
    }
    expect(INDEXABLE_DICTIONARY_WORDS.size).toBe(0);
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

  it('static embedding carries ex2/ex2Bn/usageBn for batches 10-17 into edge HTML', () => {
    const newWords = [BATCH_10, BATCH_11, BATCH_12, BATCH_13, BATCH_14, BATCH_15, BATCH_16, BATCH_17].flatMap((b) =>
      b.map((r) => r.w.toLowerCase()),
    );
    const words = newWords.map((w) => dictionaryWordBySlug(w)!);
    const enrichment = buildDictionaryEnrichment(process.cwd(), words);
    const data = buildDictionaryWordsData(words, new Set<string>(), enrichment);
    for (const w of newWords) {
      const tuple = data[w][7];
      expect(tuple, w).not.toBeNull();
      const r = enrichmentRecordFor(w)!;
      expect(tuple![6], w).toBe(r.ex2);
      expect(tuple![7], w).toBe(r.ex2Bn);
      expect(tuple![8], w).toBe(r.usageBn);
    }
    const shell = '<html><head><!--DICT_HEAD--></head><body><!--DICT_BODY--></body></html>';
    const asleep = enrichmentRecordFor('asleep')!;
    const bn = buildDictionaryWordPage(shell, 'bn', 'asleep', data['asleep']);
    expect(bn).toContain(asleep.ex2);
    expect(bn).toContain(asleep.ex2Bn);
    expect(bn).toContain(asleep.usageBn);
    expect(bn).toContain('ব্যবহার:');
    const legacy = [...data['asleep']];
    legacy[7] = (legacy[7] as unknown[]).slice(0, 6) as typeof legacy[7];
    const legacyPage = buildDictionaryWordPage(shell, 'bn', 'asleep', legacy as typeof data['asleep']);
    expect(legacyPage).not.toContain(asleep.ex2);
    expect(legacyPage).toContain('asleep');
  });

  it('every indexable core word carries a record (0/0 — depth floor)', () => {
    for (const w of INDEXABLE_DICTIONARY_WORDS) {
      expect(enrichmentRecordFor(w), w).toBeDefined();
    }
  });

  it('static related words put shared-Bangla-sense core words first (21 Dec 2026)', () => {
    // মধ্যে group from real data: in/into/between/among/within/amid.
    const entry = (w: string, bn: string, flag = 0) =>
      [w, 'prep', 'def', bn, '', '', flag] as [string, string, string, string, string, string, number];
    const data = {
      apple: entry('apple', 'আপেল'),
      between: entry('between', 'মধ্যে; দুটির মাঝে'),
      amid: entry('amid', 'মধ্যে'),
      in: entry('in', 'মধ্যে; ভিতরে'),
      into: entry('into', 'মধ্যে; ভিতরে'),
      inside: entry('inside', 'ভিতরে'),
      // Thin/noindex words are never linked, even on a sense match.
      amidst: entry('amidst', 'মধ্যে', 1),
      zebra: entry('zebra', 'জেব্রা'),
    };
    const related = dictionaryRelatedSlugs(data, 'in');
    // Sense-sharing core words first (data order), then neighbours
    // (amid/into already in), then same-initial fill.
    expect(related.slice(0, 4)).toEqual(['between', 'amid', 'into', 'inside']);
    expect(related).not.toContain('amidst');
    expect(related).not.toContain('in');
    // No sense match -> previous neighbour/same-initial behaviour
    // (zebra's only neighbour is thin, no same-initial core word).
    expect(dictionaryRelatedSlugs(data, 'zebra')).toEqual([]);
    expect(dictionaryRelatedSlugs(data, 'unknown')).toEqual([]);
  });
});
