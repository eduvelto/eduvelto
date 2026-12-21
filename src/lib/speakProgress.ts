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
  SPEAK_ACCESSORIES,
  SPEAK_GEMS_ADVENTURE_COMPLETE,
  SPEAK_GEMS_PERFECT_BONUS,
  SPEAK_GEMS_PER_LESSON,
  SPEAK_STREAK_FREEZE_COST,
  SPEAK_XP_ADVENTURE_COMPLETE,
  SPEAK_XP_DAILY_CHALLENGE,
  SPEAK_XP_FIRST_WIN,
  SPEAK_XP_GAME_COMPLETE,
  SPEAK_XP_PERFECT_BONUS,
  SPEAK_XP_PER_GAME_CORRECT,
  SPEAK_XP_PER_LESSON,
  SPEAK_XP_PER_REVIEW_CORRECT,
  SPEAK_XP_PLACEMENT_PASS,
  SPEAK_XP_ROLEPLAY,
} from './speakCourse';
import { newlyUnlockedAchievements } from './speakAchievements';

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
  /** YYYY-MM-DD of the day today's XP was earned (daily-goal ring). */
  todayDate: string;
  /** XP earned on todayDate (resets when the date changes). */
  todayXp: number;
  /** Whether the first-win micro-challenge was completed. */
  firstWinDone: boolean;
  /** Unlocked Mithu accessory ids. */
  accessories: string[];
  /** Equipped Mithu accessory id (null = none). */
  activeAccessory: string | null;
  /** Unlocked achievement ids. */
  achievements: string[];
  /** Mistakes fixed in review sessions (total). */
  reviewFixed: number;
  /** Daily Challenges completed (total). */
  dailyDone: number;
  /** Games completed (total). */
  gamesCompleted: number;
  /** Roleplays completed (total). */
  roleplaysCompleted: number;
  /** Lessons finished with zero mistakes (total). */
  perfectLessons: number;
  /** YYYY-MM-DD of the last completed Daily Challenge. */
  lastDailyDate: string;
  /** Learner-chosen daily XP goal (10/20/30; default 20). */
  dailyGoalXp: number;
  /** Opt-in daily practice reminder (on-device; see speakReminder.ts). */
  reminderEnabled: boolean;
  /** Reminder time "HH:MM" local (default 19:00). */
  reminderTime: string;
  /** YYYY-MM-DD the reminder last fired ('' = never). */
  lastRemindedDate: string;
}

export const SPEAK_DAILY_GOAL_CHOICES = [10, 20, 30] as const;

export const EMPTY_SPEAK_STATE: SpeakState = {
  xp: 0,
  gems: 0,
  streak: 0,
  lastActiveDate: '',
  freezes: 0,
  completedLessons: [],
  placementPassed: false,
  todayDate: '',
  todayXp: 0,
  firstWinDone: false,
  accessories: [],
  activeAccessory: null,
  achievements: [],
  reviewFixed: 0,
  dailyDone: 0,
  gamesCompleted: 0,
  roleplaysCompleted: 0,
  perfectLessons: 0,
  lastDailyDate: '',
  dailyGoalXp: 20,
  reminderEnabled: false,
  reminderTime: '19:00',
  lastRemindedDate: '',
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
  // Reject overflow dates (2026-02-31 rolls into March) so corrupt
  // storage can never produce a wrong streak gap.
  if (Number.isNaN(d.getTime()) || localDateString(d) !== s) return null;
  return d;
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
  // Only the pilot fields are required — Phase B fields are optional
  // so states stored by the pilot still load (they fill with defaults).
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

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
}

function strArr(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

export function loadSpeakState(storage: SpeakStorage | null = defaultStorage()): SpeakState {
  if (!storage) return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [] };
  try {
    const raw = storage.getItem(SPEAK_STATE_KEY);
    if (!raw) return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!isSpeakState(parsed)) return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [] };
    const p = parsed as unknown as Record<string, unknown>;
    return {
      xp: num(p.xp),
      gems: num(p.gems),
      streak: num(p.streak),
      lastActiveDate: typeof p.lastActiveDate === 'string' && parseDate(p.lastActiveDate) ? p.lastActiveDate : '',
      freezes: num(p.freezes),
      completedLessons: strArr(p.completedLessons),
      placementPassed: p.placementPassed === true,
      todayDate: typeof p.todayDate === 'string' && parseDate(p.todayDate) ? p.todayDate : '',
      todayXp: num(p.todayXp),
      firstWinDone: p.firstWinDone === true,
      accessories: strArr(p.accessories),
      activeAccessory: typeof p.activeAccessory === 'string' ? p.activeAccessory : null,
      achievements: strArr(p.achievements),
      reviewFixed: num(p.reviewFixed),
      dailyDone: num(p.dailyDone),
      gamesCompleted: num(p.gamesCompleted),
      roleplaysCompleted: num(p.roleplaysCompleted),
      perfectLessons: num(p.perfectLessons),
      lastDailyDate: typeof p.lastDailyDate === 'string' && parseDate(p.lastDailyDate) ? p.lastDailyDate : '',
      dailyGoalXp: (SPEAK_DAILY_GOAL_CHOICES as readonly number[]).includes(p.dailyGoalXp as number)
        ? (p.dailyGoalXp as number)
        : 20,
      reminderEnabled: p.reminderEnabled === true,
      reminderTime:
        typeof p.reminderTime === 'string' && /^([01]?\d|2[0-3]):[0-5]\d$/.test(p.reminderTime)
          ? p.reminderTime
          : '19:00',
      lastRemindedDate: typeof p.lastRemindedDate === 'string' ? p.lastRemindedDate : '',
    };
  } catch {
    return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [] };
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
  if (gap === null) {
    // Corrupt stored date: restart today rather than freezing the
    // streak forever (the old code kept the bad date for good).
    return { streak: 1, lastActiveDate: today, freezes: state.freezes, usedFreeze: false };
  }
  if (gap <= 0) {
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
  const perfect = Math.max(0, Math.floor(mistakes) || 0) === 0;
  return {
    xp: SPEAK_XP_PER_LESSON + (perfect ? SPEAK_XP_PERFECT_BONUS : 0),
    gems: SPEAK_GEMS_PER_LESSON + (perfect ? SPEAK_GEMS_PERFECT_BONUS : 0),
    perfect,
  };
}

