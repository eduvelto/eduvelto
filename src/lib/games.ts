// Eduvelto Games — Brain Games hub (2 Dec 2026, owner order).
//
// Wordle + "আমার জীবন" visual idle-tycoon life simulator (rebuilt
// 2 Dec from the AI Mode code — canvas town, per-second + offline
// income, 100 levels) + 2048 + Sudoku + Reaction Time + Math Duel —
// plus the 2 Dec AI-code batch: Draw a Perfect Circle (variance
// scoring, /games/perfect-circle) + Infinite Alchemy + Human Benchmark
// 4-in-1 + Spend $100 Billion (see src/lib/perfectCircle.ts,
// alchemy.ts, humanBenchmark.ts, spendBillion.ts, gameStreak.ts) +
// the 2 Dec no-code batch from the turn-8 blueprints: Suika +
// Password Game + Higher or Lower + Map Pin + Runner + Color Blind
// (see src/lib/suika.ts, passwordGame.ts, higherLower.ts, mapPin.ts,
// runner.ts, colorBlind.ts, gameSounds.ts). The duplicate old
// least-squares /games/circle game was removed 7 Dec 2026
// (coordinator #8) — it 301s to /games/perfect-circle. No login to
// play; streaks and best scores live in localStorage; shareable result
// cards via the Web Share API with a clipboard fallback.
// No Firestore, no paid API, no rules change.
//
// This module is pure logic + the tiny game registry. It does NOT
// import the dictionary: the Wordle word lists live in
// ./wordleWords.ts (derived from the 6,795 dictionary entries),
// so the homepage highlight can import this registry without
// pulling the whole dictionary into the homepage bundle.
// Sudoku's generator/solver live in ./sudoku.ts (same pattern).

export type GameId =
  | 'wordle'
  | 'amar-jibon'
  | 'amar-jibon-3d'
  | 'game2048'
  | 'sudoku'
  | 'reaction'
  | 'math-duel'
  | 'perfect-circle'
  | 'infinite-alchemy'
  | 'human-benchmark'
  | 'spend-billionaire-money'
  | 'suika'
  | 'password-game'
  | 'higher-or-lower'
  | 'map-pin'
  | 'runner'
  | 'color-blind'
  | 'drive-3d'
  | 'number-memory'
  | 'word-scramble';

