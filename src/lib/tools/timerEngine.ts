/**
 * Shared timer engine — countdown / stopwatch helpers for
 * exam-countdown-timer, pomodoro-timer and quiz-stopwatch-timer.
 * Pure functions only: no network, no storage, no DOM.
 */

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Total remaining milliseconds (negative when the date has passed). */
  totalMs: number;
  past: boolean;
}

/**
 * Split the gap between now and a target ISO date/datetime into
 * days/hours/minutes/seconds. Hand-check: target 2026-12-01T00:00,
 * now 2026-11-27T00:00 -> 4 days, 0h 0m 0s.
 */
export function countdownParts(targetIso: string, now: Date = new Date()): CountdownParts {
  // A date-only target ("2026-12-18" from a date input) means local
  // midnight at the start of that day — new Date() would parse it as
  // UTC midnight, shifting the countdown by the timezone offset.
  // Impossible dates (2026-02-30) are rejected, not rolled over.
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(targetIso.trim());
  let target: Date;
  if (dateOnly) {
    const [y, m, d] = [Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3])];
    target = new Date(y, m - 1, d);
    if (target.getFullYear() !== y || target.getMonth() !== m - 1 || target.getDate() !== d) {
      throw new Error(`Invalid target date: ${targetIso}`);
    }
  } else {
    target = new Date(targetIso);
  }
  if (Number.isNaN(target.getTime())) throw new Error(`Invalid target date: ${targetIso}`);
  const totalMs = target.getTime() - now.getTime();
  const abs = Math.max(0, totalMs);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);
  return { days, hours, minutes, seconds, totalMs, past: totalMs <= 0 };
}

/** "04:23:11" from a seconds count (hours may exceed 24). */
export function formatHMS(totalSeconds: number): string {
  const s = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * Stopwatch display from milliseconds: "MM:SS.t" under an hour,
 * "H:MM:SS.t" from one hour (depth-7: 90 minutes used to read
 * "90:00.0"). Tenths only — the display ticks every 100 ms.
 */
export function formatStopwatch(ms: number): string {
  const total = Number.isFinite(ms) ? Math.max(0, Math.floor(ms)) : 0;
  const h = Math.floor(total / 3600000);
  const m = Math.floor((total % 3600000) / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const t = Math.floor((total % 1000) / 100);
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}.${t}` : `${mm}:${ss}.${t}`;
}

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroSettings {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  sessionsBeforeLong: number;
}

export const POMODORO_DEFAULTS: PomodoroSettings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  sessionsBeforeLong: 4,
};

/** Duration in seconds of a pomodoro phase. */
/** A phase length must be a whole 1–180 minutes (depth-5: 0, -5,
 *  NaN or 99999 minutes produced a negative/absurd countdown). */
export function validPomodoroMinutes(min: number): boolean {
  return Number.isInteger(min) && min >= 1 && min <= 180;
}

export function pomodoroPhaseSeconds(phase: PomodoroPhase, settings: PomodoroSettings = POMODORO_DEFAULTS): number {
  const mins = phase === 'focus' ? settings.focusMin : phase === 'shortBreak' ? settings.shortBreakMin : settings.longBreakMin;
  if (!validPomodoroMinutes(mins)) throw new Error('Phase minutes must be a whole number from 1 to 180');
  return mins * 60;
}

/**
 * Next phase after a focus session finishes: a long break after every
 * Nth focus session, otherwise a short break; after any break, focus.
 */
export function nextPomodoroPhase(phase: PomodoroPhase, completedFocus: number, settings: PomodoroSettings = POMODORO_DEFAULTS): PomodoroPhase {
  if (phase === 'focus') {
    // completedFocus 0 (skipping before finishing any session) hit
    // 0 % 4 === 0 and wrongly gave the long break (depth-5).
    const every = Number.isInteger(settings.sessionsBeforeLong) && settings.sessionsBeforeLong >= 1
      ? settings.sessionsBeforeLong : 4;
    return completedFocus > 0 && completedFocus % every === 0 ? 'longBreak' : 'shortBreak';
  }
  return 'focus';
}

/** Lap durations (ms) from cumulative stopwatch split times. */
export function lapDurations(splitsMs: number[]): number[] {
  const laps: number[] = [];
  let prev = 0;
  for (const split of splitsMs) {
    if (split < prev) throw new Error('Split times must not go backwards');
    laps.push(split - prev);
    prev = split;
  }
  return laps;
}
