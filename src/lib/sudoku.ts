// Sudoku — puzzle generation + solving (2 Dec 2026, Eduvelto Games).
//
// Puzzles are GENERATED here by a solver (randomised backtracking
// + unique-solution check) — never copied from a puzzle source.
// Pure functions only; the page keeps the timer / notes / mistakes
// state. No Firestore, no network.

export type SudokuGrid = number[]; // 81 cells, row-major, 0 = empty.

export type SudokuDifficulty = 'easy' | 'medium' | 'hard';

/** Target number of given (pre-filled) cells per difficulty. */
export const SUDOKU_GIVENS: Record<SudokuDifficulty, number> = {
  easy: 44,
  medium: 36,
  hard: 30,
};

export const SUDOKU_DIFFICULTIES: readonly SudokuDifficulty[] = ['easy', 'medium', 'hard'];

export type Rng = () => number;

/** Tiny deterministic PRNG (mulberry32) — tests seed it; the page uses Math.random. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function rowOf(i: number): number {
  return Math.floor(i / 9);
}

function colOf(i: number): number {
  return i % 9;
}

/** All 81 cells that share a row, column or box with `index` (excluding itself). */
export function sudokuPeers(index: number): number[] {
  const peers = new Set<number>();
  const r = rowOf(index);
  const c = colOf(index);
  for (let k = 0; k < 9; k++) {
    peers.add(r * 9 + k);
    peers.add(k * 9 + c);
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      peers.add((br + dr) * 9 + (bc + dc));
    }
  }
  peers.delete(index);
  return [...peers];
}

/** Would `value` (1–9) break the row/column/box rule at `index`? */
export function isValidSudokuPlacement(grid: SudokuGrid, index: number, value: number): boolean {
  if (value < 1 || value > 9) return false;
  for (const p of sudokuPeers(index)) {
    if (grid[p] === value) return false;
  }
  return true;
}

/** The filled cells themselves must not already violate the rules. */
function givensAreValid(grid: SudokuGrid): boolean {
  for (let i = 0; i < 81; i++) {
    if (grid[i] === 0) continue;
    for (const p of sudokuPeers(i)) {
      if (grid[p] === grid[i]) return false;
    }
  }
  return true;
}

function candidates(grid: SudokuGrid, index: number): number[] {
  const used = new Set<number>();
  for (const p of sudokuPeers(index)) {
    if (grid[p] !== 0) used.add(grid[p]);
  }
  const out: number[] = [];
  for (let v = 1; v <= 9; v++) {
    if (!used.has(v)) out.push(v);
  }
  return out;
}

/**
 * Backtracking solver with MRV (fewest-candidates cell first).
 * Returns a solved copy, or null when the grid has no solution.
 * `rng` randomises the digit order — a seeded rng makes the
 * solution deterministic for tests.
 */
export function solveSudoku(grid: SudokuGrid, rng: Rng = Math.random): SudokuGrid | null {
  if (!givensAreValid(grid)) return null;
  const work = [...grid];
  const solve = (): boolean => {
    let best = -1;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (work[i] !== 0) continue;
      const c = candidates(work, i);
      if (c.length === 0) return false;
      if (c.length < bestCount) {
        best = i;
        bestCount = c.length;
        if (c.length === 1) break;
      }
    }
    if (best === -1) return true; // no empty cell — solved
    for (const v of shuffled(candidates(work, best), rng)) {
      work[best] = v;
      if (solve()) return true;
      work[best] = 0;
    }
    return false;
  };
  return solve() ? work : null;
}

/**
 * Count solutions, stopping early at `limit` (default 2 — enough
 * to prove uniqueness). Deterministic: digit order is fixed 1–9.
 */
export function countSudokuSolutions(grid: SudokuGrid, limit = 2): number {
  if (!givensAreValid(grid)) return 0;
  const work = [...grid];
  let count = 0;
  const solve = (): void => {
    if (count >= limit) return;
    let best = -1;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (work[i] !== 0) continue;
      const c = candidates(work, i);
      if (c.length === 0) return;
      if (c.length < bestCount) {
        best = i;
        bestCount = c.length;
        if (c.length === 1) break;
      }
    }
    if (best === -1) {
      count += 1;
      return;
    }
    for (let v = 1; v <= 9; v++) {
      if (!candidates(work, best).includes(v)) continue;
      work[best] = v;
      solve();
      work[best] = 0;
      if (count >= limit) return;
    }
  };
  solve();
  return count;
}

/** Fill an empty grid with a complete valid solution. */
export function generateSolvedSudoku(rng: Rng = Math.random): SudokuGrid {
  const solved = solveSudoku(new Array(81).fill(0), rng);
  if (!solved) throw new Error('Sudoku generator failed to fill a grid');
  return solved;
}

