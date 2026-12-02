// Games Hub daily streak — AI Mode code (2 Dec 2026, second link, turn 17).
//
// One visit per day grows the streak; a missed day resets it to 1.
// Pure date-string logic (toDateString), exactly as coded.

export const GAME_STREAK_KEY = 'eduvelto_game_streak';

export interface GameStreakData {
  lastDate: string;
  count: number;
}

export function emptyGameStreak(today: string): GameStreakData {
  return { lastDate: today, count: 1 };
}

/**
 * Advance the streak for a visit on `today` (a Date.toDateString()
 * value), with `yesterday` the previous day's toDateString():
 * same day → unchanged; yesterday → count + 1; any older date →
 * reset to 1. Returns the stored shape (always persisted by the
 * caller when it changes).
 */
export function updateGameStreak(
  data: GameStreakData | null,
  today: string,
  yesterday: string,
): GameStreakData {
  if (!data) return { lastDate: today, count: 1 };
  if (data.lastDate === today) return data;
  const count = data.lastDate === yesterday ? data.count + 1 : 1;
  return { lastDate: today, count };
}

export function loadGameStreak(): GameStreakData | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(GAME_STREAK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameStreakData>;
    if (typeof parsed.lastDate !== 'string' || typeof parsed.count !== 'number') return null;
    return { lastDate: parsed.lastDate, count: parsed.count };
  } catch {
    return null;
  }
}

export function saveGameStreak(data: GameStreakData): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(GAME_STREAK_KEY, JSON.stringify(data));
  } catch {
    // Storage full / private mode — the hub still works.
  }
}

export function gameStreakLabel(count: number, lang: 'bn' | 'en'): string {
  return lang === 'bn' ? `🔥 ${count} দিনের ধারাবাহিকতা` : `🔥 ${count} Day Streak`;
}
