/**
 * Merit Rank & Result Sheet — pure logic (wraps the shared grade
 * engine's parser + ranking). Pure functions only.
 */
import { parseStudentRows, passFailSummary, rankStudents, type RankedStudent, type StudentRow } from './gradeEngine';

export { parseStudentRows, passFailSummary, rankStudents };
export type { RankedStudent, StudentRow };

export interface MeritSheet {
  ranked: RankedStudent[];
  summary: { total: number; passed: number; failed: number; passRate: number };
  /** Highest-ranked student who passed, or null when nobody passed. */
  topper: RankedStudent | null;
  /** True when students have different subject counts, so totals are not like-for-like. */
  subjectCountsDiffer: boolean;
}

export function buildMeritSheet(text: string, passMark: number = 33): MeritSheet {
  const rows = parseStudentRows(text);
  const ranked = rankStudents(rows, passMark);
  return {
    ranked,
    summary: passFailSummary(ranked),
    topper: ranked.find((s) => s.passed) ?? null,
    subjectCountsDiffer: new Set(rows.map((r) => r.marks.length)).size > 1,
  };
}
