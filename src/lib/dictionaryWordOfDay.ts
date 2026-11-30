// Eduvelto — Word of the Day (Master Spec).
//
// Deterministic: the day's word is picked from the live pool by the
// calendar date alone, so every visitor sees the same word on the same
// day and the archive (yesterday, last week) is reproducible without
// any server state. Pure functions — the page resolves the index to a
// word via the entry loader.
//
// VERIFIED ONLY (owner brief §8, 30 Nov 2026): the day's word comes
// ONLY from the 100 human-verified words (VERIFIED_WORDS) — never
// from the 900 unreviewed AI drafts. The hash is unchanged, so the
// selection stays deterministic per date; only the pool changed.

import { VERIFIED_WORDS } from './dictionaryWorld';

/** Days since the epoch 2026-11-30 (the dictionary launch day). */
export function dayNumberFor(date: Date): number {
  const epoch = Date.UTC(2026, 10, 30);
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((day - epoch) / 86_400_000);
}

/** Deterministic pool index for a day number (multiplicative hash, so
 *  consecutive days do not walk the pool in file order). */
export function wordOfDayIndex(dayNumber: number, poolSize: number): number {
  if (poolSize <= 0) return 0;
  const hashed = (Math.imul(dayNumber + 1, 2654435761) >>> 0) % poolSize;
  return hashed;
}

/** Pool index for a calendar date (defaults to today). */
export function wordOfDayIndexForDate(date: Date, poolSize: number): number {
  return wordOfDayIndex(dayNumberFor(date), poolSize);
}

/** The day's word, picked ONLY from the 100 verified words. Every
 *  visitor sees the same verified word on the same day; the pool is
 *  the sorted VERIFIED_WORDS list, so the result is deterministic. */
export function verifiedWordOfDayForDate(date: Date): string {
  return VERIFIED_WORDS[wordOfDayIndexForDate(date, VERIFIED_WORDS.length)];
}

/** ISO date (YYYY-MM-DD) for a day offset from today (0 = today). */
export function isoDateForOffset(offsetDays: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
