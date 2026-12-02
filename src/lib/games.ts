// Eduvelto Games — Brain Games hub (2 Dec 2026, owner order).
//
// Wordle + Draw a Perfect Circle + "আমার জীবন" life simulator
// (levels 1–20 prototype). No login to play; streaks and best
// scores live in localStorage; shareable result cards via the Web
// Share API with a clipboard fallback. No Firestore, no paid API,
// no rules change.
//
// This module is pure logic + the tiny game registry. It does NOT
// import the dictionary: the Wordle word lists live in
// ./wordleWords.ts (derived from the 6,795 dictionary entries),
// so the homepage highlight can import this registry without
// pulling the whole dictionary into the homepage bundle.

export type GameId = 'wordle' | 'circle' | 'life';

export interface GameInfo {
  id: GameId;
  /** URL slug under /games. */
  slug: string;
  /** Full path (no language prefix — callers add it with langUrl). */
  path: string;
  icon: string;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
}

export const GAMES: readonly GameInfo[] = [
  {
    id: 'wordle',
    slug: 'wordle',
    path: '/games/wordle',
    icon: '🔤',
    nameBn: 'ওয়ার্ডল',
    nameEn: 'Wordle',
    descBn: '৫ অক্ষরের শব্দটি ৬ চেষ্টায় ধরুন — Eduvelto অভিধানের শব্দে।',
    descEn: 'Guess the 5-letter word in 6 tries — from the Eduvelto dictionary.',
  },
  {
    id: 'circle',
    slug: 'circle',
    path: '/games/circle',
    icon: '⭕',
    nameBn: 'নিখুঁত বৃত্ত আঁকুন',
    nameEn: 'Draw a Perfect Circle',
    descBn: 'মাউস বা আঙুলে বৃত্ত আঁকুন — কতটা নিখুঁত হলো, স্কোর দেখুন।',
    descEn: 'Draw a circle with mouse or finger — see how perfect it is.',
  },
  {
    id: 'life',
    slug: 'life',
    path: '/games/life',
    icon: '🌱',
    nameBn: 'আমার জীবন',
    nameEn: 'My Life',
    descBn: 'শূন্য থেকে শিখরে — জন্ম থেকে প্রথম চাকরি পর্যন্ত আপনার জীবনের গল্প।',
    descEn: 'From zero to the top — your life story, from birth to your first job.',
  },
];

export function gameBySlug(slug: string): GameInfo | undefined {
  return GAMES.find((g) => g.slug === slug);
}

// ---------------------------------------------------------------------------
// Shared localStorage helpers (guarded — pages prerender server-side,
// where `window` does not exist; every call site must also only call
// these from effects / event handlers).
// ---------------------------------------------------------------------------

function loadJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full / private mode — the game still works, the
    // streak just is not kept. Never crash the game over storage.
  }
}

// ---------------------------------------------------------------------------
// Wordle
// ---------------------------------------------------------------------------

export type TileState = 'correct' | 'present' | 'absent';

export const WORDLE_LENGTH = 5;
export const WORDLE_MAX_GUESSES = 6;

/**
 * Score one guess against the answer (classic two-pass Wordle
 * scoring, so duplicate letters are handled honestly: greens
 * first, then yellows only up to the answer's remaining count).
 */
export function evaluateGuess(guess: string, answer: string): TileState[] {
  const g = guess.toLowerCase().split('');
  const a = answer.toLowerCase().split('');
  const out: TileState[] = Array(g.length).fill('absent');
  const remaining: Record<string, number> = {};
  for (let i = 0; i < a.length; i++) {
    if (g[i] === a[i]) {
      out[i] = 'correct';
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < g.length; i++) {
    if (out[i] === 'correct') continue;
    if ((remaining[g[i]] ?? 0) > 0) {
      out[i] = 'present';
      remaining[g[i]] -= 1;
    }
  }
  return out;
}

/** Merge key states across guesses: correct beats present beats absent. */
export function mergeKeyStates(
  guesses: readonly string[],
  answer: string,
): Record<string, TileState> {
  const rank: Record<TileState, number> = { absent: 0, present: 1, correct: 2 };
  const keys: Record<string, TileState> = {};
  for (const guess of guesses) {
    const states = evaluateGuess(guess, answer);
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i].toLowerCase();
      if (!keys[letter] || rank[states[i]] > rank[keys[letter]]) {
        keys[letter] = states[i];
      }
    }
  }
  return keys;
}