/** Hub filter categories — the AI Games Hub code's own five tabs. */
export type GameCategory = 'viral' | 'simulation' | 'brain' | 'puzzle';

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
  /** Hub filter category (AI Hub code). */
  cat: GameCategory;
  /** Tag pill on the hub card (AI Hub code). */
  tag: string;
  tagBn: string;
  /** Card-banner gradient (AI Hub code). */
  bg: string;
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
    cat: 'puzzle',
    tag: 'DAILY',
    tagBn: 'দৈনিক',
    bg: 'linear-gradient(135deg, #fce7f3, #f9a8d4)',
  },
  {
    id: 'amar-jibon',
    slug: 'amar-jibon',
    path: '/games/amar-jibon',
    icon: '🌱',
    nameBn: 'আমার জীবন',
    nameEn: 'My Life',
    descBn: 'ছোট চায়ের দোকান থেকে সাম্রাজ্য — প্রতি সেকেন্ডে আয়, বিয়ে, সন্তান, বাড়ি আর দেশের সেবা।',
    descEn: 'From a small tea shop to an empire — earn every second, marry, raise children, buy a home and serve the country.',
    cat: 'simulation',
    tag: '100 LEVELS',
    tagBn: '১০০ লেভেল',
    bg: 'linear-gradient(135deg, #dcfce7, #86efac)',
  },
  {
    // 3D walk/drive mode (12 Dec 2026): own save key, the 2D
    // Amar Jibon progress above is untouched.
    id: 'amar-jibon-3d',
    slug: 'amar-jibon-3d',
    path: '/games/amar-jibon-3d',
    icon: '🏙️',
    nameBn: 'আমার জীবন থ্রিডি',
    nameEn: 'My Life 3D',
    descBn: 'থ্রিডি পাড়ায় হাঁটুন বা গাড়ি চালান — বাড়ি, কাজ, পড়াশোনা, স্বাস্থ্য আর বাজার।',
    descEn: 'Walk or drive a 3D neighbourhood — home, work, study, health and market.',
    cat: 'simulation',
    tag: '3D WORLD',
    tagBn: 'থ্রিডি দুনিয়া',
    bg: 'linear-gradient(135deg, #bbf7d0, #38bdf8)',
  },
  {
    id: 'game2048',
    slug: '2048',
    path: '/games/2048',
    icon: '🔢',
    nameBn: '২০৪৮',
    nameEn: '2048',
    descBn: 'টাইল সরিয়ে একই সংখ্যা মেলান — ২০৪৮ বানাতে পারবেন?',
    descEn: 'Slide the tiles and merge matching numbers — can you reach 2048?',
    cat: 'puzzle',
    tag: 'CLASSIC',
    tagBn: 'ক্লাসিক',
    bg: 'linear-gradient(135deg, #ffedd5, #fdba74)',
  },
  {
    id: 'sudoku',
    slug: 'sudoku',
    path: '/games/sudoku',
    icon: '🧩',
    nameBn: 'সুডোকু',
    nameEn: 'Sudoku',
    descBn: '৯×৯ ছকে ১–৯ বসান — প্রতিটি সারি, কলাম আর বাক্সে একবার করে।',
    descEn: 'Fill the 9×9 grid with 1–9 — once in every row, column and box.',
    cat: 'puzzle',
    tag: 'LOGIC',
    tagBn: 'যুক্তি',
    bg: 'linear-gradient(135deg, #ecfdf5, #6ee7b7)',
  },
  {
    id: 'reaction',
    slug: 'reaction',
    path: '/games/reaction',
    icon: '⚡',
    nameBn: 'রিঅ্যাকশন টাইম',
    nameEn: 'Reaction Time',
    descBn: 'সবুজ হলেই চাপ দিন — আপনার প্রতিক্রিয়ার গতি কত মিলিসেকেন্ড?',
    descEn: 'Tap as soon as it turns green — how fast are your reflexes, in milliseconds?',
    cat: 'brain',
    tag: 'REFLEX',
    tagBn: 'রিফ্লেক্স',
    bg: 'linear-gradient(135deg, #fef2f2, #fca5a5)',
  },
  {
    id: 'math-duel',
    slug: 'math-duel',
    path: '/games/math-duel',
    icon: '➗',
    nameBn: 'গণিতের লড়াই',
    nameEn: 'Math Duel',
    descBn: '৬০ সেকেন্ডে যত বেশি অঙ্ক পারো — ধারাবাহিক সঠিক উত্তরে বোনাস!',
    descEn: 'How many sums can you solve in 60 seconds — streaks earn bonus points!',
    cat: 'brain',
    tag: 'SPEED MATH',
    tagBn: 'দ্রুত অঙ্ক',
    bg: 'linear-gradient(135deg, #f3e8ff, #d8b4fe)',
  },
  {
    // AI Mode code, turn 15 (2 Dec 2026): variance-based scoring.
    // The old least-squares /games/circle game was removed 7 Dec 2026
    // (coordinator #8) — it 301s here. The hub lists THIS card only.
    id: 'perfect-circle',
    slug: 'perfect-circle',
    path: '/games/perfect-circle',
    icon: '⭕',
    nameBn: 'পারফেক্ট সার্কেল চ্যালেঞ্জ',
    nameEn: 'Draw a Perfect Circle',
    descBn: 'হাতে কি ৯৯% নিখুঁত বৃত্ত আঁকতে পারবেন? আপনার নিখুঁততার মাপ দেখুন।',
    descEn: 'Can you draw a 99% perfect circle freehand? Test your hand precision and beat your best score.',
    cat: 'viral',
    tag: 'VIRAL HIT',
    tagBn: 'ভাইরাল হিট',
    bg: 'linear-gradient(135deg, #e0f2fe, #7dd3fc)',
  },
  {
    // AI Mode code, turn 15 (2 Dec 2026): 62 recipes as listed.
    id: 'infinite-alchemy',
    slug: 'infinite-alchemy',
    path: '/games/infinite-alchemy',
    icon: '🧪',
    nameBn: 'ইনফিনিট অ্যালকেমি',
    nameEn: 'Infinite Alchemy',
    descBn: 'পানি, আগুন, মাটি আর বাতাস মিলিয়ে জীবন, AI, রকেটসহ লুকানো মৌল আবিষ্কার করুন।',
    descEn: 'Combine Water, Fire, Earth & Wind to discover Life, AI, Rockets, and 65+ hidden elements.',
    cat: 'puzzle',
    tag: 'ADDICTIVE',
    tagBn: 'নেশা ধরানো',
    bg: 'linear-gradient(135deg, #e0e7ff, #a5b4fc)',
  },
  {
    // AI Mode code, turn 16 (2 Dec 2026): Reaction + Number Memory
    // + Chimp Test + Aim Trainer, one page.
    id: 'human-benchmark',
    slug: 'human-benchmark',
    path: '/games/human-benchmark',
    icon: '🧠',
    nameBn: 'হিউম্যান বেঞ্চমার্ক',
    nameEn: 'Human Benchmark (4-in-1)',
    descBn: 'প্রতিক্রিয়ার গতি, সংখ্যার স্মৃতি, চিম্পের কাজের স্মৃতি আর লক্ষ্যভেদের নিখুঁততা মাপুন।',
    descEn: 'Measure your reaction speed, number memory, chimp working memory, and aim accuracy.',
    cat: 'brain',
    tag: 'IQ & REFLEX',
    tagBn: 'আইকিউ ও রিফ্লেক্স',
    bg: 'linear-gradient(135deg, #dbeafe, #93c5fd)',
  },
  {
    // AI Mode code, turn 16 (2 Dec 2026): 15 items, code order.
    id: 'spend-billionaire-money',
    slug: 'spend-billionaire-money',
    path: '/games/spend-billionaire-money',
    icon: '🤑',
    nameBn: '১০০ বিলিয়ন ডলার খরচ করুন',
    nameEn: 'Spend $100 Billion',
    descBn: '১০০ বিলিয়ন ডলার দিয়ে কী কিনবেন? সুপারকার, জেট, দ্বীপ কিনুন আর রসিদ ছাপান!',
    descEn: 'What would you buy with $100,000,000,000? Buy supercars, jets, islands & print your receipt!',
    cat: 'viral',
    tag: 'FUN SIM',
    tagBn: 'মজার সিম',
    bg: 'linear-gradient(135deg, #fef9c3, #fde047)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // Matter.js physics, 11 fruit stages, danger line.
    id: 'suika',
    slug: 'suika',
    path: '/games/suika',
    icon: '🍉',
    nameBn: 'সুইকা',
    nameEn: 'Suika — Fruit Merge',
    descBn: 'ফল ফেলে মেলান — চেরি থেকে তরমুজ বানাতে পারবেন? লাল দাগ ছুঁলেই খেলা শেষ!',
    descEn: 'Drop and merge fruits — can you go from a cherry to a watermelon? Touch the red line and it is over!',
    cat: 'puzzle',
    tag: 'PHYSICS',
    tagBn: 'পদার্থবিদ্যা',
    bg: 'linear-gradient(135deg, #fef3c7, #fbbf24)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // 18 sequential rules, one unlocks the next.
    id: 'password-game',
    slug: 'password-game',
    path: '/games/password-game',
    icon: '🔐',
    nameBn: 'পাসওয়ার্ড গেম',
    nameEn: 'The Password Game',
    descBn: 'এমন পাসওয়ার্ড বানান যা ১৮টি শর্ত মানে — সংখ্যার যোগফল ২৫, জেলার নাম, রোমান সংখ্যা…',
    descEn: 'Build a password that satisfies 18 rules — digits adding to 25, a district name, a Roman numeral…',
    cat: 'brain',
    tag: 'VIRAL HIT',
    tagBn: 'ভাইরাল হিট',
    bg: 'linear-gradient(135deg, #e0e7ff, #818cf8)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // 200 real data points, split-screen guessing.
    id: 'higher-or-lower',
    slug: 'higher-or-lower',
    path: '/games/higher-or-lower',
    icon: '🔼🔽',
    nameBn: 'বেশি না কম',
    nameEn: 'Higher or Lower',
    descBn: 'বামের মান দেখে ডানেরটি বেশি না কম, আন্দাজ করুন — জনসংখ্যা, উচ্চতা, দৈর্ঘ্য, আয়তন!',
    descEn: 'See the left value and guess whether the right one is higher or lower — population, height, length, area!',
    cat: 'brain',
    tag: 'KNOWLEDGE',
    tagBn: 'জ্ঞান',
    bg: 'linear-gradient(135deg, #dbeafe, #60a5fa)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // Leaflet + OpenStreetMap, 50 real places, 5 rounds.
    id: 'map-pin',
    slug: 'map-pin',
    path: '/games/map-pin',
    icon: '📍',
    nameBn: 'ম্যাপ পিন',
    nameEn: 'Map Pin',
    descBn: 'জায়গার নাম দেখে মানচিত্রে পিন বসান — আসল জায়গার যত কাছে, তত পয়েন্ট!',
    descEn: 'Read the place name and drop a pin on the map — the closer to the real spot, the more points!',
    cat: 'brain',
    tag: 'GEOGRAPHY',
    tagBn: 'ভূগোল',
    bg: 'linear-gradient(135deg, #dcfce7, #4ade80)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // canvas + requestAnimationFrame, day→night every 10 points.
    id: 'runner',
    slug: 'runner',
    path: '/games/runner',
    icon: '📖',
    nameBn: 'রানার',
    nameEn: 'Runner',
    descBn: 'ট্যাপ করে ছোট্ট বইটি উড়ান — বাধা পেরোলেই পয়েন্ট, প্রতি ১০ পয়েন্টে দিন থেকে রাত!',
    descEn: 'Tap to flap the little book — every obstacle passed is a point, and the sky changes every 10 points!',
    cat: 'viral',
    tag: 'FLAPPY',
    tagBn: 'ফ্ল্যাপি',
    bg: 'linear-gradient(135deg, #ffedd5, #fb923c)',
  },
  {
    // No-code games batch, turn-8 blueprints (2 Dec 2026):
    // HSL 50% vs 52%, 60 seconds, grid grows 2×2 → 8×8.
    id: 'color-blind',
    slug: 'color-blind',
    path: '/games/color-blind',
    icon: '🎨',
    nameBn: 'কালার ব্লাইন্ড',
    nameEn: 'Color Blind',
    descBn: 'সব রঙের মধ্যে একটিই একটু হালকা — ৬০ সেকেন্ডে খুঁজে বের করুন!',
    descEn: 'One square is just slightly lighter than the rest — find it in 60 seconds!',
    cat: 'brain',
    tag: 'EYE TEST',
    tagBn: 'চোখের পরীক্ষা',
    bg: 'linear-gradient(135deg, #fce7f3, #f472b6)',
  },
  {
    id: 'drive-3d',
    slug: 'drive-3d',
    path: '/games/drive-3d',
    icon: '🚗',
    nameBn: 'থ্রিডি ড্রাইভ',
    nameEn: '3D Drive',
    descBn: 'থ্রিডি শহরে গাড়ি চালান — যাত্রী তুলে নামিয়ে ভাড়া আয় করুন, ট্রাফিক এড়িয়ে যান!',
    descEn: 'Drive a 3D city — pick up passengers, earn fares and dodge the traffic!',
    cat: 'viral',
    tag: '3D',
    tagBn: 'থ্রিডি',
    bg: 'linear-gradient(135deg, #bae6fd, #38bdf8)',
  },
  {
    // Standalone page for the Human Benchmark number-memory test
    // (17 Dec 2026) — same helpers, same best-score storage.
    id: 'number-memory',
    slug: 'number-memory',
    path: '/games/number-memory',
    icon: '🔢',
    nameBn: 'নাম্বার মেমোরি',
    nameEn: 'Number Memory',
    descBn: 'সংখ্যা দেখে মনে রাখুন, লুকিয়ে গেলে হুবহু লিখুন — প্রতিবার এক অঙ্ক বাড়ে।',
    descEn: 'Memorise the number, then type it back when it hides — one more digit every level.',
    cat: 'brain',
    tag: 'MEMORY',
    tagBn: 'স্মৃতি',
    bg: 'linear-gradient(135deg, #fef9c3, #fde68a)',
  },
  {
    id: 'word-scramble',
    slug: 'word-scramble',
    path: '/games/word-scramble',
    icon: '🔀',
    nameBn: 'ওয়ার্ড স্ক্র্যাম্বল',
    nameEn: 'Word Scramble',
    descBn: 'এলোমেলো অক্ষর সাজিয়ে ইংরেজি শব্দ বের করুন — ইঙ্গিতসহ ১০ রাউন্ড।',
    descEn: 'Unscramble the letters to find the English word — 10 rounds with hints.',
    cat: 'brain',
    tag: 'WORDS',
    tagBn: 'শব্দ',
    bg: 'linear-gradient(135deg, #dcfce7, #86efac)',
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
// 2048
// ---------------------------------------------------------------------------

export type Direction2048 = 'up' | 'down' | 'left' | 'right';

/** Flat 4×4 board, row-major, 0 = empty. */
export type Board2048 = number[];

export const EMPTY_BOARD_2048: Board2048 = new Array(16).fill(0);

/** Slide one line left: compact, merge each equal pair once, pad with 0. */
export function slideLine2048(line: readonly number[]): { line: number[]; gained: number } {
  const compact = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < compact.length; i++) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const merged = compact[i] * 2;
      out.push(merged);
      gained += merged;
      i += 1;
    } else {
      out.push(compact[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { line: out, gained };
}

export interface Move2048Result {
  board: Board2048;
  /** Points earned by merges this move. */
  gained: number;
  /** Did any tile move or merge? (No move → no new tile spawns.) */
  moved: boolean;
}

/** Slide the whole board in a direction. Pure — never mutates the input. */
export function move2048(board: Board2048, dir: Direction2048): Move2048Result {
  const next = [...board];
  let gained = 0;
  const lines: number[][] =
    dir === 'left' || dir === 'right'
      ? [0, 1, 2, 3].map((r) => [r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3])
      : [0, 1, 2, 3].map((c) => [c, c + 4, c + 8, c + 12]);
  for (const cells of lines) {
    const values = cells.map((i) => board[i]);
    const oriented = dir === 'right' || dir === 'down' ? [...values].reverse() : values;
    const slid = slideLine2048(oriented);
    const placed = dir === 'right' || dir === 'down' ? [...slid.line].reverse() : slid.line;
    gained += slid.gained;
    cells.forEach((idx, k) => {
      next[idx] = placed[k];
    });
  }
  return { board: next, gained, moved: next.some((v, i) => v !== board[i]) };
}

/** Drop a 2 (90%) or 4 (10%) into a random empty cell. Returns null when full. */
export function spawnTile2048(board: Board2048, rng: () => number = Math.random): Board2048 | null {
  const empty: number[] = [];
  board.forEach((v, i) => {
    if (v === 0) empty.push(i);
  });
  if (empty.length === 0) return null;
  const next = [...board];
  next[empty[Math.floor(rng() * empty.length)]] = rng() < 0.1 ? 4 : 2;
  return next;
}

/** A fresh game: empty board with two spawned tiles. */
export function newGame2048(rng: () => number = Math.random): Board2048 {
  const once = spawnTile2048(EMPTY_BOARD_2048, rng);
  const twice = once ? spawnTile2048(once, rng) : null;
  return twice ?? EMPTY_BOARD_2048;
}

/** Any legal move left? (An empty cell, or two equal neighbours.) */
export function canMove2048(board: Board2048): boolean {
  if (board.includes(0)) return true;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = board[r * 4 + c];
      if (c < 3 && board[r * 4 + c + 1] === v) return true;
      if (r < 3 && board[(r + 1) * 4 + c] === v) return true;
    }
  }
  return false;
}

