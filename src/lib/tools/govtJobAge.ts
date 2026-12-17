/**
 * Govt Job Age Calculator — pure logic (wraps the shared age engine).
 *
 * The age limit is USER-ENTERED. The standard limit below is editable
 * data with a source + date, never hard-coded as fact.
 *
 * The general limit for direct recruitment to Bangladesh government
 * jobs is 32 years for ALL candidates — raised from 30 to 32 by the
 * interim government's ordinance of 18 Nov 2024 (Ordinance No. 11 of
 * 2024) and made permanent by Act No. 2 of 2026 (10 Apr 2026). There
 * is NO separate higher limit for the freedom-fighter quota anymore:
 * the same 32 applies to every candidate (some posts keep their own
 * rules — defence / law-enforcement posts, and posts whose rules
 * already allowed more than 32 — so always verify against the
 * circular for the post you apply to).
 *
 * Age counts in COMPLETED years: a person is eligible through the day
 * before their (limit + 1)th birthday — e.g. with a 32-year limit,
 * through the day before their 33rd birthday. BCS: 21–32 years.
 * Pure functions only.
 */
import { calculateAge, type AgeResult } from './ageEngine';

export { calculateAge };
export type { AgeResult };

export const GOVT_JOB_AGE_REFERENCE = {
  general: 32,
  sourceBn: 'সরকারি চাকরিতে সরাসরি নিয়োগে সর্বোচ্চ বয়সসীমা এখন ৩২ বছর — সবার জন্য একই (১৮ নভেম্বর ২০২৪-এর অধ্যাদেশ নং ১১; ১০ এপ্রিল ২০২৬-এর আইন নং ২-এ স্থায়ী)। মুক্তিযোদ্ধা কোটার জন্য আলাদা বেশি সীমা এখন আর নেই। ৩০ নভেম্বর ২০২৬ তারিখে যাচাই; আবেদনের বিজ্ঞপ্তি দেখে যাচাই করুন।',
  sourceEn: 'Maximum age limit for direct recruitment to Bangladesh government jobs is now 32 years — the same for all candidates (Ordinance No. 11 of 2024, 18 Nov 2024; made permanent by Act No. 2 of 2026, 10 Apr 2026). There is no separate higher limit for the freedom-fighter quota anymore. Verified 30 Nov 2026; verify against the circular for the post you apply to.',
  notedDate: '2026-11-30',
} as const;

/** BCS age window: 21 to 32 years (completed years). */
export const GOVT_JOB_BCS_MIN_AGE = 21;
export const GOVT_JOB_BCS_MAX_AGE = 32;

export interface GovtJobAgeResult {
  age: AgeResult;
  limit: number;
  eligible: boolean;
  /** Whole years of eligibility left (0 when over the limit). */
  yearsLeft: number;
  /**
   * Last date (YYYY-MM-DD, local) on which the person is still
   * eligible: the day before the (limit + 1)th birthday. Age counts
   * in completed years, so eligibility runs through that day.
   */
  lastEligibleDate: string;
  /**
   * Whole days from the cut-off (asOf) date to the last eligible
   * date — 0 on the last eligible day itself, 0 when already over.
   */
  daysRemaining: number;
  /**
   * Whole days the cut-off date is past the last eligible date —
   * 1 on the (limit + 1)th birthday, 0 while still eligible.
   */
  daysOver: number;
}

function isoLocal(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * Hand-check: DOB 2000-01-15, asOf 2026-11-27, limit 32 -> age
 * 26y 10m 12d, eligible, 6 full years left (32 - 26 = 6); eligible
 * until 14 Jan 2033, the day before the 33rd birthday.
 */
export function checkGovtJobAge(dobIso: string, limit: number, asOf: Date = new Date()): GovtJobAgeResult {
  if (!Number.isFinite(limit) || limit <= 0 || limit > 65) {
    throw new Error(`Age limit must be between 1 and 65, got ${limit}`);
  }
  const age = calculateAge(dobIso, asOf);
  // Completed years: age.years is the number of whole years lived, so a
  // person whose completed age equals the limit is still eligible — and
  // stays eligible until the day their completed age becomes limit + 1.
  const eligible = age.years <= limit;
  // Last eligible day = day before the (limit + 1)th birthday. The
  // Date constructor rolls a 29-Feb birthday to 1 Mar in non-leap
  // years, which matches the age engine (completed age increments on
  // 1 Mar), so last eligible is 28 Feb in that case.
  const [by, bm, bd] = dobIso.split('-').map(Number);
  const last = new Date(by + limit + 1, bm - 1, bd);
  last.setDate(last.getDate() - 1);
  const ref = new Date(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());
  const diffDays = Math.round((last.getTime() - ref.getTime()) / 86400000);
  return {
    age,
    limit,
    eligible,
    yearsLeft: eligible ? Math.max(0, limit - age.years) : 0,
    lastEligibleDate: isoLocal(last),
    daysRemaining: Math.max(0, diffDays),
    daysOver: Math.max(0, -diffDays),
  };
}
