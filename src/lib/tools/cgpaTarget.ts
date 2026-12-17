// Eduvelto — CGPA Target Planner logic (2 Dec 2026).
//
// Formula: needed GPA = (target CGPA × total credits
//                        − current CGPA × completed credits)
//                       ÷ remaining credits.
// CGPA scale is 0–4.00. If the needed GPA is above 4.00 the target is
// impossible — the result also reports the maximum reachable CGPA
// (as if every remaining credit were a 4.00). If the needed GPA is
// 0 or below the target is already secured.
// Pure logic: no React, no network, no storage.

/** Top of the CGPA scale. */
export const CGPA_MAX = 4;

/** Bottom of the CGPA scale. */
export const CGPA_MIN = 0;

export interface CgpaTargetInput {
  /** Current CGPA (0–4.00). */
  currentCgpa: number;
  /** Credits already completed. Must be > 0. */
  completedCredits: number;
  /** Target CGPA (0–4.00). */
  targetCgpa: number;
  /** Total credits for the whole degree. Must be > completed credits. */
  totalCredits: number;
}

export interface CgpaTargetResult {
  /** GPA needed in the remaining credits. */
  neededGpa: number;
  /** Credits still to take. */
  remainingCredits: number;
  /** 'possible' | 'impossible' | 'secured'. */
  status: 'possible' | 'impossible' | 'secured';
  /** Highest CGPA reachable if every remaining credit is a 4.00. */
  maxReachableCgpa: number;
  /** Points already earned: current CGPA × completed credits. */
  earnedPoints: number;
  /** Points the target needs in total: target CGPA × total credits. */
  targetPoints: number;
}

/** Round a GPA to two decimals (half away from zero via Math.round). */
export function roundGpa(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Work out the GPA needed in the remaining semesters to reach a target CGPA.
 *
 * Hand-check: current 3.20 over 60 credits, target 3.50 over 120 total:
 * needed = (3.50 × 120 − 3.20 × 60) ÷ 60 = (420 − 192) ÷ 60 = 228 ÷ 60 = 3.80.
 * Max reachable = (3.20 × 60 + 4.00 × 60) ÷ 120 = 432 ÷ 120 = 3.60
 * only when the target is impossible — here 3.80 ≤ 4.00, so it is possible.
 */
export function planCgpaTarget(input: CgpaTargetInput): CgpaTargetResult {
  if (!Number.isFinite(input.currentCgpa) || input.currentCgpa < CGPA_MIN || input.currentCgpa > CGPA_MAX) {
    throw new Error('currentCgpa must be a number from 0 to 4.00');
  }
  if (!Number.isFinite(input.targetCgpa) || input.targetCgpa < CGPA_MIN || input.targetCgpa > CGPA_MAX) {
    throw new Error('targetCgpa must be a number from 0 to 4.00');
  }
  if (!Number.isFinite(input.completedCredits) || input.completedCredits <= 0) {
    throw new Error('completedCredits must be a number greater than 0');
  }
  if (!Number.isFinite(input.totalCredits) || input.totalCredits <= input.completedCredits) {
    throw new Error('totalCredits must be a number greater than completedCredits');
  }
  const remainingCredits = input.totalCredits - input.completedCredits;
  const earnedPoints = input.currentCgpa * input.completedCredits;
  const targetPoints = input.targetCgpa * input.totalCredits;
  const neededRaw = (targetPoints - earnedPoints) / remainingCredits;
  const maxReachableCgpa = (earnedPoints + CGPA_MAX * remainingCredits) / input.totalCredits;
  const status: CgpaTargetResult['status'] =
    neededRaw > CGPA_MAX ? 'impossible' : neededRaw <= 0 ? 'secured' : 'possible';
  return {
    neededGpa: roundGpa(neededRaw),
    remainingCredits,
    status,
    maxReachableCgpa: roundGpa(maxReachableCgpa),
    earnedPoints: roundGpa(earnedPoints),
    targetPoints: roundGpa(targetPoints),
  };
}

export interface SemesterPlanRow {
  /** 1-based semester number within the remaining semesters. */
  semester: number;
  /** Credits in this semester (remaining credits split evenly). */
  credits: number;
  /** GPA to keep this semester (the needed average). */
  gpa: number;
  /** Points this semester must add: credits x gpa. */
  points: number;
}

/**
 * Split the remaining credits evenly over `semesters` semesters, each
 * needing the same average GPA. Hand-check: 60 remaining credits over
 * 4 semesters at needed GPA 3.80 -> 15 credits and 57.00 points each
 * (15 x 3.80), totalling 228 points = 3.80 x 60.
 */
export function planPerSemester(
  result: CgpaTargetResult,
  semesters: number,
): SemesterPlanRow[] {
  if (!Number.isInteger(semesters) || semesters < 1 || semesters > 20) {
    throw new Error('semesters must be a whole number from 1 to 20');
  }
  const creditsEach = result.remainingCredits / semesters;
  return Array.from({ length: semesters }, (_, i) => ({
    semester: i + 1,
    credits: roundGpa(creditsEach),
    gpa: result.neededGpa,
    points: roundGpa(creditsEach * result.neededGpa),
  }));
}