export function hasWon2048(board: Board2048): boolean {
  return board.some((v) => v >= 2048);
}

export interface Stats2048 {
  played: number;
  best: number;
}

export const STATS_2048_KEY = 'eduvelto-games-2048-v1';

export function load2048Stats(): Stats2048 {
  return loadJson<Stats2048>(STATS_2048_KEY, { played: 0, best: 0 });
}

export function record2048Start(stats: Stats2048): Stats2048 {
  const next: Stats2048 = { played: stats.played + 1, best: stats.best };
  saveJson(STATS_2048_KEY, next);
  return next;
}

export function record2048Best(stats: Stats2048, score: number): Stats2048 {
  const next: Stats2048 = { played: stats.played, best: Math.max(stats.best, score) };
  saveJson(STATS_2048_KEY, next);
  return next;
}

export function game2048ShareText(score: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `🔢 Eduvelto ২০৪৮ — আমার স্কোর ${toBnDigits(score)}!\nসেরা: ${toBnDigits(best)}\nআপনিও খেলুন: eduvelto.com/games/2048`;
  }
  return `🔢 Eduvelto 2048 — I scored ${score}!\nBest: ${best}\nPlay it: eduvelto.com/games/2048`;
}

// ---------------------------------------------------------------------------
// Reaction Time Test
// ---------------------------------------------------------------------------

