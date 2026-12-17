/**
 * Exam Countdown Timer — pure logic (wraps the shared timer engine).
 * Pure functions only: no network, no storage, no DOM.
 */
import { countdownParts, type CountdownParts } from './timerEngine';

export interface ExamCountdownResult extends CountdownParts {
  /** Whole hours remaining in total (days × 24 + hours); 0 when past. */
  totalHours: number;
  /** Whole days since the exam moment; 0 while still upcoming. */
  daysAgo: number;
}

/**
 * Combine an exam date (YYYY-MM-DD) with an optional start time
 * (HH:MM, 24-hour, local). No time means local midnight at the start
 * of the exam day. Throws on a malformed or out-of-range time.
 */
export function examTargetIso(dateIso: string, timeHHMM = ''): string {
  const time = timeHHMM.trim();
  if (time === '') return dateIso;
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) {
    throw new Error(`Invalid exam time: ${timeHHMM}`);
  }
  return `${dateIso}T${time}:00`;
}

/**
 * Countdown to an exam date, optionally at a start time (HH:MM).
 * Hand-check: exam 2026-12-01 at 10:00, now 2026-11-27T00:00 ->
 * 4 days 10 hours, totalHours 106. Exam 2026-11-20, now
 * 2026-11-27T12:00 -> past, daysAgo 7.
 */
export function examCountdown(
  targetIso: string,
  now: Date = new Date(),
  timeHHMM = '',
): ExamCountdownResult {
  const parts = countdownParts(examTargetIso(targetIso, timeHHMM), now);
  return {
    ...parts,
    totalHours: parts.past ? 0 : Math.floor(parts.totalMs / 3600000),
    daysAgo: parts.past ? Math.floor(-parts.totalMs / 86400000) : 0,
  };
}

/** ISO date N days from `now` (local) — used by the preset buttons. */
export function isoDateDaysFromNow(days: number, now: Date = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Whole weeks + leftover days, for the supporting tiles. */
export function weeksAndDays(totalDays: number): { weeks: number; days: number } {
  const d = Math.max(0, totalDays);
  return { weeks: Math.floor(d / 7), days: d % 7 };
}

export interface StudyPlan {
  /**
   * Study days left: remaining time in days, a part-day counting as
   * a full study day (today still counts). 0 once the exam is past.
   */
  studyDays: number;
  /** studyDays × the user's own study hours per day. */
  totalStudyHours: number;
}

/**
 * Total study hours left at the USER's own pace — the hours-per-day
 * rate is entered by the user, never assumed here. Hand-check:
 * 10 days 4 hours left (totalMs = 10.17 days) at 4 h/day ->
 * 11 study days × 4 = 44 hours.
 */
export function studyPlan(totalMs: number, hoursPerDay: number): StudyPlan {
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) {
    throw new Error(`Study hours per day must be between 0 and 24, got ${hoursPerDay}`);
  }
  if (totalMs <= 0) return { studyDays: 0, totalStudyHours: 0 };
  const studyDays = Math.ceil(totalMs / 86400000);
  return {
    studyDays,
    totalStudyHours: Math.round(studyDays * hoursPerDay * 100) / 100,
  };
}