export interface WordleStats {
  played: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  /** distribution[i] = wins in (i+1) guesses. */
  distribution: number[];
}

export const WORDLE_STATS_KEY = 'eduvelto-games-wordle-v1';

export function emptyWordleStats(): WordleStats {
  return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0, distribution: [0, 0, 0, 0, 0, 0] };
}

export function loadWordleStats(): WordleStats {
  return loadJson<WordleStats>(WORDLE_STATS_KEY, emptyWordleStats());
}

export function recordWordleResult(
  stats: WordleStats,
  won: boolean,
  guessCount: number,
): WordleStats {
  const next: WordleStats = {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    currentStreak: won ? stats.currentStreak + 1 : 0,
    maxStreak: stats.maxStreak,
    distribution: [...stats.distribution],
  };
  if (won && guessCount >= 1 && guessCount <= WORDLE_MAX_GUESSES) {
    next.distribution[guessCount - 1] += 1;
  }
  if (next.currentStreak > next.maxStreak) next.maxStreak = next.currentStreak;
  saveJson(WORDLE_STATS_KEY, next);
  return next;
}

/** Bangla digits for Bangla UI strings (scores, counts). */
export function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** Emoji-grid share card — no spoiler (the word itself is never in it). */
export function wordleShareText(opts: {
  guesses: readonly string[];
  answer: string;
  dateLabel: string;
  won: boolean;
  streak: number;
  lang: 'bn' | 'en';
}): string {
  const { guesses, answer, dateLabel, won, streak, lang } = opts;
  const tile: Record<TileState, string> = { correct: '🟩', present: '🟨', absent: '⬜' };
  const grid = guesses.map((g) => evaluateGuess(g, answer).map((s) => tile[s]).join('')).join('\n');
  const head =
    lang === 'bn'
      ? `Eduvelto Wordle — ${dateLabel}\n${won ? `${toBnDigits(guesses.length)}/৬` : 'X/৬'}`
      : `Eduvelto Wordle — ${dateLabel}\n${won ? `${guesses.length}/6` : 'X/6'}`;
  const streakLine =
    lang === 'bn' ? `🔥 ধারাবাহিক: ${toBnDigits(streak)}` : `🔥 Streak: ${streak}`;
  return `${head}\n\n${grid}\n\n${streakLine}\neduvelto.com/games/wordle`;
}

// ---------------------------------------------------------------------------
// Draw a Perfect Circle
// ---------------------------------------------------------------------------

export interface CirclePoint {
  x: number;
  y: number;
}

export interface FittedCircle {
  cx: number;
  cy: number;
  r: number;
}

export interface CircleScore {
  /** 0–100. */
  score: number;
  circle: FittedCircle;
  /** Mean radial error in the same units as the points. */
  meanError: number;
  points: number;
}

/**
 * Algebraic circle fit (Kasa method): least squares over
 * x² + y² + Dx + Ey + F = 0. Returns null for degenerate input
 * (too few points, or all points on a line).
 */