export const REACTION_ROUNDS = 5;

export interface ReactionStats {
  /** Rounds played in total. */
  rounds: number;
  /** Best single round, ms (0 = none yet). */
  bestMs: number;
  /** Best 5-round average, ms (0 = none yet). */
  bestAvgMs: number;
}

export const REACTION_STATS_KEY = 'eduvelto-games-reaction-v1';

export function loadReactionStats(): ReactionStats {
  return loadJson<ReactionStats>(REACTION_STATS_KEY, { rounds: 0, bestMs: 0, bestAvgMs: 0 });
}

/** Whole-millisecond average of a finished set of rounds. */
export function reactionAverage(timesMs: readonly number[]): number {
  if (timesMs.length === 0) return 0;
  return Math.round(timesMs.reduce((a, b) => a + b, 0) / timesMs.length);
}

export function recordReactionGame(stats: ReactionStats, timesMs: readonly number[]): ReactionStats {
  if (timesMs.length === 0) return stats;
  const avg = reactionAverage(timesMs);
  const bestSingle = Math.min(...timesMs);
  const next: ReactionStats = {
    rounds: stats.rounds + timesMs.length,
    bestMs: stats.bestMs === 0 ? bestSingle : Math.min(stats.bestMs, bestSingle),
    bestAvgMs: stats.bestAvgMs === 0 ? avg : Math.min(stats.bestAvgMs, avg),
  };
  saveJson(REACTION_STATS_KEY, next);
  return next;
}

