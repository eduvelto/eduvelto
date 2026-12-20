// Eduvelto — Smart Mistake Bank (Phase 5, 29 Nov 2026).
//
// Every question a student gets WRONG in a syllabus mock is
// auto-saved in the BROWSER's localStorage (key
// `eduvelto-mistake-bank-v1`) — zero Firestore reads, zero network,
// FOREVER-AUTO compliant: the bank works with no backend at all.
// The full question is stored (id, questionText, options,
// correctLetter, explanation) plus where it was missed (exam,
// subject, topic lives on the question itself), when it was last
// missed, and how many times it has been missed.
//
// Rules (owner order, Phase 5):
// - Only answered-WRONG questions are saved. A question the student
//   got right is never saved, and a skipped (unanswered) question
//   is not a wrong answer, so it is never saved either.
// - Re-missing a banked question bumps its miss count and refreshes
//   its timestamp; the original exam/subject it came from is kept.
// - The bank caps at 500 entries; the least-recently-missed entry
//   is dropped first, so localStorage never bloats.
// - Clearing the bank touches ONLY this key — nothing else.
// - Never touches Firestore. Storage is injectable so the logic is
//   unit-testable in a node environment with no window.

import type { MockQuestion } from './jobAdmissionPrep';

/** localStorage key for the mistake bank (v1). */
export const MISTAKE_BANK_KEY = 'eduvelto-mistake-bank-v1';

/** Hard cap so the bank can never bloat localStorage. */
export const MISTAKE_BANK_MAX_ENTRIES = 500;

export interface MistakeEntry {
  /** The full question, exactly as served by the mock. */
  question: MockQuestion;
  /** Exam slug it was missed in (e.g. 'bcs'). */
  exam: string;
  /** Subject it was missed in (the section mock's subject name). */
  subject: string;
  /** ISO timestamp of the latest miss. */
  missedAt: string;
  /** How many times this question has been missed. */
  missCount: number;
  /** Spaced-review strength 0-3 (optional; old entries = 0). */
  strength?: number;
  /** ISO time the item is next due for review (optional; absent = due now). */
  dueAt?: string;
}

/** Minimal storage surface — localStorage in the browser, a fake in tests. */
export type MistakeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): MistakeStorage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isMistakeEntry(value: unknown): value is MistakeEntry {
  if (!value || typeof value !== 'object') return false;
  const e = value as Record<string, unknown>;
  const q = e.question as Record<string, unknown> | null;
  if (!q || typeof q !== 'object') return false;
  if (typeof q.id !== 'string' || typeof q.questionText !== 'string') return false;
  if (!Array.isArray(q.options) || q.options.length < 2 || typeof q.correctLetter !== 'string') return false;
  // Options must be {letter, text} — a foreign/legacy shape would
  // render blank buttons in review, so drop those entries.
  if (!q.options.every((o) => o && typeof o === 'object'
    && typeof (o as Record<string, unknown>).letter === 'string'
    && typeof (o as Record<string, unknown>).text === 'string'
    && ((o as Record<string, unknown>).text as string).trim() !== '')) return false;
  if (!q.options.some((o) => (o as Record<string, unknown>).letter === q.correctLetter)) return false;
  if (typeof q.explanation !== 'string') return false;
  return (
    typeof e.exam === 'string' &&
    typeof e.subject === 'string' &&
    typeof e.missedAt === 'string' &&
    typeof e.missCount === 'number'
  );
}

function persistMistakeBank(entries: MistakeEntry[], storage: MistakeStorage | null): void {
  if (!storage) return;
  try {
    storage.setItem(MISTAKE_BANK_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full or unavailable — the bank is a bonus, never
    // allowed to break the mock. Fail silent.
  }
}

/** Load the bank (newest-missed last). Corrupt or foreign entries are dropped. */
export function loadMistakeBank(storage: MistakeStorage | null = defaultStorage()): MistakeEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(MISTAKE_BANK_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const clean: MistakeEntry[] = [];
    for (const e of parsed.filter(isMistakeEntry)) {
      if (seen.has(e.question.id)) continue;
      seen.add(e.question.id);
      clean.push({
        ...e,
        missCount: Math.max(1, Math.floor(e.missCount) || 1),
        strength: Math.min(3, Math.max(0, Math.floor(e.strength ?? 0) || 0)),
        dueAt: e.dueAt && !Number.isNaN(Date.parse(e.dueAt)) ? e.dueAt : undefined,
      });
    }
    // Newest-missed last: keep the LAST 500, not the oldest 500.
    return clean.slice(-MISTAKE_BANK_MAX_ENTRIES);
  } catch {
    return [];
  }
}

/** How many questions are banked (0 when storage is unavailable). */
export function mistakeBankCount(storage: MistakeStorage | null = defaultStorage()): number {
  return loadMistakeBank(storage).length;
}

/** Shared upsert: bump-or-push each question, newest-missed last, capped. */
function upsertMistakes(bank: MistakeEntry[], questions: MockQuestion[], now: string, exam = '', subject = ''): MistakeEntry[] {
  for (const q of questions) {
    const idx = bank.findIndex((e) => e.question.id === q.id);
    if (idx >= 0) {
      const [existing] = bank.splice(idx, 1);
      bank.push({ ...existing, question: q, missedAt: now, missCount: existing.missCount + 1, strength: 0, dueAt: now });
    } else {
      bank.push({ question: q, exam, subject, missedAt: now, missCount: 1 });
    }
  }
  return bank.length > MISTAKE_BANK_MAX_ENTRIES
    ? bank.slice(bank.length - MISTAKE_BANK_MAX_ENTRIES)
    : bank;
}

