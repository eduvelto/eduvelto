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
// the Phase 6 cut-mark research — see
// ~/workspace/eduorbit/phase6-cutmarks/cut-marks-research-2026-11-29.md):
// BPSC publishes result/merit lists only — it has EXPLICITLY
// refused to publish BCS Preliminary cut-marks (PSC chairman Md
// Sohorab Hossain to Prothom Alo: "We do not want to publish this
// score"). The same holds for the combined Bank recruitment, DPE
// Primary and NTRCA 18th: no official cut-mark release exists.
// MBBS 2025-26 has ONE reported "last admitted" test score
// (74.25/100, jobstestbd quoting the DGHS result) — NOT added:
// it is an aggregator report, not an official release or reputable
// news, and it is a test score, not the merit score out of 200.
// DU/BUET publish no cut-off either (only pass marks). So this
// table starts EMPTY of figures. A figure lands here only with
// {year, mark, source, url} — the test below enforces that every
// numeric mark carries a source.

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

/** Per-exam reasons where the research found something specific
 *  (BPSC's refusal is on the record; the rest fall back to the
 *  generic reason above). */
export const CUT_MARK_NOT_PUBLISHED_REASONS: Record<string, { bn: string; en: string }> = {
  bcs: {
    bn: 'বিসিএস প্রিলিমিনারির কাট-মার্ক BPSC প্রকাশ করে না — চেয়ারম্যান মো. সোহরাব হোসেন প্রথম আলোকে বলেছেন, "We do not want to publish this score." তাই তুলনা দেখানো যাচ্ছে না।',
    en: 'BPSC does not publish the BCS Preliminary cut-mark — chairman Md Sohorab Hossain told Prothom Alo: "We do not want to publish this score." So no comparison can be shown.',
  },
  bank: {
    bn: 'ব্যাংক নিয়োগ পরীক্ষার কাট-মার্ক BSCS প্রকাশ করে না — শুধু রোল নম্বরের ফলাফলের তালিকা প্রকাশ করা হয়। তাই তুলনা দেখানো যাচ্ছে না।',
    en: 'BSCS does not publish the bank recruitment cut-mark — only roll-number result lists are published. So no comparison can be shown.',
  },
  'primary-teacher': {
    bn: 'প্রাথমিক শিক্ষক নিয়োগ পরীক্ষার কাট-মার্ক DPE প্রকাশ করে না — শুধু রোল নম্বরের ফলাফলের তালিকা প্রকাশ করা হয়; তাছাড়া নির্বাচন উপজেলাভিত্তিক, তাই একক জাতীয় কাট-মার্ক হয় না। তাই তুলনা দেখানো যাচ্ছে না।',
    en: 'DPE does not publish the Primary Teacher cut-mark — only roll-number result lists are published, and selection is upazila-wise, so there is no single national cut-mark. So no comparison can be shown.',
  },
};

export function notPublishedReason(examSlug: string): { bn: string; en: string } {
  return (
    CUT_MARK_NOT_PUBLISHED_REASONS[examSlug] ?? {
      bn: CUT_MARK_NOT_PUBLISHED_BN,
      en: CUT_MARK_NOT_PUBLISHED_EN,
    }
  );
}

/** Latest sourced cut-mark for an exam, or null when none was
 *  ever published. */
export function latestCutMark(examSlug: string): SourcedCutMark | null {
  const marks = CUT_MARK_TABLE[examSlug] ?? [];
  return marks[marks.length - 1] ?? null;
}

/** A fixed official PASS MARK is not a cut-mark — but where an
 *  exam has no cut-off at all, the pass mark is the honest
 *  benchmark. NTRCA has no cut-off: every stage passes at 40%
 *  (18th NTRCA circular — Preliminary pass mark 40% of 100).
 *  Nothing else is in this table today. */
export interface OfficialPassMark {
  /** Pass mark (out of `total`). */
  mark: number;
  total: number;
  /** The rule it comes from. */
  source: string;
  /** The authority's site. */
  url: string;
}

export const PASS_MARK_TABLE: Record<string, OfficialPassMark> = {
  ntrca: {
    mark: 40,
    total: 100,
    source: '১৮তম NTRCA সার্কুলার — প্রিলিমিনারি পাস নম্বর ৪০% (১০০-র মধ্যে ৪০)',
    url: 'https://www.ntrca.gov.bd/',
  },
};

export function passMarkFor(examSlug: string): OfficialPassMark | null {
  return PASS_MARK_TABLE[examSlug] ?? null;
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
    const reason = notPublishedReason(examSlug);
    return { status: 'not-published', reasonBn: reason.bn, reasonEn: reason.en };
  }
  return compareScoreToCutMark(score, latest);
}