/** Emoji per round: green under 250 ms, yellow 250-350, red over. */
export function reactionEmojiRow(timesMs: readonly number[]): string {
  return timesMs.map((t) => (t < 250 ? '🟩' : t <= 350 ? '🟨' : '🟥')).join('');
}

export function reactionShareText(
  avgMs: number,
  bestMs: number,
  lang: 'bn' | 'en',
  timesMs: readonly number[] = [],
): string {
  const row = timesMs.length > 0 ? `\n${reactionEmojiRow(timesMs)}` : '';
  if (lang === 'bn') {
    return `⚡ Eduvelto রিঅ্যাকশন টাইম — আমার গড় ${toBnDigits(avgMs)} মিলিসেকেন্ড!${row}\nসেরা একক: ${toBnDigits(bestMs)} মিলিসেকেন্ড\nআপনিও চেষ্টা করুন: https://eduvelto.com/bn/games/reaction`;
  }
  return `⚡ Eduvelto Reaction Time — my average is ${avgMs} ms!${row}\nBest single round: ${bestMs} ms\nTry it: https://eduvelto.com/en/games/reaction`;
}

// ---------------------------------------------------------------------------
// Math Duel — 60-second arithmetic sprint
// ---------------------------------------------------------------------------

export type MathOp = '+' | '−' | '×';

