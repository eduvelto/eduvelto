// Eduvelto — dictionary enrichment overlay (Stage A quality gate,
// 20 Dec 2026, accel-v7 lane1 + Worker 1/5 batches 02–05 +
// quality-v7 batches 06–09 +
// accel-v8 lane1 batches 10–13 + night-v8 lane1 batches 14–17).
// Batches 01–17 cover the 510 weakest indexable-core entries (by definition +
// example word count): a second original example (ex2) with Bangla
// translation (ex2Bn) and one genuine usage note (usageBn) per word.
// Words without a record show nothing extra — never invented filler.
// The indexation gate in scripts/generate-dictionary-thin-words.mjs
// must NOT require these fields until a meaningful share of the core
// carries them (510/1,811 today; requiring them now would noindex
// 1,301 core pages).
import ENRICHMENT_BATCH_01 from './dictionary/enrichment-batch-01.json';
import ENRICHMENT_BATCH_02 from './dictionary/enrichment-batch-02.json';
import ENRICHMENT_BATCH_03 from './dictionary/enrichment-batch-03.json';
import ENRICHMENT_BATCH_04 from './dictionary/enrichment-batch-04.json';
import ENRICHMENT_BATCH_05 from './dictionary/enrichment-batch-05.json';
import ENRICHMENT_BATCH_06 from './dictionary/enrichment-batch-06.json';
import ENRICHMENT_BATCH_07 from './dictionary/enrichment-batch-07.json';
import ENRICHMENT_BATCH_08 from './dictionary/enrichment-batch-08.json';
import ENRICHMENT_BATCH_09 from './dictionary/enrichment-batch-09.json';
import ENRICHMENT_BATCH_10 from './dictionary/enrichment-batch-10.json';
import ENRICHMENT_BATCH_11 from './dictionary/enrichment-batch-11.json';
import ENRICHMENT_BATCH_12 from './dictionary/enrichment-batch-12.json';
import ENRICHMENT_BATCH_13 from './dictionary/enrichment-batch-13.json';
import ENRICHMENT_BATCH_14 from './dictionary/enrichment-batch-14.json';
import ENRICHMENT_BATCH_15 from './dictionary/enrichment-batch-15.json';
import ENRICHMENT_BATCH_16 from './dictionary/enrichment-batch-16.json';
import ENRICHMENT_BATCH_17 from './dictionary/enrichment-batch-17.json';

export interface DictionaryEnrichment {
  w: string;
  /** Second original example sentence, sense-matched to the entry. */
  ex2: string;
  /** Bangla translation of ex2. */
  ex2Bn: string;
  /** One genuine usage note in Bangla (grammar/confusion/collocation). */
  usageBn: string;
}

const ENRICHMENT_MAP: ReadonlyMap<string, DictionaryEnrichment> = new Map(
  (
    [
      ...ENRICHMENT_BATCH_01,
      ...ENRICHMENT_BATCH_02,
      ...ENRICHMENT_BATCH_03,
      ...ENRICHMENT_BATCH_04,
      ...ENRICHMENT_BATCH_05,
      ...ENRICHMENT_BATCH_06,
      ...ENRICHMENT_BATCH_07,
      ...ENRICHMENT_BATCH_08,
      ...ENRICHMENT_BATCH_09,
      ...ENRICHMENT_BATCH_10,
      ...ENRICHMENT_BATCH_11,
      ...ENRICHMENT_BATCH_12,
      ...ENRICHMENT_BATCH_13,
      ...ENRICHMENT_BATCH_14,
      ...ENRICHMENT_BATCH_15,
      ...ENRICHMENT_BATCH_16,
      ...ENRICHMENT_BATCH_17,
    ] as unknown as DictionaryEnrichment[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

export function enrichmentRecordFor(
  word: string,
): DictionaryEnrichment | undefined {
  return ENRICHMENT_MAP.get(word.trim().toLowerCase());
}

/** Words carrying the full Stage A enrichment fields (batches 01–17: 510). */
export const ENRICHED_WORD_COUNT = ENRICHMENT_MAP.size;
