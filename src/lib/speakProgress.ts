// Eduvelto Speak — gamification state (1 Dec 2026).
//
// XP, daily streak (+ freeze), gems and completed lessons, stored
// in the BROWSER's localStorage (key `eduvelto-speak-v1`) — the
// same guest-first pattern as the Smart Mistake Bank: zero
// Firestore reads, works with no backend at all. Signed-in
// learners ALSO get their lesson completion written to the
// `progress` collection via markLessonComplete (subject
// `english-course-speak`) so it shows on their Progress page —
// that write uses only the standard progress fields, so no rules
// change and no new collection are needed.
//
// Streak rule (same as the game apps): one completed activity
// (lesson / placement pass / review session) per calendar day
// keeps the streak. Same day again = no change. Next day = +1.
// One missed day with a freeze owned = freeze is spent, streak
// kept. Two or more missed days = streak restarts at 1 (a single
// freeze only covers one missed day).
//
// All date math is pure and unit-tested (injectable "today").
// Storage is injectable so the logic is unit-testable in node
// with no window.

import {
  SPEAK_GEMS_PERFECT_BONUS,
  SPEAK_GEMS_PER_LESSON,
  SPEAK_STREAK_FREEZE_COST,
  SPEAK_XP_PERFECT_BONUS,
  SPEAK_XP_PER_LESSON,
  SPEAK_XP_PER_REVIEW_CORRECT,
  SPEAK_XP_PLACEMENT_PASS,
} from './speakCourse';

/** localStorage key for the speak game state (v1). */
export const SPEAK_STATE_KEY = 'eduvelto-speak-v1';

export interface SpeakState {
  xp: number;
  gems: number;
  /** Current streak in days (0 = no streak yet). */
  streak: number;
  /** YYYY-MM-DD (local date) of the last day an activity was completed. */
  lastActiveDate: string;
  /** Streak freezes owned (each covers one missed day). */
  freezes: number;
  /** Completed lesson ids (e.g. 'greetings-1'). */
  completedLessons: string[];
  /** Whether the placement test was passed (Unit 1 complete). */
  placementPassed: boolean;
}

export const EMPTY_SPEAK_STATE: SpeakState = {
  xp: 0,
  gems: 0,
  streak: 0,
  lastActiveDate: '',
  freezes: 0,
  completedLessons: [],
  placementPassed: false,
};

export type SpeakStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): SpeakStorage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Local calendar date as YYYY-MM-DD. */
export function localDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Whole calendar days between two local dates (b - a). */
export function daysBetween(a: string, b: string): number | null {
  const da = parseDate(a);
  const db = parseDate(b);
  if (!da || !db) return null;
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

function isSpeakState(value: unknown): value is SpeakState {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.xp === 'number' &&
    typeof s.gems === 'number' &&
    typeof s.streak === 'number' &&
    typeof s.lastActiveDate === 'string' &&
    typeof s.freezes === 'number' &&
    Array.isArray(s.completedLessons) &&
    s.completedLessons.every((x) => typeof x === 'string') &&
    typeof s.placementPassed === 'boolean'
  );
}

export function loadSpeakState(storage: SpeakStorage | null = defaultStorage()): SpeakState {
  if (!storage) return { ...EMPTY_SPEAK_STATE, completedLessons: [] };
  try {
    const raw = storage.getItem(SPEAK_STATE_KEY);
    if (!raw) return { ...EMPTY_SPEAK_STATE, completedLessons: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!isSpeakState(parsed)) return { ...EMPTY_SPEAK_STATE, completedLessons: [] };
    return {
      xp: Math.max(0, Math.floor(parsed.xp)),
      gems: Math.max(0, Math.floor(parsed.gems)),
      streak: Math.max(0, Math.floor(parsed.streak)),
      lastActiveDate: parsed.lastActiveDate,
      freezes: Math.max(0, Math.floor(parsed.freezes)),
      completedLessons: [...parsed.completedLessons],
      placementPassed: parsed.placementPassed,
    };
  } catch {
    return { ...EMPTY_SPEAK_STATE, completedLessons: [] };
  }
}

export function saveSpeakState(state: SpeakState, storage: SpeakStorage | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(SPEAK_STATE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable — the game state is a bonus, never
    // allowed to break the lesson. Fail silent.
  }
}

/**
 * Apply one completed activity day to the streak. Pure — returns
 * the new streak / freezes / lastActiveDate without touching storage.
 */