export interface MathQuestion {
  a: number;
  b: number;
  op: MathOp;
  answer: number;
  /** 4 unique options, correct one shuffled in. */
  choices: number[];
}

export const MATH_DUEL_SECONDS = 60;

/** Difficulty from the current correct-answer streak: 1 (<5), 2 (<10), 3 (10+). */
export function mathDuelLevel(streak: number): 1 | 2 | 3 {
  if (streak < 5) return 1;
  if (streak < 10) return 2;
  return 3;
}

/** Points for a correct answer at this streak (streak counts the answer just given). */
export function mathDuelPoints(streak: number): number {
  return 10 + Math.min(streak, 5) * 2;
}

function pickOp(rng: () => number, level: 1 | 2 | 3): MathOp {
  if (level === 1) return rng() < 0.5 ? '+' : '−';
  const r = rng();
  if (r < 0.4) return '+';
  if (r < 0.7) return '−';
  return '×';
}

/**
 * Generate one question. All operands are drawn from fixed ranges
 * by level — no external data, nothing invented. Subtraction is
 * built so the answer is never negative.
 */
export function generateMathQuestion(streak: number, rng: () => number = Math.random): MathQuestion {
  const level = mathDuelLevel(streak);
  const op = pickOp(rng, level);
  let a: number;
  let b: number;
  if (op === '×') {
    const max = level === 2 ? 6 : 12;
    a = 2 + Math.floor(rng() * (max - 1));
    b = 2 + Math.floor(rng() * (max - 1));
  } else if (level === 1) {
    a = 2 + Math.floor(rng() * 19);
    b = 2 + Math.floor(rng() * 19);
  } else if (level === 2) {
    a = 10 + Math.floor(rng() * 41);
    b = 10 + Math.floor(rng() * 41);
  } else {
    a = 20 + Math.floor(rng() * 80);
    b = 20 + Math.floor(rng() * 80);
  }
  if (op === '−' && b > a) [a, b] = [b, a];
  const answer = op === '+' ? a + b : op === '−' ? a - b : a * b;
  // Distractors: near misses, unique, never the answer, never negative.
  const distractors = new Set<number>();
  const candidates = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, answer + 5, answer * 2, answer + 3];
  for (const c of shuffledCandidates(candidates, rng)) {
    if (distractors.size >= 3) break;
    if (c === answer || c < 0 || distractors.has(c)) continue;
    distractors.add(c);
  }
  // Fallback (tiny answers): keep stepping up until we have 3.
  let step = 4;
  while (distractors.size < 3) {
    const c = answer + step;
    if (!distractors.has(c)) distractors.add(c);
    step += 1;
  }
  const choices = [...distractors, answer];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { a, b, op, answer, choices };
}

