/**
 * Reading Time Calculator — pure logic (depth-5, 17 Dec 2026).
 * Extracted from the tool UI so the maths is testable: the UI's old
 * formatter never showed hours (a 90-minute text read "90 min 0 sec")
 * and always used English unit words, even in Bangla.
 * Pure functions only: no network, no storage, no DOM.
 */
import { toBanglaDigits } from './banglaDigits';

export interface ReadingEstimate {
  words: number;
  wpm: number;
  /** Reading time at the chosen speed, in seconds (rounded). */
  readingSeconds: number;
  /** Speaking-aloud time at 140 wpm, in seconds (rounded). */
  speakingSeconds: number;
  /** Rough A4 pages at 500 words per page. */
  pages: number;
}

export const SPEAKING_WPM = 140;
export const WORDS_PER_A4_PAGE = 500;

export function estimateReading(words: number, wpm: number): ReadingEstimate {
  if (!Number.isInteger(words) || words < 0) throw new Error('Word count must be 0 or more');
  if (!Number.isFinite(wpm) || wpm < 30 || wpm > 2000) {
    throw new Error('Reading speed must be between 30 and 2000 words per minute');
  }
  return {
    words,
    wpm,
    readingSeconds: Math.round((words / wpm) * 60),
    speakingSeconds: Math.round((words / SPEAKING_WPM) * 60),
    pages: words / WORDS_PER_A4_PAGE,
  };
}

/** "1 h 5 min" / "৫ মিনিট ৩০ সেকেন্ড" — hours shown when present. */
export function formatReadingDuration(totalSeconds: number, lang: 'bn' | 'en'): string {
  const s = Number.isFinite(totalSeconds) ? Math.max(0, Math.round(totalSeconds)) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const parts: string[] = [];
  if (h > 0) parts.push(lang === 'bn' ? `${num(h)} ঘণ্টা` : `${h} h`);
  if (m > 0 || h > 0) parts.push(lang === 'bn' ? `${num(m)} মিনিট` : `${m} min`);
  if (sec > 0 || parts.length === 0) parts.push(lang === 'bn' ? `${num(sec)} সেকেন্ড` : `${sec} sec`);
  return parts.join(' ');
}