export function fitCircle(points: readonly CirclePoint[]): FittedCircle | null {
  if (points.length < 8) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  let sxz = 0;
  let syz = 0;
  let sz = 0;
  const n = points.length;
  for (const p of points) {
    const z = p.x * p.x + p.y * p.y;
    sx += p.x;
    sy += p.y;
    sxx += p.x * p.x;
    syy += p.y * p.y;
    sxy += p.x * p.y;
    sxz += p.x * z;
    syz += p.y * z;
    sz += z;
  }
  // Solve the 3x3 system by Cramer's rule.
  const a11 = sxx;
  const a12 = sxy;
  const a13 = sx;
  const a21 = sxy;
  const a22 = syy;
  const a23 = sy;
  const a31 = sx;
  const a32 = sy;
  const a33 = n;
  const b1 = -sxz;
  const b2 = -syz;
  const b3 = -sz;
  const det =
    a11 * (a22 * a33 - a23 * a32) - a12 * (a21 * a33 - a23 * a31) + a13 * (a21 * a32 - a22 * a31);
  if (Math.abs(det) < 1e-9) return null;
  const detD =
    b1 * (a22 * a33 - a23 * a32) - a12 * (b2 * a33 - a23 * b3) + a13 * (b2 * a32 - a22 * b3);
  const detE =
    a11 * (b2 * a33 - a23 * b3) - b1 * (a21 * a33 - a23 * a31) + a13 * (a21 * b3 - b2 * a31);
  const detF =
    a11 * (a22 * b3 - b2 * a32) - a12 * (a21 * b3 - b2 * a31) + b1 * (a21 * a32 - a22 * a31);
  const d = detD / det;
  const e = detE / det;
  const f = detF / det;
  const cx = -d / 2;
  const cy = -e / 2;
  const rSquared = (d * d + e * e) / 4 - f;
  if (!(rSquared > 0)) return null;
  return { cx, cy, r: Math.sqrt(rSquared) };
}

/**
 * Score a drawn stroke: mean radial deviation from the fitted
 * circle, as a fraction of the radius, mapped to 0–100. A
 * perfect circle scores 100; a straight line cannot be fitted
 * (null) and scores 0. Needs a real stroke — at least 24 points
 * spanning 80px in both axes — otherwise null (too small to judge).
 */
export function scoreCircle(points: readonly CirclePoint[]): CircleScore | null {
  if (points.length < 24) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  if (maxX - minX < 80 || maxY - minY < 80) return null;
  const circle = fitCircle(points);
  if (!circle || circle.r < 20) return null;
  // A straight line fits a circle of absurd radius (or nothing at
  // all). A real drawn circle has r ≈ half its span — reject any
  // fit far larger than the stroke itself.
  const span = Math.max(maxX - minX, maxY - minY);
  if (circle.r > 2 * span) return null;
  let err = 0;
  for (const p of points) {
    const d = Math.hypot(p.x - circle.cx, p.y - circle.cy);
    err += Math.abs(d - circle.r);
  }
  const meanError = err / points.length;
  const ratio = meanError / circle.r;
  // 0 error → 100; 25% mean error → 0. Linear in between.
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - ratio / 0.25))));
  return { score, circle, meanError, points: points.length };
}

export function circleScoreLabel(score: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    if (score >= 95) return 'নিখুঁত! 🎯';
    if (score >= 85) return 'দারুণ! 🌟';
    if (score >= 70) return 'ভালো হয়েছে! 👍';
    if (score >= 50) return 'মোটামুটি — আরেকটু চেষ্টা!';
    return 'আবার চেষ্টা করুন 💪';
  }
  if (score >= 95) return 'Perfect! 🎯';
  if (score >= 85) return 'Excellent! 🌟';
  if (score >= 70) return 'Well done! 👍';
  if (score >= 50) return 'Not bad — try again!';
  return 'Try again 💪';
}

export interface CircleStats {
  played: number;
  best: number;
}

export const CIRCLE_STATS_KEY = 'eduvelto-games-circle-v1';

export function loadCircleStats(): CircleStats {
  return loadJson<CircleStats>(CIRCLE_STATS_KEY, { played: 0, best: 0 });
}

export function recordCircleScore(stats: CircleStats, score: number): CircleStats {
  const next: CircleStats = { played: stats.played + 1, best: Math.max(stats.best, score) };
  saveJson(CIRCLE_STATS_KEY, next);
  return next;
}

export function circleShareText(score: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `⭕ Eduvelto নিখুঁত বৃত্ত — আমার স্কোর ${toBnDigits(score)}/১০০!\n${circleScoreLabel(score, 'bn')}\nসেরা: ${toBnDigits(best)}/১০০\nআপনিও চেষ্টা করুন: eduvelto.com/games/circle`;
  }
  return `⭕ Eduvelto Perfect Circle — I scored ${score}/100!\n${circleScoreLabel(score, 'en')}\nBest: ${best}/100\nTry it: eduvelto.com/games/circle`;
}
