// Color Blind / Odd One Out — design blueprint (first AI Mode
// thread, turn 8): HSL lightness 50% vs 52% (a subtle difference),
// 60-second timer, grid grows 2×2 → 8×8 as you advance, wrong
// pick −3s.
//
// This file is the pure game logic (grid size, colours, odd-cell
// pick, timer penalty) so it can be unit-tested; the page owns
// the rendering and the countdown.

import { toBnDigits } from './games';

export const COLOR_BLIND_DURATION_SECONDS = 60;
export const COLOR_BLIND_WRONG_PENALTY_SECONDS = 3;

/**
 * Grid size for a round (1-based): 2×2 for rounds 1–2, then one
 * step bigger every two rounds, capped at 8×8 from round 13.
 */
export function colorBlindGridSize(round: number): number {
  return Math.min(8, Math.floor((round + 1) / 2) + 1);
}

/** A random cell index in a gridSize × gridSize grid. */
export function pickOddCell(gridSize: number, rng: () => number = Math.random): number {
  return Math.floor(rng() * gridSize * gridSize);
}

export interface ColorBlindColors {
  /** The colour every cell shares. */
  base: string;
  /** The one cell that is 2% lighter. */
  odd: string;
  hue: number;
}

/**
 * Base colour HSL(hue, 70%, 50%); the odd one out is HSL(hue, 70%,
 * 52%) — exactly the blueprint's subtle difference. The hue is
 * random each round so the player cannot memorise a colour.
 */
export function colorBlindColors(rng: () => number = Math.random): ColorBlindColors {
  const hue = Math.floor(rng() * 360);
  return {
    base: `hsl(${hue}, 70%, 50%)`,
    odd: `hsl(${hue}, 70%, 52%)`,
    hue,
  };
}

export const COLOR_BLIND_BEST_KEY = 'eduvelto_colorblind_best';

export function loadColorBlindBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(COLOR_BLIND_BEST_KEY);
    const v = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveColorBlindBest(correct: number): void {
  try {
    if (typeof window === 'undefined') return;
    if (correct > loadColorBlindBest()) {
      window.localStorage.setItem(COLOR_BLIND_BEST_KEY, String(correct));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — the page labels it as Eduvelto's scale).
 */
export function colorBlindPercentile(correct: number): number {
  if (correct >= 40) return 99;
  if (correct >= 30) return 95;
  if (correct >= 22) return 90;
  if (correct >= 15) return 80;
  if (correct >= 10) return 70;
  if (correct >= 6) return 60;
  return 50;
}

export function colorBlindShareText(correct: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `🎨 Eduvelto কালার ব্লাইন্ড — ৬০ সেকেন্ডে আমার সঠিক ${toBnDigits(correct)}টি!\nসেরা: ${toBnDigits(best)}\nআপনি কতদূর যেতে পারবেন? খেলুন: eduvelto.com/games/color-blind`;
  }
  return `🎨 Eduvelto Color Blind — I found ${correct} in 60 seconds!\nBest: ${best}\nHow far can you go? Play: eduvelto.com/games/color-blind`;
}