function shuffledCandidates(items: readonly number[], rng: () => number): number[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface MathDuelStats {
  played: number;
  best: number;
  bestStreak: number;
}

export const MATH_DUEL_STATS_KEY = 'eduvelto-games-math-duel-v1';

export function loadMathDuelStats(): MathDuelStats {
  return loadJson<MathDuelStats>(MATH_DUEL_STATS_KEY, { played: 0, best: 0, bestStreak: 0 });
}

export function recordMathDuelGame(stats: MathDuelStats, score: number, bestStreak: number): MathDuelStats {
  const next: MathDuelStats = {
    played: stats.played + 1,
    best: Math.max(stats.best, score),
    bestStreak: Math.max(stats.bestStreak, bestStreak),
  };
  saveJson(MATH_DUEL_STATS_KEY, next);
  return next;
}

export function mathDuelShareText(score: number, correct: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `➗ Eduvelto গণিতের লড়াই — ৬০ সেকেন্ডে আমার স্কোর ${toBnDigits(score)} (${toBnDigits(correct)}টি সঠিক)!\nআপনিও খেলুন: eduvelto.com/games/math-duel`;
  }
  return `➗ Eduvelto Math Duel — I scored ${score} in 60 seconds (${correct} correct)!\nPlay it: eduvelto.com/games/math-duel`;
}
