// Eduvelto — Cut-mark comparison (Phase 6D, 29 Nov 2026).
//
// After each mock, the student's score is compared with that exam's
// REAL cut-marks of the last 3–5 years and shown as "safe zone" or
// "need N more marks" — ONLY with cut-marks sourced from official
// releases (BPSC, DGME, university notice) or reputable news, with
// the source cited per figure. Where a cut-mark was never published,
// the UI shows "প্রকাশিত হয়নি" — a cut-mark number is NEVER
// invented, and a coaching-site "expected cut-mark" is NEVER shown
// as if it were official.
//
// HONEST FINDING (29 Nov 2026, from the Phase 4 source audit and
// the Phase 6 cut-mark research): BPSC publishes result/merit lists
// only — it has never published a Preliminary cut-mark for any
// recent BCS (43rd–47th). The same holds for the combined Bank
// recruitment, DPE Primary and NTRCA 18th: no official cut-mark
// release exists. So this table starts EMPTY of figures. A figure
// lands here only with {year, mark, source, url} — the test below
// enforces that every numeric mark carries a source.

export interface SourcedCutMark {
  /** e.g. '47th', '2024', 'MBBS 2024-25'. */
  year: string;
  /** The published cut-off score (marks). */
  mark: number;
  /** Where it was published (official body or news outlet). */
  source: string;
  /** The exact official/news URL. */
  url: string;
}

/** Sourced cut-marks per exam slug. EMPTY until a figure is verified
 *  with its source — an empty list means "প্রকাশিত হয়নি". */
export const CUT_MARK_TABLE: Record<string, SourcedCutMark[]> = {
  bcs: [],
  bank: [],
  'primary-teacher': [],
  ntrca: [],
};

export type CutMarkComparison =
  | {
      status: 'not-published';
      /** Why no comparison is possible (shown to the student). */
      reasonBn: string;
      reasonEn: string;
    }
  | {
      status: 'safe';
      /** The latest published cut-mark the score clears. */
      cutMark: SourcedCutMark;
      margin: number;
    }
  | {
      status: 'need-more';
      cutMark: SourcedCutMark;
      /** Marks short of the latest published cut-mark. */
      shortBy: number;
    };

export const CUT_MARK_NOT_PUBLISHED_BN =
  'এই পরীক্ষার কাট-মার্ক কখনো প্রকাশিত হয়নি — কর্তৃপক্ষ শুধু ফলাফলের তালিকা প্রকাশ করে, কাট-মার্ক প্রকাশ করে না। তাই তুলনা দেখানো যাচ্ছে না।';
export const CUT_MARK_NOT_PUBLISHED_EN =
  'This exam’s cut-mark was never published — the authority publishes only the result list, never a cut-mark. So no comparison can be shown.';

/** Latest sourced cut-mark for an exam, or null when none was
 *  ever published. */
export function latestCutMark(examSlug: string): SourcedCutMark | null {
  const marks = CUT_MARK_TABLE[examSlug] ?? [];
  return marks[marks.length - 1] ?? null;
}

/** Pure comparison of one score against one sourced cut-mark.
 *  `score` and `cut.mark` must be on the SAME scale (a full-mock
 *  score out of the exam's total marks — never a section score
 *  scaled up, which would be a fabricated inference). */
export function compareScoreToCutMark(
  score: number,
  cut: SourcedCutMark,
): Extract<CutMarkComparison, { status: 'safe' | 'need-more' }> {
  if (score >= cut.mark) {
    return { status: 'safe', cutMark: cut, margin: score - cut.mark };
  }
  return { status: 'need-more', cutMark: cut, shortBy: cut.mark - score };
}

/** Compare a FULL-MOCK score (out of the exam's total marks) with
 *  the latest sourced cut-mark for that exam. With no sourced
 *  figure the answer is honestly "not published". Section-mock and
 *  live-paper scores are NOT full-mock scores and must never be
 *  passed here. */
export function cutMarkComparison(
  examSlug: string,
  score: number,
): CutMarkComparison {
  const marks = CUT_MARK_TABLE[examSlug] ?? [];
  const latest = marks[marks.length - 1];
  if (!latest) {
    return { status: 'not-published', reasonBn: CUT_MARK_NOT_PUBLISHED_BN, reasonEn: CUT_MARK_NOT_PUBLISHED_EN };
  }
  return compareScoreToCutMark(score, latest);
}
