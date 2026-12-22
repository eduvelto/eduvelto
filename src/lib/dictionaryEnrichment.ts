// Eduvelto — dictionary enrichment overlay (Stage A quality gate,
// 20 Dec 2026, accel-v7 lane1 + Worker 1/5 batches 02–05 +
// quality-v7 batches 06–09 +
// accel-v8 lane1 batches 10–13 + night-v8 lane1 batches 14–17).
// Batches 01–53 cover all 1,811 weakest indexable-core entries (by definition +
// Batch 54 (22 Dec 2026 lane2) adds the 63 former thin words
// (abbreviations/units/function words + proper names).
// example word count): a second original example (ex2) with Bangla
// translation (ex2Bn) and one genuine usage note (usageBn) per word.
// Words without a record show nothing extra — never invented filler.
// The indexation gate in scripts/generate-dictionary-thin-words.mjs
// REQUIRES these fields since coverage reached 1,811/1,811
// (21 Dec 2026 gate lock, zero-shrink): a word without a complete
// record here can no longer enter or stay in the indexable core.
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
import ENRICHMENT_BATCH_18 from './dictionary/enrichment-batch-18.json';
import ENRICHMENT_BATCH_19 from './dictionary/enrichment-batch-19.json';
import ENRICHMENT_BATCH_20 from './dictionary/enrichment-batch-20.json';
import ENRICHMENT_BATCH_21 from './dictionary/enrichment-batch-21.json';
import ENRICHMENT_BATCH_22 from './dictionary/enrichment-batch-22.json';
import ENRICHMENT_BATCH_23 from './dictionary/enrichment-batch-23.json';
import ENRICHMENT_BATCH_24 from './dictionary/enrichment-batch-24.json';
import ENRICHMENT_BATCH_25 from './dictionary/enrichment-batch-25.json';
import ENRICHMENT_BATCH_26 from './dictionary/enrichment-batch-26.json';
import ENRICHMENT_BATCH_27 from './dictionary/enrichment-batch-27.json';
import ENRICHMENT_BATCH_28 from './dictionary/enrichment-batch-28.json';
import ENRICHMENT_BATCH_29 from './dictionary/enrichment-batch-29.json';
import ENRICHMENT_BATCH_30 from './dictionary/enrichment-batch-30.json';
import ENRICHMENT_BATCH_31 from './dictionary/enrichment-batch-31.json';
import ENRICHMENT_BATCH_32 from './dictionary/enrichment-batch-32.json';
import ENRICHMENT_BATCH_33 from './dictionary/enrichment-batch-33.json';
import ENRICHMENT_BATCH_34 from './dictionary/enrichment-batch-34.json';
import ENRICHMENT_BATCH_35 from './dictionary/enrichment-batch-35.json';
import ENRICHMENT_BATCH_36 from './dictionary/enrichment-batch-36.json';
import ENRICHMENT_BATCH_37 from './dictionary/enrichment-batch-37.json';
import ENRICHMENT_BATCH_38 from './dictionary/enrichment-batch-38.json';
import ENRICHMENT_BATCH_39 from './dictionary/enrichment-batch-39.json';
import ENRICHMENT_BATCH_40 from './dictionary/enrichment-batch-40.json';
import ENRICHMENT_BATCH_41 from './dictionary/enrichment-batch-41.json';
import ENRICHMENT_BATCH_42 from './dictionary/enrichment-batch-42.json';
import ENRICHMENT_BATCH_43 from './dictionary/enrichment-batch-43.json';
import ENRICHMENT_BATCH_44 from './dictionary/enrichment-batch-44.json';
import ENRICHMENT_BATCH_45 from './dictionary/enrichment-batch-45.json';
import ENRICHMENT_BATCH_46 from './dictionary/enrichment-batch-46.json';
import ENRICHMENT_BATCH_47 from './dictionary/enrichment-batch-47.json';
import ENRICHMENT_BATCH_48 from './dictionary/enrichment-batch-48.json';
import ENRICHMENT_BATCH_49 from './dictionary/enrichment-batch-49.json';
import ENRICHMENT_BATCH_50 from './dictionary/enrichment-batch-50.json';
import ENRICHMENT_BATCH_51 from './dictionary/enrichment-batch-51.json';
import ENRICHMENT_BATCH_52 from './dictionary/enrichment-batch-52.json';
import ENRICHMENT_BATCH_53 from './dictionary/enrichment-batch-53.json';
import ENRICHMENT_BATCH_54 from './dictionary/enrichment-batch-54.json';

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
      ...ENRICHMENT_BATCH_18,
      ...ENRICHMENT_BATCH_19,
      ...ENRICHMENT_BATCH_20,
      ...ENRICHMENT_BATCH_21,
      ...ENRICHMENT_BATCH_22,
      ...ENRICHMENT_BATCH_23,
      ...ENRICHMENT_BATCH_24,
      ...ENRICHMENT_BATCH_25,
      ...ENRICHMENT_BATCH_26,
      ...ENRICHMENT_BATCH_27,
      ...ENRICHMENT_BATCH_28,
      ...ENRICHMENT_BATCH_29,
      ...ENRICHMENT_BATCH_30,
      ...ENRICHMENT_BATCH_31,
      ...ENRICHMENT_BATCH_32,
      ...ENRICHMENT_BATCH_33,
      ...ENRICHMENT_BATCH_34,
      ...ENRICHMENT_BATCH_35,
      ...ENRICHMENT_BATCH_36,
      ...ENRICHMENT_BATCH_37,
      ...ENRICHMENT_BATCH_38,
      ...ENRICHMENT_BATCH_39,
      ...ENRICHMENT_BATCH_40,
      ...ENRICHMENT_BATCH_41,
      ...ENRICHMENT_BATCH_42,
      ...ENRICHMENT_BATCH_43,
      ...ENRICHMENT_BATCH_44,
      ...ENRICHMENT_BATCH_45,
      ...ENRICHMENT_BATCH_46,
      ...ENRICHMENT_BATCH_47,
      ...ENRICHMENT_BATCH_48,
      ...ENRICHMENT_BATCH_49,
      ...ENRICHMENT_BATCH_50,
      ...ENRICHMENT_BATCH_51,
      ...ENRICHMENT_BATCH_52,
      ...ENRICHMENT_BATCH_53,
      ...ENRICHMENT_BATCH_54,
    ] as unknown as DictionaryEnrichment[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

export function enrichmentRecordFor(
  word: string,
): DictionaryEnrichment | undefined {
  return ENRICHMENT_MAP.get(word.trim().toLowerCase());
}

/** Words carrying the full Stage A enrichment fields (batches 01–53: 1,811). */
export const ENRICHED_WORD_COUNT = ENRICHMENT_MAP.size;
