// Human Benchmark (4-in-1) — AI Mode code (2 Dec 2026, second link, turn 16).
//
// Reaction Time, Number Memory, Chimp Test, Aim Trainer — one page,
// four tabs, one shared best-score object in localStorage.
// All timings, thresholds and messages are the code's own.
//
// RECONSTRUCTED (flagged): the Chimp Test "Wrong Order!" branch —
// its template-literal punctuation was not readable on the Google
// page. The page reconstructs it as a template literal matching
// the surrounding lines (see HumanBenchmarkGamePage).

export const BENCHMARK_KEY = 'eduvelto_benchmark_v1';

export interface BenchmarkScores {
  reaction: number | null;
  number: number | null;
  chimp: number | null;
  aim: number | null;
}

export function emptyBenchmarkScores(): BenchmarkScores {
  return { reaction: null, number: null, chimp: null, aim: null };
}

export function loadBenchmarkScores(): BenchmarkScores {
  try {
    if (typeof window === 'undefined') return emptyBenchmarkScores();
    const raw = window.localStorage.getItem(BENCHMARK_KEY);
    if (!raw) return emptyBenchmarkScores();
    const parsed = JSON.parse(raw) as Partial<BenchmarkScores>;
    return { ...emptyBenchmarkScores(), ...parsed };
  } catch {
    return emptyBenchmarkScores();
  }
}

export function saveBenchmarkScores(scores: BenchmarkScores): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(BENCHMARK_KEY, JSON.stringify(scores));
  } catch {
    // Storage full / private mode — the tests still work.
  }
}

// --- 1. Reaction Time -------------------------------------------------------

export const REACTION_MIN_WAIT_MS = 1500;
export const REACTION_RANDOM_WAIT_MS = 2500;
export const REACTION_PRO_MS = 210;
export const REACTION_AVERAGE_MS = 250;

/** Wait before the green signal: 1500 + random×2500 ms, as coded. */
export function reactionWaitMs(rng: () => number = Math.random): number {
  return REACTION_MIN_WAIT_MS + rng() * REACTION_RANDOM_WAIT_MS;
}

export function reactionVerdict(ms: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return ms < REACTION_PRO_MS
      ? '🔥 প্রো গেমারের প্রতিক্রিয়া!'
      : '👍 ভালো! মানুষের গড় ২৫০ মিলিসেকেন্ড।';
  }
  return ms < REACTION_PRO_MS
    ? '🔥 Pro Gamer Reflexes!'
    : '👍 Good! Average human is 250ms.';
}

// --- 2. Number Memory ------------------------------------------------------

export const NUMBER_MEMORY_START_DIGITS = 3;

/** How long the number stays on screen: 1800 + digits×250 ms, as coded. */
export function numberMemoryShowMs(digits: number): number {
  return 1800 + digits * 250;
}

export function randomNumberString(digits: number, rng: () => number = Math.random): string {
  let num = '';
  for (let i = 0; i < digits; i++) num += Math.floor(rng() * 10);
  return num;
}

// --- 3. Chimp Test ---------------------------------------------------------

export const CHIMP_START_COUNT = 4;
export const CHIMP_GRID_CELLS = 20;
export const CHIMP_GRID_COLUMNS = 5;

/** Random cell positions for `count` numbers on the 20-cell grid. */
export function chimpPositions(count: number, rng: () => number = Math.random): number[] {
  return Array.from({ length: CHIMP_GRID_CELLS }, (_, i) => i)
    .sort(() => rng() - 0.5)
    .slice(0, count);
}

// --- 4. Aim Trainer --------------------------------------------------------

export const AIM_TOTAL_TARGETS = 15;

/** Whole-millisecond average per target, as coded. */
export function aimAverageMs(totalMs: number, targets: number = AIM_TOTAL_TARGETS): number {
  return Math.round(totalMs / targets);
}

export function benchmarkShareText(scores: BenchmarkScores, lang: 'bn' | 'en'): string {
  const r = scores.reaction ?? '--';
  const n = scores.number ?? '--';
  const c = scores.chimp ?? '--';
  const a = scores.aim ?? '--';
  if (lang === 'bn') {
    return `🧠 Eduvelto হিউম্যান বেঞ্চমার্কে আমার ফলাফল:\n⚡ প্রতিক্রিয়া: ${r} মিলিসেকেন্ড\n🔢 সংখ্যার স্মৃতি: ${n} অঙ্ক\n🐒 চিম্প টেস্ট: ${c}টি সংখ্যা\n🎯 লক্ষ্যভেদের গতি: ${a} মিলিসেকেন্ড\nবিনামূল্যে আপনার মস্তিষ্ক পরীক্ষা করুন: eduvelto.com/games/human-benchmark`;
  }
  return `🧠 My Human Benchmark Stats on Eduvelto:\n⚡ Reaction: ${r} ms\n🔢 Number Memory: ${n} digits\n🐒 Chimp Test: ${c} numbers\n🎯 Aim Speed: ${a} ms\nTest your brain free: https://eduvelto.com/games/human-benchmark`;
}

/** Emoji row for a Number Memory run: one green square per level
 *  cleared, then a red square for the level that ended the run. */
export function numberMemoryEmojiRow(clearedLevels: number, endedWithMiss: boolean): string {
  return '🟩'.repeat(Math.max(0, clearedLevels)) + (endedWithMiss ? '🟥' : '');
}

export function numberMemoryShareText(bestDigits: number, clearedLevels: number, lang: 'bn' | 'en'): string {
  const row = numberMemoryEmojiRow(clearedLevels, true);
  if (lang === 'bn') {
    return `🔢 Eduvelto নাম্বার মেমোরি — ${bestDigits} অঙ্ক পর্যন্ত মনে রাখতে পেরেছি!\n${row}\nআপনিও চেষ্টা করুন: https://eduvelto.com/bn/games/number-memory`;
  }
  return `🔢 Eduvelto Number Memory — I remembered up to ${bestDigits} digits!\n${row}\nTry it: https://eduvelto.com/en/games/number-memory`;
}