export interface SudokuPuzzle {
  puzzle: SudokuGrid;
  solution: SudokuGrid;
  difficulty: SudokuDifficulty;
  givens: number;
}

/**
 * Generate a puzzle: solve a full grid, then remove cells in
 * random order while the solution stays unique, until the
 * difficulty's target givens count is reached. If the target is
 * not reached after one pass, the puzzle keeps a few extra givens
 * — still valid and uniquely solvable, just slightly easier.
 */
export function generateSudoku(difficulty: SudokuDifficulty, rng: Rng = Math.random): SudokuPuzzle {
  const solution = generateSolvedSudoku(rng);
  const puzzle = [...solution];
  const target = SUDOKU_GIVENS[difficulty];
  let givens = 81;
  for (const i of shuffled(
    Array.from({ length: 81 }, (_, k) => k),
    rng,
  )) {
    if (givens <= target) break;
    const backup = puzzle[i];
    puzzle[i] = 0;
    if (countSudokuSolutions(puzzle, 2) !== 1) {
      puzzle[i] = backup;
    } else {
      givens -= 1;
    }
  }
  return { puzzle, solution, difficulty, givens };
}

/** Every cell filled and matching the solution. */
export function isSudokuSolved(grid: SudokuGrid, solution: SudokuGrid): boolean {
  for (let i = 0; i < 81; i++) {
    if (grid[i] !== solution[i]) return false;
  }
  return true;
}

/** Number of filled cells. */
export function sudokuGivens(grid: SudokuGrid): number {
  return grid.filter((v) => v !== 0).length;
}

export function sudokuDifficultyLabel(d: SudokuDifficulty, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return d === 'easy' ? 'সহজ' : d === 'medium' ? 'মাঝারি' : 'কঠিন';
  }
  return d === 'easy' ? 'Easy' : d === 'medium' ? 'Medium' : 'Hard';
}

// ---------------------------------------------------------------------------
// Stats + share (localStorage only — same guarded pattern as games.ts).
// ---------------------------------------------------------------------------

export interface SudokuStats {
  played: number;
  won: number;
  /** Best (fastest) win time in seconds per difficulty, 0 = none yet. */
  bestSeconds: Record<SudokuDifficulty, number>;
}

export const SUDOKU_STATS_KEY = 'eduvelto-games-sudoku-v1';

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
    // Storage full / private mode — the game still works.
  }
}

export function emptySudokuStats(): SudokuStats {
  return { played: 0, won: 0, bestSeconds: { easy: 0, medium: 0, hard: 0 } };
}

export function loadSudokuStats(): SudokuStats {
  const loaded = loadJson<SudokuStats>(SUDOKU_STATS_KEY, emptySudokuStats());
  return {
    played: loaded.played ?? 0,
    won: loaded.won ?? 0,
    bestSeconds: { ...emptySudokuStats().bestSeconds, ...(loaded.bestSeconds ?? {}) },
  };
}

export function recordSudokuStart(stats: SudokuStats): SudokuStats {
  const next: SudokuStats = { ...stats, played: stats.played + 1 };
  saveJson(SUDOKU_STATS_KEY, next);
  return next;
}

export function recordSudokuWin(stats: SudokuStats, difficulty: SudokuDifficulty, seconds: number): SudokuStats {
  const prevBest = stats.bestSeconds[difficulty];
  const next: SudokuStats = {
    played: stats.played,
    won: stats.won + 1,
    bestSeconds: {
      ...stats.bestSeconds,
      [difficulty]: prevBest === 0 ? seconds : Math.min(prevBest, seconds),
    },
  };
  saveJson(SUDOKU_STATS_KEY, next);
  return next;
}

function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export function formatSudokuTime(seconds: number, lang: 'bn' | 'en'): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (lang === 'bn') {
    return `${toBnDigitsStr(mm)}:${toBnDigitsStr(ss)}`;
  }
  return `${mm}:${ss}`;
}

function toBnDigitsStr(s: string): string {
  return s.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export function sudokuShareText(
  difficulty: SudokuDifficulty,
  seconds: number,
  mistakes: number,
  lang: 'bn' | 'en',
): string {
  const time = formatSudokuTime(seconds, lang);
  if (lang === 'bn') {
    return `🧩 Eduvelto সুডোকু (${sudokuDifficultyLabel(difficulty, 'bn')}) — ${time}-এ শেষ করলাম! ভুল: ${toBnDigits(mistakes)}\nআপনিও খেলুন: eduvelto.com/games/sudoku`;
  }
  return `🧩 Eduvelto Sudoku (${sudokuDifficultyLabel(difficulty, 'en')}) — solved in ${time}! Mistakes: ${mistakes}\nPlay it: eduvelto.com/games/sudoku`;
}
