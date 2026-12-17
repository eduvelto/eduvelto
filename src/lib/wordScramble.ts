// Word Scramble — unscramble the letters to find the English word.
// Word list is small, common vocabulary with a Bangla meaning hint
// shown on request. No login; best score lives in localStorage.

export interface ScrambleWord {
  word: string;
  hintBn: string;
  hintEn: string;
}

export const SCRAMBLE_WORDS: readonly ScrambleWord[] = [
  { word: 'apple', hintBn: 'একটি ফল', hintEn: 'A fruit' },
  { word: 'river', hintBn: 'পানি বয়ে যায়', hintEn: 'Water flows in it' },
  { word: 'school', hintBn: 'পড়াশোনার জায়গা', hintEn: 'A place to study' },
  { word: 'garden', hintBn: 'ফুল ও গাছের জায়গা', hintEn: 'Where flowers grow' },
  { word: 'friend', hintBn: 'কাছের মানুষ', hintEn: 'Someone close to you' },
  { word: 'morning', hintBn: 'দিনের শুরু', hintEn: 'Start of the day' },
  { word: 'teacher', hintBn: 'যিনি শেখান', hintEn: 'Someone who teaches' },
  { word: 'library', hintBn: 'বইয়ের ঘর', hintEn: 'A house of books' },
  { word: 'journey', hintBn: 'ভ্রমণ', hintEn: 'A trip' },
  { word: 'village', hintBn: 'ছোট জনপদ', hintEn: 'A small settlement' },
  { word: 'market', hintBn: 'কেনাকাটার জায়গা', hintEn: 'A place to buy things' },
  { word: 'window', hintBn: 'ঘরে আলো আসে', hintEn: 'Lets light into a room' },
  { word: 'bridge', hintBn: 'নদীর উপর দিয়ে পারাপার', hintEn: 'Crosses a river' },
  { word: 'winter', hintBn: 'ঠান্ডার ঋতু', hintEn: 'The cold season' },
  { word: 'banana', hintBn: 'হলুদ ফল', hintEn: 'A yellow fruit' },
  { word: 'doctor', hintBn: 'চিকিৎসা করেন', hintEn: 'Treats patients' },
  { word: 'pencil', hintBn: 'লেখার জিনিস', hintEn: 'Used for writing' },
  { word: 'mountain', hintBn: 'উঁচু ভূমি', hintEn: 'Very high land' },
  { word: 'elephant', hintBn: 'বড় প্রাণী, শুঁড় আছে', hintEn: 'A big animal with a trunk' },
  { word: 'computer', hintBn: 'হিসাব ও কাজের যন্ত্র', hintEn: 'A machine for work and calculation' },
];

export const SCRAMBLE_ROUNDS = 10;

/** Shuffle letters until the result differs from the word itself. */
export function scrambleWord(word: string, rng: () => number = Math.random): string {
  const letters = word.split('');
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const shuffled = [...letters];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const result = shuffled.join('');
    if (result !== word) return result;
  }
  // Deterministic fallback: rotate by one (words here have no
  // repeated-letter rotation that reproduces the original).
  return word.slice(1) + word[0];
}

/** Pick `count` distinct words for one game. */
export function pickScrambleWords(
  count: number = SCRAMBLE_ROUNDS,
  rng: () => number = Math.random,
): ScrambleWord[] {
  const pool = [...SCRAMBLE_WORDS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function isScrambleCorrect(guess: string, word: string): boolean {
  return guess.trim().toLowerCase() === word.toLowerCase();
}

/** Wordle-style emoji row: one square per round, green = solved. */
export function scrambleEmojiRow(results: readonly boolean[]): string {
  return results.map((ok) => (ok ? '🟩' : '🟥')).join('');
}

export function scrambleShareText(results: readonly boolean[], lang: 'bn' | 'en'): string {
  const solved = results.filter(Boolean).length;
  const row = scrambleEmojiRow(results);
  if (lang === 'bn') {
    return `🔀 Eduvelto ওয়ার্ড স্ক্র্যাম্বল — ${solved}/${results.length}\n${row}\nআপনিও খেলুন: https://eduvelto.com/bn/games/word-scramble`;
  }
  return `🔀 Eduvelto Word Scramble — ${solved}/${results.length}\n${row}\nPlay: https://eduvelto.com/en/games/word-scramble`;
}

export const SCRAMBLE_BEST_KEY = 'eduvelto-games-word-scramble-best-v1';

export function loadScrambleBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    return Number(window.localStorage.getItem(SCRAMBLE_BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function recordScrambleBest(solved: number): number {
  const best = Math.max(loadScrambleBest(), solved);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SCRAMBLE_BEST_KEY, String(best));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
  return best;
}