/**
 * Record an attempt's wrong answers into the bank. Only questions
 * the student answered AND got wrong are saved — right answers and
 * skipped questions are ignored. Returns the bank after saving.
 */
export function recordMistakes(
  questions: MockQuestion[],
  answers: Record<string, string>,
  exam: string,
  subject: string,
  storage: MistakeStorage | null = defaultStorage(),
): MistakeEntry[] {
  // No storage, no bank: nothing can be saved, so report nothing saved.
  if (!storage) return [];
  const wrong = questions.filter((q) => {
    const a = answers[q.id];
    return a !== undefined && a !== q.correctLetter;
  });
  if (wrong.length === 0) return loadMistakeBank(storage);
  const bank = loadMistakeBank(storage);
  const now = new Date().toISOString();
  const trimmed = upsertMistakes(bank, wrong, now, exam, subject);
  persistMistakeBank(trimmed, storage);
  return trimmed;
}

/**
 * Record questions that are ALREADY known to be wrong (e.g. a
 * game lesson that judged the answer itself) — no answers map
 * needed. Returns the bank after saving.
 */
export function recordMistakeQuestions(
  questions: MockQuestion[],
  exam: string,
  subject: string,
  storage: MistakeStorage | null = defaultStorage(),
): MistakeEntry[] {
  if (!storage) return [];
  if (questions.length === 0) return loadMistakeBank(storage);
  const bank = loadMistakeBank(storage);
  const now = new Date().toISOString();
  const trimmed = upsertMistakes(bank, questions, now, exam, subject);
  persistMistakeBank(trimmed, storage);
  return trimmed;
}

/** The bank's questions as a playable question set (same order as stored). */
export function mistakeBankQuestions(entries: MistakeEntry[]): MockQuestion[] {
  return entries.map((e) => e.question);
}

/** Clear ONLY the mistake bank. Nothing else in storage is touched. */
export function clearMistakeBank(storage: MistakeStorage | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(MISTAKE_BANK_KEY);
  } catch {
    // See persistMistakeBank — never break the page over the bank.
  }
}

/**
 * Review order (spaced repetition): most-missed first, then
 * oldest-missed first — the weakest items come back soonest.
 */
export function sortMistakesForReview(entries: MistakeEntry[]): MistakeEntry[] {
  return [...entries].sort(
    (a, b) => b.missCount - a.missCount || a.missedAt.localeCompare(b.missedAt),
  );
}
/**
 * Remove specific banked questions by their question id (e.g. a
 * mistake-review session removes every question the student now
 * answers correctly — that is spaced repetition working: a fixed
 * mistake leaves the bank, the rest stay for another round).
 * Returns the bank after removal.
 */
export function removeMistakes(
  questionIds: string[],
  storage: MistakeStorage | null = defaultStorage(),
): MistakeEntry[] {
  if (!storage) return [];
  const bank = loadMistakeBank(storage);
  const drop = new Set(questionIds);
  const kept = bank.filter((e) => !drop.has(e.question.id));
  persistMistakeBank(kept, storage);
  return kept;
}

/** Review intervals by new strength: 1, 3, 7 days; the next
    correct answer after the 7-day round graduates the item
    (strength 4). Graduating at 3 made the 7-day round unreachable. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7] as const;
export const REVIEW_GRADUATE_STRENGTH = 4;

/** True when an entry is due for spaced review now. */
export function isMistakeDue(entry: MistakeEntry, now: Date = new Date()): boolean {
  if (!entry.dueAt) return true;
  const t = Date.parse(entry.dueAt);
  return Number.isNaN(t) || t <= now.getTime();
}

/**
 * Record a spaced-review answer. Correct: strength +1 and the next
 * review is scheduled 1/3/7 days out; at strength 4 the item
 * graduates and leaves the bank. Wrong: strength resets to 0, due
 * again tomorrow, miss count bumped. Returns the updated entry, or
 * null when it graduated / was not found.
 */
export function scheduleMistakeReview(
  questionId: string,
  correct: boolean,
  now: Date = new Date(),
  storage: MistakeStorage | null = defaultStorage(),
): MistakeEntry | null {
  if (!storage) return null;
  const bank = loadMistakeBank(storage);
  const idx = bank.findIndex((e) => e.question.id === questionId);
  if (idx < 0) return null;
  const entry = bank[idx];
  if (correct) {
    const strength = (entry.strength ?? 0) + 1;
    if (strength >= REVIEW_GRADUATE_STRENGTH) {
      bank.splice(idx, 1);
      persistMistakeBank(bank, storage);
      return null;
    }
    const due = new Date(now.getTime() + REVIEW_INTERVAL_DAYS[strength - 1] * 86400000);
    const next = { ...entry, strength, dueAt: due.toISOString() };
    bank[idx] = next;
    persistMistakeBank(bank, storage);
    return next;
  }
  const due = new Date(now.getTime() + 86400000);
  const next = { ...entry, strength: 0, dueAt: due.toISOString(), missCount: entry.missCount + 1, missedAt: now.toISOString() };
  bank[idx] = next;
  persistMistakeBank(bank, storage);
  return next;
}
