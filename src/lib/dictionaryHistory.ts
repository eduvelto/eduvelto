// Eduvelto — Word History (local lookup history, Master Spec).
//
// The words a visitor looked up on THIS device, newest first.
// Local only (localStorage) — no account, no server, no tracking.
// The page offers a clear-history button; nothing is ever uploaded.

export interface HistoryEntry {
  word: string;
  /** ISO date-time of the lookup. */
  at: string;
}

export const WORD_HISTORY_KEY = 'eduvelto-dict-history-v1';
export const WORD_HISTORY_MAX = 100;

/** Record a lookup (newest first, de-duplicated, capped at 100). Pure. */
export function recordHistoryEntry(
  history: readonly HistoryEntry[],
  word: string,
  at = new Date().toISOString(),
): HistoryEntry[] {
  const w = word.trim().toLowerCase();
  if (!w) return [...history];
  const rest = history.filter((h) => h.word.toLowerCase() !== w);
  return [{ word: w, at }, ...rest].slice(0, WORD_HISTORY_MAX);
}

export function loadWordHistory(): HistoryEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(WORD_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWordHistory(history: readonly HistoryEntry[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(WORD_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Storage unavailable — history simply does not persist.
  }
}

export function clearWordHistory(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(WORD_HISTORY_KEY);
    }
  } catch {
    // Nothing to do — the key is already gone or storage is unavailable.
  }
}