export interface AwardResult {
  state: SpeakState;
  usedFreeze: boolean;
  /** True when the streak just reached a multiple of 7 (freeze earned). */
  earnedFreeze: boolean;
  /** Achievement ids unlocked by this award. */
  newAchievements: string[];
}

/**
 * The one place XP is awarded. Updates XP + today's XP (daily-goal
 * ring, resets when the date changes) + streak (only when streakDay)
 * + the 7-day freeze award (streak reaching 7 / 14 / 21 … earns one
 * freeze) + achievements. `patch` is merged first so counters the
 * caller updates (e.g. perfectLessons) count toward achievements.
 */
export function awardXp(
  state: SpeakState,
  amount: number,
  opts: {
    streakDay?: boolean;
    today?: Date;
    storage?: SpeakStorage | null;
    patch?: Partial<SpeakState>;
  } = {},
): AwardResult {
  const { streakDay = false, today = new Date(), storage = defaultStorage(), patch = {} } = opts;
  amount = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  const todayStr = localDateString(today);
  const applied = streakDay
    ? applyActivityDay(state, todayStr)
    : { streak: state.streak, lastActiveDate: state.lastActiveDate, freezes: state.freezes, usedFreeze: false };
  let freezes = applied.freezes;
  let earnedFreeze = false;
  if (streakDay && applied.streak > state.streak && applied.streak % 7 === 0) {
    freezes += 1;
    earnedFreeze = true;
  }
  const dayXp = state.todayDate === todayStr ? state.todayXp : 0;
  const next: SpeakState = {
    ...state,
    ...patch,
    xp: state.xp + amount,
    todayDate: todayStr,
    todayXp: dayXp + amount,
    streak: applied.streak,
    lastActiveDate: applied.lastActiveDate,
    freezes,
  };
  const newAchievements = newlyUnlockedAchievements(state.achievements, next);
  const final: SpeakState =
    newAchievements.length > 0 ? { ...next, achievements: [...next.achievements, ...newAchievements] } : next;
  saveSpeakState(final, storage);
  return { state: final, usedFreeze: applied.usedFreeze, earnedFreeze, newAchievements };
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
): { state: SpeakState; reward: LessonReward; usedFreeze: boolean; earnedFreeze: boolean; newAchievements: string[] } {
  const reward = lessonReward(mistakes);
  const completed = state.completedLessons.includes(lessonId)
    ? [...state.completedLessons]
    : [...state.completedLessons, lessonId];
  const awarded = awardXp(state, reward.xp, {
    streakDay: true,
    today,
    storage,
    patch: {
      gems: state.gems + reward.gems,
      completedLessons: completed,
      perfectLessons: state.perfectLessons + (reward.perfect ? 1 : 0),
    },
  });
  return { state: awarded.state, reward, usedFreeze: awarded.usedFreeze, earnedFreeze: awarded.earnedFreeze, newAchievements: awarded.newAchievements };
}

/** Record a placement-test pass: unit complete + XP + streak day. */
export function passPlacement(
  state: SpeakState,
  lessonIds: string[],
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): { state: SpeakState; usedFreeze: boolean; earnedFreeze: boolean; newAchievements: string[] } {
  const completed = [...state.completedLessons];
  for (const id of lessonIds) {
    if (!completed.includes(id)) completed.push(id);
  }
  const awarded = awardXp(state, SPEAK_XP_PLACEMENT_PASS, {
    streakDay: true,
    today,
    storage,
    patch: { completedLessons: completed, placementPassed: true },
  });
  return { state: awarded.state, usedFreeze: awarded.usedFreeze, earnedFreeze: awarded.earnedFreeze, newAchievements: awarded.newAchievements };
}

/** Record a finished review session: +2 XP per correct answer + streak day. */
export function completeReviewSession(
  state: SpeakState,
  correctCount: number,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): AwardResult {
  correctCount = Math.max(0, Math.floor(correctCount) || 0);
  return awardXp(state, correctCount * SPEAK_XP_PER_REVIEW_CORRECT, {
    streakDay: true,
    today,
    storage,
    patch: { reviewFixed: state.reviewFixed + correctCount },
  });
}

