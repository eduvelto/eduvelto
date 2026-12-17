/**
 * BCS Marks Calculator — pure logic.
 *
 * Structure as EDITABLE DATA with source + date (BPSC published
 * structure, noted 27 Nov 2026 — verify against the current BPSC
 * circular; the viva mark has differed across sources, so it is
 * shown as 100 here with that warning in the UI): Preliminary 200
 * MCQ (1 mark each, negative 0.5 per wrong answer), Written 900
 * (Bangla 200, English 200, Bangladesh Affairs 200, International
 * Affairs 100, Mathematical Reasoning & Mental Ability 100,
 * General Science & Technology 100), Viva 100. Total 1200.
 * Pure functions only: no network, no storage, no DOM.
 */

export const BCS_STRUCTURE = {
  prelimTotal: 200,
  negativePerWrong: 0.5,
  writtenSubjects: [
    { key: 'bangla', bn: 'বাংলা', en: 'Bangla', max: 200 },
    { key: 'english', bn: 'ইংরেজি', en: 'English', max: 200 },
    { key: 'bangladeshAffairs', bn: 'বাংলাদেশ বিষয়াবলি', en: 'Bangladesh Affairs', max: 200 },
    { key: 'internationalAffairs', bn: 'আন্তর্জাতিক বিষয়াবলি', en: 'International Affairs', max: 100 },
    { key: 'mathMental', bn: 'গাণিতিক যুক্তি ও মানসিক দক্ষতা', en: 'Mathematical Reasoning & Mental Ability', max: 100 },
    { key: 'scienceTech', bn: 'সাধারণ বিজ্ঞান ও প্রযুক্তি', en: 'General Science & Technology', max: 100 },
  ],
  writtenTotal: 900,
  vivaTotal: 100,
  grandTotal: 1200,
  sourceBn: 'বিপিএসসির প্রকাশিত বিসিএস পরীক্ষার কাঠামো — ২৭ নভেম্বর ২০২৬ তারিখে লেখা; বর্তমান বিজ্ঞপ্তি দেখে যাচাই করুন। ভাইভার নম্বর বিভিন্ন সূত্রে ভিন্ন দেখা গেছে।',
  sourceEn: 'BPSC published BCS examination structure — noted 27 Nov 2026; verify against the current BPSC circular. The viva mark has differed across sources.',
  notedDate: '2026-11-27',
} as const;

export interface BcsMarksInput {
  prelimCorrect: number;
  prelimWrong: number;
  written: Record<string, number>;
  viva: number;
}

export interface BcsBreakdownRow {
  key: string;
  bn: string;
  en: string;
  marks: number;
  max: number;
  /** marks as a percentage of max, 1 decimal place. */
  pct: number;
  /** max − marks (marks not obtained in this row). */
  lost: number;
}

export interface BcsMarksResult {
  prelimScore: number;
  /** Prelim questions neither correct nor wrong: 200 − correct − wrong. */
  prelimUnattempted: number;
  writtenTotal: number;
  viva: number;
  grandTotal: number;
  prelimPct: number;
  writtenPct: number;
  vivaPct: number;
  overallPct: number;
  /** Prelim, each written subject, then viva — marks/max/%/lost. */
  breakdown: BcsBreakdownRow[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const pct1 = (marks: number, max: number) => Math.round((marks / max) * 1000) / 10;

/**
 * Hand-check: prelim 150 correct, 30 wrong -> 150 - 15 = 135;
 * written all max -> 900; viva 80 -> grand 1115/1200 = 92.92%.
 */
export function calculateBcsMarks(input: BcsMarksInput): BcsMarksResult {
  const { prelimCorrect, prelimWrong, written, viva } = input;
  if (!Number.isInteger(prelimCorrect) || prelimCorrect < 0 || prelimCorrect > 200) {
    throw new Error('Preliminary correct answers must be 0–200');
  }
  if (!Number.isInteger(prelimWrong) || prelimWrong < 0 || prelimWrong + prelimCorrect > 200) {
    throw new Error('Preliminary wrong answers must fit within 200 questions');
  }
  if (!Number.isFinite(viva) || viva < 0 || viva > BCS_STRUCTURE.vivaTotal) {
    throw new Error(`Viva marks must be 0–${BCS_STRUCTURE.vivaTotal}`);
  }
  let writtenTotal = 0;
  const subjectRows: BcsBreakdownRow[] = [];
  for (const subject of BCS_STRUCTURE.writtenSubjects) {
    const m = written[subject.key] ?? 0;
    if (!Number.isFinite(m) || m < 0 || m > subject.max) {
      throw new Error(`${subject.en} marks must be 0–${subject.max}`);
    }
    writtenTotal += m;
    subjectRows.push({
      key: subject.key,
      bn: subject.bn,
      en: subject.en,
      marks: round2(m),
      max: subject.max,
      pct: pct1(m, subject.max),
      lost: round2(subject.max - m),
    });
  }
  const prelimScore = round2(prelimCorrect - prelimWrong * BCS_STRUCTURE.negativePerWrong);
  const grandTotal = round2(prelimScore + writtenTotal + viva);
  return {
    prelimScore,
    prelimUnattempted: BCS_STRUCTURE.prelimTotal - prelimCorrect - prelimWrong,
    writtenTotal: round2(writtenTotal),
    viva,
    grandTotal,
    prelimPct: pct1(prelimScore, BCS_STRUCTURE.prelimTotal),
    writtenPct: pct1(writtenTotal, BCS_STRUCTURE.writtenTotal),
    vivaPct: pct1(viva, BCS_STRUCTURE.vivaTotal),
    overallPct: pct1(grandTotal, BCS_STRUCTURE.grandTotal),
    breakdown: [
      {
        key: 'prelim',
        bn: 'প্রিলিমিনারি',
        en: 'Preliminary',
        marks: prelimScore,
        max: BCS_STRUCTURE.prelimTotal,
        pct: pct1(prelimScore, BCS_STRUCTURE.prelimTotal),
        lost: round2(BCS_STRUCTURE.prelimTotal - prelimScore),
      },
      ...subjectRows,
      {
        key: 'viva',
        bn: 'ভাইভা',
        en: 'Viva',
        marks: round2(viva),
        max: BCS_STRUCTURE.vivaTotal,
        pct: pct1(viva, BCS_STRUCTURE.vivaTotal),
        lost: round2(BCS_STRUCTURE.vivaTotal - viva),
      },
    ],
  };
}
