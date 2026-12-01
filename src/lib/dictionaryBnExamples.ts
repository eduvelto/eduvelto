// Eduvelto — Bangla translations of dictionary example sentences
// (Dictionary Gaps Step 3, 1 Dec 2026).
//
// Reads the overlay (bn-examples-batch-01.json). It covers ONLY the
// 100 human-verified words (verification-batch-01 + -02) — one Bangla
// translation per word, for that word's single seed English example.
// A word with no record has NO Bangla example translation — the page
// shows no translation, never a guessed or invented one.
//
// HONESTY: every translation here is AI-authored (1 Dec 2026), NOT
// human-verified. The page MUST show the "অনুবাদ — মানুষের যাচাই চলছে"
// label with each translation. When a teacher/owner verifies a
// translation, its status moves to 'verified' in a later batch;
// until then no translation may be presented as checked.

import BN_EXAMPLES_BATCH_01 from './dictionary/bn-examples-batch-01.json';

export type BnExampleStatus = 'ai-translated' | 'verified';

export interface BnExampleRecord {
  w: string;
  /** The seed English example this translation belongs to (audit key). */
  ex: string;
  /** Bangla translation of `ex`. */
  bn: string;
  status: BnExampleStatus;
  checkedAt: string;
}

const BN_EXAMPLE_MAP: ReadonlyMap<string, BnExampleRecord> = new Map(
  (BN_EXAMPLES_BATCH_01 as unknown as BnExampleRecord[]).map((r) => [r.w.toLowerCase(), r]),
);

/** Bangla example translation for a word, if one exists. */
export function bnExampleRecordFor(word: string): BnExampleRecord | undefined {
  return BN_EXAMPLE_MAP.get(word.trim().toLowerCase());
}

/** How many words carry a Bangla example translation. */
export const BN_EXAMPLE_RECORD_COUNT = BN_EXAMPLE_MAP.size;