/** First-win micro-challenge: +5 XP, no streak day (it is the hook, not the day). */
export function completeFirstWin(
  state: SpeakState,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): AwardResult {
  if (state.firstWinDone) return { state, usedFreeze: false, earnedFreeze: false, newAchievements: [] };
  return awardXp(state, SPEAK_XP_FIRST_WIN, { today, storage, patch: { firstWinDone: true } });
}

/** Daily Challenge: +10 XP + streak day, once per calendar day
    (enforced here, so a remount/replay can never double-award). */
export function completeDailyChallenge(
  state: SpeakState,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): AwardResult {
  if (state.lastDailyDate === localDateString(today)) {
    return { state, usedFreeze: false, earnedFreeze: false, newAchievements: [] };
  }
  return awardXp(state, SPEAK_XP_DAILY_CHALLENGE, {
    streakDay: true,
    today,
    storage,
    patch: { dailyDone: state.dailyDone + 1, lastDailyDate: localDateString(today) },
  });
}

/** Speaking roleplay: +10 XP + streak day. */
export function completeRoleplay(
  state: SpeakState,
  today: Date = new Date(),
  storage: SpeakStorage | null = defaultStorage(),
): AwardResult {
  return awardXp(state, SPEAK_XP_ROLEPLAY, {
    streakDay: true,
    today,
    storage,
    patch: { roleplaysCompleted: state.roleplaysCompleted + 1 },
  });
}

export interface GameReward {
  xp: number;
  gems: number;
}

/**
 * A finished game: +2 XP per correct answer, +5 completion bonus
 * (adventure path: +15 XP + 5 gems treasure instead). Counts toward
 * the gamer badge. Games do NOT advance the streak (lessons,
 * challenges and roleplay do — games are bonus practice).
 */
export function completeGame(
  state: SpeakState,
  correctCount: number,
  opts: { adventure?: boolean; today?: Date; storage?: SpeakStorage | null } = {},
): { state: SpeakState; reward: GameReward; newAchievements: string[] } {
  const { adventure = false, today = new Date(), storage = defaultStorage() } = opts;
  correctCount = Math.max(0, Math.floor(correctCount) || 0);
  const reward: GameReward = adventure
    ? { xp: SPEAK_XP_ADVENTURE_COMPLETE, gems: SPEAK_GEMS_ADVENTURE_COMPLETE }
    : { xp: correctCount * SPEAK_XP_PER_GAME_CORRECT + SPEAK_XP_GAME_COMPLETE, gems: 0 };
  const awarded = awardXp(state, reward.xp, {
    today,
    storage,
    patch: {
      gems: state.gems + reward.gems,
      gamesCompleted: state.gamesCompleted + 1,
    },
  });
  return { state: awarded.state, reward, newAchievements: awarded.newAchievements };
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

/** Buy a Mithu accessory with earned gems. Returns null when unknown or gems are short. */
export function buyAccessory(
  state: SpeakState,
  accessoryId: string,
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState | null {
  const item = SPEAK_ACCESSORIES.find((a) => a.id === accessoryId);
  if (!item) return null;
  if (state.accessories.includes(accessoryId)) return state;
  if (state.gems < item.cost) return null;
  const next: SpeakState = {
    ...state,
    gems: state.gems - item.cost,
    accessories: [...state.accessories, accessoryId],
    activeAccessory: accessoryId,
  };
  saveSpeakState(next, storage);
  return next;
}

/** Equip an owned Mithu accessory (null = take it off). Returns null when not owned. */
export function equipAccessory(
  state: SpeakState,
  accessoryId: string | null,
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState | null {
  if (accessoryId !== null && !state.accessories.includes(accessoryId)) return null;
  const next: SpeakState = { ...state, activeAccessory: accessoryId };
  saveSpeakState(next, storage);
  return next;
}

/** Set the learner's daily XP goal (only 10/20/30 are accepted). */
export function setDailyGoal(
  state: SpeakState,
  goalXp: number,
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState {
  if (!(SPEAK_DAILY_GOAL_CHOICES as readonly number[]).includes(goalXp)) return state;
  const next = { ...state, dailyGoalXp: goalXp };
  saveSpeakState(next, storage);
  return next;
}

/** Save reminder preference (invalid time keeps the previous one). */
export function setReminder(
  state: SpeakState,
  patch: { enabled?: boolean; time?: string; lastRemindedDate?: string },
  storage: SpeakStorage | null = defaultStorage(),
): SpeakState {
  const next: SpeakState = {
    ...state,
    reminderEnabled: patch.enabled ?? state.reminderEnabled,
    reminderTime:
      patch.time !== undefined && /^([01]?\d|2[0-3]):[0-5]\d$/.test(patch.time)
        ? patch.time
        : state.reminderTime,
    lastRemindedDate: patch.lastRemindedDate ?? state.lastRemindedDate,
  };
  saveSpeakState(next, storage);
  return next;
}