export function applyActivityDay(
  state: Pick<SpeakState, 'streak' | 'lastActiveDate' | 'freezes'>,
  today: string,
): { streak: number; lastActiveDate: string; freezes: number; usedFreeze: boolean } {
  if (state.lastActiveDate === '') {
    return { streak: 1, lastActiveDate: today, freezes: state.freezes, usedFreeze: false };
  }
  const gap = daysBetween(state.lastActiveDate, today);
  if (gap === null || gap <= 0) {
    // Same day (or clock moved backwards): streak unchanged.
    return { streak: state.streak, lastActiveDate: state.lastActiveDate, freezes: state.freezes, usedFreeze: false };
  }
  if (gap === 1) {
    return { streak: state.streak + 1, lastActiveDate: today, freezes: state.freezes, usedFreeze: false };
  }
  if (gap === 2 && state.freezes > 0) {
    // One missed day, one freeze owned: freeze is spent, streak kept.
    return { streak: state.streak, lastActiveDate: today, freezes: state.freezes - 1, usedFreeze: true };
  }
  // Two or more missed days: streak restarts.
  return { streak: 1, lastActiveDate: today, freezes: state.freezes, usedFreeze: false };
}

export interface LessonReward {
  xp: number;
  gems: number;
  perfect: boolean;
}

export function lessonReward(mistakes: number): LessonReward {
  const perfect = mistakes === 0;
  return {
    xp: SPEAK_XP_PER_LESSON + (perfect ? SPEAK_XP_PERFECT_BONUS : 0),
    gems: SPEAK_GEMS_PER_LESSON + (perfect ? SPEAK_GEMS_PERFECT_BONUS : 0),
    perfect,
  };
}

/**
 * Record a completed lesson: XP + gems, streak day, lesson marked
 * complete. Returns the new state (also persisted when storage is
 * available). Completing an already-completed lesson again still
 * earns XP/gems and counts for the streak (replay is practice).
 */
export function completeLesson(
  state: SpeakState,
  lessonId: string,
  mistakes: number,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): { state: SpeakState; reward: LessonReward; usedFreeze: boolean } {
  const reward = lessonReward(mistakes);
  const applied = applyActivityDay(state, localDateString(today));
  const next: SpeakState = {
    ...state,
    xp: state.xp + reward.xp,
    gems: state.gems + reward.gems,
    streak: applied.streak,
    lastActiveDate: applied.lastActiveDate,
    freezes: applied.freezes,
    completedLessons: state.completedLessons.includes(lessonId)
      ? [...state.completedLessons]
      : [...state.completedLessons, lessonId],
  };
  saveSpeakState(next, storage);
  return { state: next, reward, usedFreeze: applied.usedFreeze };
}

/** Record a placement-test pass: unit complete + XP + streak day. */
export function passPlacement(
  state: SpeakState,
  lessonIds: string[],
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): { state: SpeakState; usedFreeze: boolean } {
  const applied = applyActivityDay(state, localDateString(today));
  const completed = [...state.completedLessons];
  for (const id of lessonIds) {
    if (!completed.includes(id)) completed.push(id);
  }
  const next: SpeakState = {
    ...state,
    xp: state.xp + SPEAK_XP_PLACEMENT_PASS,
    streak: applied.streak,
    lastActiveDate: applied.lastActiveDate,
    freezes: applied.freezes,
    completedLessons: completed,
    placementPassed: true,
  };
  saveSpeakState(next, storage);
  return { state: next, usedFreeze: applied.usedFreeze };
}

/** Record a finished review session: +2 XP per correct answer + streak day. */
export function completeReviewSession(
  state: SpeakState,
  correctCount: number,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState {
  const applied = applyActivityDay(state, localDateString(today));
  const next: SpeakState = {
    ...state,
    xp: state.xp + correctCount * SPEAK_XP_PER_REVIEW_CORRECT,
    streak: applied.streak,
    lastActiveDate: applied.lastActiveDate,
    freezes: applied.freezes,
  };
  saveSpeakState(next, storage);
  return next;
}

/** Buy one streak freeze for 50 gems. Returns null when gems are short. */
export function buyStreakFreeze(
  state: SpeakState,
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState | null {
  if (state.gems < SPEAK_STREAK_FREEZE_COST) return null;
  const next: SpeakState = { ...state, gems: state.gems - SPEAK_STREAK_FREEZE_COST, freezes: state.freezes + 1 };
  saveSpeakState(next, storage);
  return next;
}
