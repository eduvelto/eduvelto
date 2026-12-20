// Eduvelto — dictionary enrichment overlay (Stage A quality gate,
// 20 Dec 2026, accel-v7 lane1 + Worker 1/5 batches 02–05 +
// quality-v7 batches 06–09). Batches
// 01–09 cover the 270 weakest indexable-core entries (by definition +
// example word count): a second original example (ex2) with Bangla
// translation (ex2Bn) and one genuine usage note (usageBn) per word.
// Words without a record show nothing extra — never invented filler.
// The indexation gate in scripts/generate-dictionary-thin-words.mjs
// must NOT require these fields until a meaningful share of the core
// carries them (270/1,811 today; requiring them now would noindex
// 1,541 core pages).
import ENRICHMENT_BATCH_01 from './dictionary/enrichment-batch-01.json';
import ENRICHMENT_BATCH_02 from './dictionary/enrichment-batch-02.json';
import ENRICHMENT_BATCH_03 from './dictionary/enrichment-batch-03.json';
import ENRICHMENT_BATCH_04 from './dictionary/enrichment-batch-04.json';
import ENRICHMENT_BATCH_05 from './dictionary/enrichment-batch-05.json';
import ENRICHMENT_BATCH_06 from './dictionary/enrichment-batch-06.json';
import ENRICHMENT_BATCH_07 from './dictionary/enrichment-batch-07.json';
import ENRICHMENT_BATCH_08 from './dictionary/enrichment-batch-08.json';
import ENRICHMENT_BATCH_09 from './dictionary/enrichment-batch-09.json';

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
    ] as unknown as DictionaryEnrichment[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

export function enrichmentRecordFor(
  word: string,
): DictionaryEnrichment | undefined {
  return ENRICHMENT_MAP.get(word.trim().toLowerCase());
}

/** Words carrying the full Stage A enrichment fields (batches 01–09: 270). */
export const ENRICHED_WORD_COUNT = ENRICHMENT_MAP.size;
