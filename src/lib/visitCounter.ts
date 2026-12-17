// Eduvelto — free visitor counter (owner order 29 Nov 2026, 06:48).
//
// One write per unique visitor per day, nothing more. On a visitor's
// FIRST visit of the day (guarded by localStorage
// `eduvelto-visit-day`), add 1 to the single aggregate doc
// dailyStats/<YYYY-MM-DD> field `uniqueVisitors` (Firestore
// increment — creates the doc at 1 if missing, atomic under
// concurrency). Never a write per page view: the guard key stores
// the Dhaka date of the last counted visit, and a second load the
// same day does nothing.
//
// Bots: crawlers do not run the app's effects with a persistent
// localStorage, so they are not counted. No Cloudflare Web
// Analytics (that needs a dashboard token the owner would have to
// create).
//
// Doc shape: dailyStats/<YYYY-MM-DD> = { uniqueVisitors: number,
// updatedAt: timestamp }. The count is an aggregate number only —
// no PII, no per-visitor data. A single-doc read is public (the
// daily broadcast reads yesterday's count with one getDoc; the
// same doc is readable over plain REST); list is admin-only.
//
// The day is the DHAKA date (Asia/Dhaka, UTC+6, no DST) — the
// broadcast reports "yesterday" in the owner's timezone.

import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { recordReads, recordWrites } from './usage';
import { db } from '../firebase';

export const DAILY_STATS_COLLECTION = 'dailyStats';
export const VISIT_DAY_KEY = 'eduvelto-visit-day';

/** Minimal key/value store (localStorage shape) — the guard takes
 *  one so tests can pass an in-memory store. */
export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function visitStorage(): StringStorage | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Private mode / SSR — no guard persistence.
  }
  return null;
}

/** Dhaka date key (YYYY-MM-DD) for a given instant. */
export function dhakaDateKey(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

/** Dhaka date key N days ago (N=1 is yesterday). Computed from the
 *  Dhaka calendar date, so the UTC+6 offset never leaks a day. */
export function dateKeyDaysAgo(days: number, now: Date = new Date()): string {
  const [y, m, d] = dhakaDateKey(now).split('-').map(Number);
  const utc = Date.UTC(y, m - 1, d) - days * 86400000;
  const dt = new Date(utc);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function yesterdayDateKey(now: Date = new Date()): string {
  return dateKeyDaysAgo(1, now);
}

/** Pure guard: count this visit only if the stored day is not today. */
export function shouldCountVisit(storedDay: string | null, today: string): boolean {
  return storedDay !== today;
}

export type RecordDailyVisitResult =
  | { counted: true }
  | { counted: false; reason: 'already-counted' | 'unavailable' };

/** Count one unique visitor for today (Dhaka date). The guard is
 *  written AFTER the Firestore write succeeds, so a failed write
 *  retries on the next load instead of losing the visit. */
export async function recordDailyVisit(
  firestoreDb: Firestore | null = db,
  store: StringStorage | null = visitStorage(),
  now: Date = new Date(),
): Promise<RecordDailyVisitResult> {
  const today = dhakaDateKey(now);
  if (!firestoreDb || !store) return { counted: false, reason: 'unavailable' };
  let stored: string | null = null;
  try {
    stored = store.getItem(VISIT_DAY_KEY);
  } catch {
    return { counted: false, reason: 'unavailable' };
  }
  if (!shouldCountVisit(stored, today)) return { counted: false, reason: 'already-counted' };
  try {
    // Bounded wait (PageSpeed batch 3): a Write channel that
    // times out must not hang the caller or invite app-level
    // retries — one attempt, then 'unavailable' and the guard
    // stays unset so the NEXT page load retries once.
    await Promise.race([
      setDoc(
        doc(firestoreDb, DAILY_STATS_COLLECTION, today),
        { uniqueVisitors: increment(1), updatedAt: serverTimestamp() },
        { merge: true },
      ),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('firestore-timeout')), 4000),
      ),
    ]);
    recordWrites(1); // this browser's known-minimum counter (usage.ts)
  } catch {
    return { counted: false, reason: 'unavailable' };
  }
  try {
    store.setItem(VISIT_DAY_KEY, today);
  } catch {
    // The write landed; the guard just won't persist (private mode).
  }
  return { counted: true };
}

/** Single-doc read of one day's unique-visitor count. Null when the
 *  doc does not exist yet (no visitors that day), the db is missing,
 *  or the read fails. This is the helper the daily broadcast uses
 *  for yesterday's count — one read, no list, no auth needed (the
 *  doc's get rule is public). */
export async function getDailyUniqueVisitors(
  dateKey: string,
  firestoreDb: Firestore | null = db,
): Promise<number | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await getDoc(doc(firestoreDb, DAILY_STATS_COLLECTION, dateKey));
    recordReads(1);
    if (!snap.exists()) return null;
    const n = snap.data()?.uniqueVisitors;
    return typeof n === 'number' ? n : null;
  } catch {
    return null;
  }
}

export async function getYesterdayUniqueVisitors(
  firestoreDb: Firestore | null = db,
  now: Date = new Date(),
): Promise<number | null> {
  return getDailyUniqueVisitors(yesterdayDateKey(now), firestoreDb);
}

export async function getTodayUniqueVisitors(
  firestoreDb: Firestore | null = db,
  now: Date = new Date(),
): Promise<number | null> {
  return getDailyUniqueVisitors(dhakaDateKey(now), firestoreDb);
}

export interface VisitorDay { date: string; visitors: number }

/** Real visitor history for Admin Analytics (14 Dec 2026): the last
 *  `days` dailyStats docs, oldest first. Admin-only list (rules);
 *  reads = docs returned (data starts 29 Nov 2026, so early periods
 *  are partial and the UI must say so). Null on failure — never []. */
export async function getVisitorHistory(
  firestoreDb: Firestore | null = db,
  days = 30,
): Promise<VisitorDay[] | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await getDocs(
      query(collection(firestoreDb, DAILY_STATS_COLLECTION), orderBy(documentId(), 'desc'), limit(days)),
    );
    recordReads(snap.docs.length);
    return snap.docs
      .map((d) => ({ date: d.id, visitors: typeof d.data()?.uniqueVisitors === 'number' ? d.data().uniqueVisitors : 0 }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return null;
  }
}
