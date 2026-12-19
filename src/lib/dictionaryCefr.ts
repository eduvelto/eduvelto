// Eduvelto — CEFR levels lookup (Dictionary Gaps Step 2, 1 Dec 2026;
// extended to batches 02–06, 7 Dec 2026, item H).
//
// Reads the verified overlays (cefr-batch-01.json + cefr-batch-02.json
// + cefr-batch-03.json). Batch 03 (19 Dec 2026): 5 A1 records
// (a, I, its, the, would) — Oxford 3000 and CEFR-J Wordlist 1.5
// agree, POS-matched; same 2-source rule as batches 01–02.
// A word with no record has NO CEFR level — the page shows no badge
// and no level, never a guessed or AI-invented one.
// Batch 02 (7 Dec 2026): 3,079 records for batches 02–06 words, same
// rule and sources. Oxford came from the OUP wordlist page snapshot
// (dict-expansion-batch06/vocab/origin/Oxford5000.html — the plain
// oxford-5000.txt carries no levels); CEFR-J + Octanove from the
// Hugging Face merged wordlist (w3nabil/english-cefr-wordlist,
// split by level: A1–B2 = CEFR-J, C1–C2 = Octanove). No C2 record
// can ever be earned: only Octanove lists C2, so two lists can
// never agree on it — C2 stays blank by the rule, not by omission.
//
// HOW A LEVEL WAS EARNED (build: /tmp/cefr-sources/build_cefr.py):
// Three freely published lists, each verified against its documented
// counts — Oxford 5000 (OUP, 5,916 rows: A1 1061 / A2 989 / B1 906 /
// B2 1569 / C1 1391), CEFR-J Vocabulary Profile 1.5 (Tono Lab, TUFS,
// 7,799 rows: A1 1164 / A2 1411 / B1 2446 / B2 2778), Octanove
// Vocabulary Profile C1/C2 1.0 (2,136 rows: C1 1111 / C2 1025).
// Only rows matching the dictionary word's own part of speech count
// (be-/have-/do-verb fold into verb); a list with rows only for
// another part of speech contributes nothing.
//   - 'verified': at least TWO lists agree on the level.
//   - 'oxford-precedence': the lists disagree and no two agree —
//     Oxford's level is used and the record carries a note saying so.
//   - one list only, no list, or an unresolvable conflict: BLANK.
// EVP (Cambridge) has no freely downloadable full wordlist, so
// CEFR-J is the second independent list per the brief's "and/or".

import CEFR_BATCH_01 from './dictionary/cefr-batch-01.json';
import CEFR_BATCH_02 from './dictionary/cefr-batch-02.json';
import CEFR_BATCH_03 from './dictionary/cefr-batch-03.json';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type CefrStatus = 'verified' | 'oxford-precedence';

export interface CefrRecord {
  w: string;
  level: CefrLevel;
  status: CefrStatus;
  /** Per-source level for this word's part of speech (null = not listed). */
  sources: { oxford: CefrLevel | null; cefrj: CefrLevel | null; octanove: CefrLevel | null };
  /** Disagreement note (audit trail); null when the sources agree. */
  note: string | null;
  checkedAt: string;
}

const CEFR_MAP: ReadonlyMap<string, CefrRecord> = new Map(
  (
    [...CEFR_BATCH_01, ...CEFR_BATCH_02, ...CEFR_BATCH_03] as unknown as CefrRecord[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

/** Verified CEFR record for a word, if one exists. */
export function cefrRecordFor(word: string): CefrRecord | undefined {
  return CEFR_MAP.get(word.trim().toLowerCase());
}

/** How many words carry a CEFR level. */
export const CEFR_RECORD_COUNT = CEFR_MAP.size;

/** How many words carry each level. */
export const CEFR_LEVEL_COUNTS: Readonly<Record<CefrLevel, number>> = (() => {
  const counts: Record<CefrLevel, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
  for (const record of CEFR_MAP.values()) {
    counts[record.level] += 1;
  }
  return counts;
})();

/** Words per level, for the dictionary-page filter. */
export const CEFR_WORDS_BY_LEVEL: ReadonlyMap<CefrLevel, ReadonlySet<string>> = (() => {
  const map = new Map<CefrLevel, Set<string>>();
  for (const level of CEFR_LEVELS) map.set(level, new Set());
  for (const record of CEFR_MAP.values()) {
    map.get(record.level)!.add(record.w.toLowerCase());
  }
  return map;
})();
