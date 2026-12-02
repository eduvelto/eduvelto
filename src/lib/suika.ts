// Suika / Fruit Merge — design blueprint (first AI Mode thread,
// turn 8): Matter.js physics, glass jar, fruit drops from the top
// on tap; 11 stages cherry → watermelon; "Next Fruit" preview;
// Danger Line — a pile touching the red line for 3s = Game Over.
//
// This module is the pure logic: the 11 stages (radius, colour,
// emoji, score), merge rules, danger-line timing, best score and
// share text. The Matter.js engine lives in the page component
// (SuikaGamePage.tsx), loaded by dynamic import so the prerender
// never touches it.

import { toBnDigits } from './games';

export interface SuikaFruit {
  /** 0 = cherry … 10 = watermelon. */
  stage: number;
  nameEn: string;
  nameBn: string;
  emoji: string;
  /** Radius in jar pixels (jar is 360 wide). */
  radius: number;
  color: string;
}

/** The 11 merge stages, exactly as the blueprint lists them. */
export const SUIKA_FRUITS: readonly SuikaFruit[] = [
  { stage: 0, nameEn: 'Cherry', nameBn: 'চেরি', emoji: '🍒', radius: 14, color: '#ef4444' },
  { stage: 1, nameEn: 'Strawberry', nameBn: 'স্ট্রবেরি', emoji: '🍓', radius: 20, color: '#f472b6' },
  { stage: 2, nameEn: 'Grape', nameBn: 'আঙুর', emoji: '🍇', radius: 26, color: '#a855f7' },
  { stage: 3, nameEn: 'Orange', nameBn: 'কমলা', emoji: '🍊', radius: 32, color: '#f97316' },
  { stage: 4, nameEn: 'Apple', nameBn: 'আপেল', emoji: '🍎', radius: 38, color: '#dc2626' },
  { stage: 5, nameEn: 'Pear', nameBn: 'নাশপাতি', emoji: '🍐', radius: 45, color: '#a3e635' },
  { stage: 6, nameEn: 'Peach', nameBn: 'পীচ', emoji: '🍑', radius: 52, color: '#fda4af' },
  { stage: 7, nameEn: 'Pineapple', nameBn: 'আনারস', emoji: '🍍', radius: 60, color: '#facc15' },
  { stage: 8, nameEn: 'Melon', nameBn: 'খরমুজ', emoji: '🍈', radius: 68, color: '#86efac' },
  { stage: 9, nameEn: 'Pumpkin', nameBn: 'কুমড়া', emoji: '🎃', radius: 78, color: '#ea580c' },
  { stage: 10, nameEn: 'Watermelon', nameBn: 'তরমুজ', emoji: '🍉', radius: 88, color: '#22c55e' },
];

/** Jar width in canvas pixels (the canvas is 360 × 560). */
export const SUIKA_JAR_WIDTH = 360;
export const SUIKA_JAR_HEIGHT = 560;
/** The red Danger Line sits this far below the top of the jar. */
export const SUIKA_DANGER_Y = 110;
/** A fruit held continuously above the line this long ends the game. */
export const SUIKA_DANGER_SECONDS = 3;
/** ms between drops (a dropped fruit must settle a little first). */
export const SUIKA_DROP_COOLDOWN_MS = 600;
/** Dropped fruits are drawn from these stages only (classic Suika). */
export const SUIKA_DROP_STAGES = [0, 1, 2, 3, 4] as const;

/**
 * Merge score for creating a fruit of `stage`: triangular numbers —
 * cherry 1, strawberry 3, grape 6, orange 10, apple 15, pear 21,
 * peach 28, pineapple 36, melon 45, pumpkin 55, watermelon 66.
 */
export function suikaMergeScore(stage: number): number {
  return ((stage + 1) * (stage + 2)) / 2;
}

/**
 * Two touching fruits merge when they are the same stage and not
 * already watermelons. Returns the new stage, or null.
 */
export function suikaMergeResult(a: number, b: number): number | null {
  if (a !== b) return null;
  if (a >= SUIKA_FRUITS.length - 1) return null;
  return a + 1;
}

/** Pick the next droppable fruit stage (0–4), uniformly at random. */
export function suikaNextDrop(rng: () => number = Math.random): number {
  return SUIKA_DROP_STAGES[Math.floor(rng() * SUIKA_DROP_STAGES.length)];
}

/**
 * Danger-line check: given the map of body-id → the timestamp (ms)
 * the body FIRST went above the line (or null when it is below),
 * and now, return true when any body has been above the line
 * continuously for SUIKA_DANGER_SECONDS. Bodies that fall back
 * below the line reset (their entry is deleted by the caller).
 */
export function suikaDangerExpired(aboveSince: ReadonlyMap<unknown, number>, nowMs: number): boolean {
  for (const since of aboveSince.values()) {
    if (nowMs - since >= SUIKA_DANGER_SECONDS * 1000) return true;
  }
  return false;
}

export const SUIKA_BEST_KEY = 'eduvelto_suika_best';

export function loadSuikaBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(SUIKA_BEST_KEY);
    const v = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveSuikaBest(score: number): void {
  try {
    if (typeof window === 'undefined') return;
    const best = loadSuikaBest();
    if (score > best) window.localStorage.setItem(SUIKA_BEST_KEY, String(score));
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — there is no player data to rank against, and
 * the page labels it as Eduvelto's scale).
 */
export function suikaPercentile(score: number): number {
  if (score >= 400) return 99;
  if (score >= 200) return 95;
  if (score >= 100) return 90;
  if (score >= 50) return 80;
  if (score >= 25) return 70;
  if (score >= 10) return 60;
  return 50;
}

export function suikaShareText(score: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `🍉 Eduvelto সুইকা — আমার স্কোর ${toBnDigits(score)}!\nসেরা: ${toBnDigits(best)}\nতরমুজ বানাতে পারবেন? খেলুন: eduvelto.com/games/suika`;
  }
  return `🍉 Eduvelto Suika — I scored ${score}!\nBest: ${best}\nCan you make the watermelon? Play: eduvelto.com/games/suika`;
}
