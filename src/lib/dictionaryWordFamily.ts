// Eduvelto — Word Family lookup (Dictionary Gaps Step 4, 1 Dec 2026;
// extended to batches 02–06, 7 Dec 2026, item H).
//
// Reads the verified overlays (word-family-batch-01.json +
// word-family-batch-02.json + word-family-batch-03.json +
// word-family-batch-04.json). Batch 04 (19 Dec 2026): 8 related/
// paradigm-form records (a, I, its, these, those, thou, whichever,
// would), each with its named source — see each record's `source`.
// Batch 03
// (19 Dec 2026): 4 records (atlantic, olympics, protestant,
// trillion) checked against Wiktionary derived/related terms with a
// second named source where available — see each record's `source`.
// A word with no record returns
// undefined — the page then shows the honest "not yet recorded"
// state. Word-family forms are NEVER invented or guessed.
// Batch 02 (7 Dec 2026): 2,087 records for batches 02–06 words,
// same 2-source rule, every pair eyeballed (65 pairs dropped).
//
// A form counts as verified only when TWO independent sources agree:
// it is a derivational relative in Open English WordNet 2025 (CC-BY)
// AND it appears in the word's Wiktionary "Derived terms" or "Related
// terms" section (CC BY-SA). Inflections (going, thinking, longer),
// variant spellings (useable) and sense-mismatched links (modal
// 'must' -> 'musty', container 'can' -> 'cannery') are excluded by
// the rule itself; every shipped pair was also eyeballed.

import WORD_FAMILY_BATCH_01 from './dictionary/word-family-batch-01.json';
import WORD_FAMILY_BATCH_02 from './dictionary/word-family-batch-02.json';
import WORD_FAMILY_BATCH_03 from './dictionary/word-family-batch-03.json';
import WORD_FAMILY_BATCH_04 from './dictionary/word-family-batch-04.json';

export interface WordFamilyRecord {
  w: string;
  /** Derivationally related forms, verified by two sources. */
  forms: string[];
  /** Named standard references the forms were checked against. */
  source: string;
  checkedAt: string;
}

const WORD_FAMILY_MAP: ReadonlyMap<string, WordFamilyRecord> = new Map(
  (
    [
      ...WORD_FAMILY_BATCH_01,
      ...WORD_FAMILY_BATCH_02,
      ...WORD_FAMILY_BATCH_03,
      ...WORD_FAMILY_BATCH_04,
    ] as unknown as WordFamilyRecord[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

/** Verified word-family record for a word, if one exists. */
export function wordFamilyRecordFor(word: string): WordFamilyRecord | undefined {
  return WORD_FAMILY_MAP.get(word.trim().toLowerCase());
}

/** How many words have a verified word-family record. */
export const VERIFIED_WORD_FAMILY_COUNT = WORD_FAMILY_MAP.size;

/** All verified word-family records, sorted by word (Explorer page). */
export const ALL_WORD_FAMILY_RECORDS: readonly WordFamilyRecord[] = [
  ...WORD_FAMILY_MAP.values(),
].sort((a, b) => a.w.localeCompare(b.w));
