// Eduvelto — Synonyms & Antonyms lookup (Master Spec).
//
// Reads the verified overlay (synonyms-batch-01.json). A word with no
// record returns undefined — the page then shows the honest "not yet
// recorded" state. Synonyms are NEVER invented or guessed.

import SYNONYMS_BATCH_01 from './dictionary/synonyms-batch-01.json';

export interface SynonymRecord {
  w: string;
  synonyms: string[];
  antonyms: string[];
  /** Named standard reference the pair was checked against. */
  source: string;
  checkedAt: string;
}

const SYNONYM_MAP: ReadonlyMap<string, SynonymRecord> = new Map(
  (SYNONYMS_BATCH_01 as unknown as SynonymRecord[]).map((r) => [
    r.w.toLowerCase(),
    r,
  ]),
);

/** Verified synonym/antonym record for a word, if one exists. */
export function synonymRecordFor(word: string): SynonymRecord | undefined {
  return SYNONYM_MAP.get(word.trim().toLowerCase());
}

/** How many words have a verified synonym/antonym record. */
export const VERIFIED_SYNONYM_COUNT = SYNONYM_MAP.size;
