// Eduvelto — IELTS / PTE / TOEFL / Duolingo Score Converter
// (slug: ielts-pte-toefl-score-converter).
//
// Approximate overall-score equivalents between the English tests
// Bangladeshi students use for study abroad, from the test owners'
// published comparison tables (Pearson's PTE Academic concordance,
// ETS's TOEFL iBT tables for both the former 0–120 scale and the
// 1–6 band scale used for tests from 21 January 2026, and
// Duolingo's concordance). There is no official conversion between
// these tests: every match here is approximate, and the
// institution or visa authority decides what it accepts. Pure
// lookup, nothing stored.

export type EnglishTestId = 'ielts' | 'pte' | 'toeflNew' | 'toeflOld' | 'duolingo';

export interface EnglishTestRow {
  ielts: number;
  cefr: string;
  /** PTE Academic overall range; null where Pearson publishes none. */
  pte: [number, number] | null;
  /** TOEFL iBT 1–6 band (tests from 21 Jan 2026). */
  toeflNew: number;
  /** TOEFL iBT 0–120 range (tests before 21 Jan 2026). */
  toeflOld: [number, number];
  duolingo: [number, number];
}

export const ENGLISH_TEST_ROWS: EnglishTestRow[] = [
  { ielts: 9.0, cefr: 'C2', pte: [90, 90], toeflNew: 6.0, toeflOld: [118, 120], duolingo: [160, 160] },
  { ielts: 8.5, cefr: 'C2', pte: [86, 89], toeflNew: 6.0, toeflOld: [115, 117], duolingo: [160, 160] },
  { ielts: 8.0, cefr: 'C1–C2', pte: [79, 85], toeflNew: 6.0, toeflOld: [108, 114], duolingo: [150, 155] },
  { ielts: 7.5, cefr: 'C1', pte: [71, 78], toeflNew: 5.5, toeflOld: [100, 107], duolingo: [140, 145] },
  { ielts: 7.0, cefr: 'C1', pte: [63, 70], toeflNew: 5.0, toeflOld: [91, 99], duolingo: [130, 135] },
  { ielts: 6.5, cefr: 'B2–C1', pte: [55, 62], toeflNew: 4.5, toeflOld: [81, 90], duolingo: [120, 125] },
  { ielts: 6.0, cefr: 'B2', pte: [47, 54], toeflNew: 4.0, toeflOld: [67, 80], duolingo: [105, 115] },
  { ielts: 5.5, cefr: 'B2', pte: [39, 46], toeflNew: 3.5, toeflOld: [51, 66], duolingo: [95, 100] },
  { ielts: 5.0, cefr: 'B1–B2', pte: [31, 38], toeflNew: 2.5, toeflOld: [37, 50], duolingo: [80, 90] },
  { ielts: 4.5, cefr: 'B1', pte: [24, 30], toeflNew: 2.0, toeflOld: [26, 36], duolingo: [65, 75] },
  { ielts: 4.0, cefr: 'B1', pte: null, toeflNew: 1.5, toeflOld: [14, 25], duolingo: [60, 60] },
];

const RANGES: Record<EnglishTestId, [number, number]> = {
  ielts: [4, 9],
  pte: [10, 90],
  toeflNew: [1, 6],
  toeflOld: [0, 120],
  duolingo: [10, 160],
};

/**
 * Find the comparison-table row a score belongs to. For range
 * scales the row whose range contains the score wins; a score in
 * a gap between ranges takes the nearest row below it, and scores
 * past either end clamp to the nearest row.
 */
export function convertEnglishTestScore(
  from: EnglishTestId,
  score: number,
): EnglishTestRow {
  if (!Object.prototype.hasOwnProperty.call(RANGES, from)) throw new Error(`unknown English test: ${from}`);
  const [min, max] = RANGES[from];
  if (!Number.isFinite(score) || score < min || score > max) {
    throw new Error(`${from} score out of range`);
  }

  if (from === 'ielts') {
    const band = Math.round(score * 2) / 2;
    const row = ENGLISH_TEST_ROWS.find((r) => r.ielts === band);
    if (!row) throw new Error('ielts score out of range');
    return row;
  }
  if (from === 'toeflNew') {
    const band = Math.round(score * 2) / 2;
    // Several IELTS bands share one TOEFL band; the lowest IELTS
    // band of the group is the safe reading.
    const matches = ENGLISH_TEST_ROWS.filter((r) => r.toeflNew === band);
    if (matches.length === 0) {
      // Below the table (1.0) clamps to the lowest row.
      return ENGLISH_TEST_ROWS[ENGLISH_TEST_ROWS.length - 1];
    }
    return matches[matches.length - 1];
  }

  const rangeOf = (row: EnglishTestRow): [number, number] | null =>
    from === 'pte' ? row.pte : from === 'toeflOld' ? row.toeflOld : row.duolingo;

  for (const row of ENGLISH_TEST_ROWS) {
    const range = rangeOf(row);
    if (range && score >= range[0] && score <= range[1]) return row;
  }
  // Gap or beyond an end: nearest row whose range starts at or
  // below the score, else the lowest row.
  for (const row of ENGLISH_TEST_ROWS) {
    const range = rangeOf(row);
    if (range && score >= range[0]) return row;
  }
  return ENGLISH_TEST_ROWS[ENGLISH_TEST_ROWS.length - 1];
}
