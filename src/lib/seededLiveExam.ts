// Eduvelto — Date-Seeded Deterministic Live Model Test (Phase 6F,
// 29 Nov 2026).
//
// A "Live Model Test" runs every day at 21:00 and every Friday at
// 10:00 (Asia/Dhaka). There is NO backend, NO room, NO leaderboard:
// the paper is drawn from the VERIFIED pool only (the 208 published
// verified questions) by a seeded PRNG — seed = date + slot — so
// everyone who takes the paper on that date and slot gets the
// IDENTICAL paper, in the identical order. The paper is 30 questions
// at the official BCS pace (36 s/question = 18 minutes) with the
// verified BCS negative marking (−0.50). The result screen shows the
// score, the cut-mark comparison (cutMarks.ts — "not published"
// where no cut-mark was ever published) and saves mistakes to the
// Mistake Bank, exactly like a section mock.
//
// This is a DIFFERENT mechanism from the older Firestore-bundle
// national live exam (src/lib/liveExam.ts — scheduled owner
// announcements + published mock bundles + merit lists). That system
// stays as-is; this module is the zero-cost, zero-backend,
// verified-pool-only live paper the Phase 6 brief asked for.
//
// All date math is in Asia/Dhaka (the students' timezone), computed
// with Intl — never the device's local timezone, so a student abroad
// still gets the same slot and the same paper.

export type SeededLiveSlotKind = 'evening' | 'friday-morning';

/** One scheduled live slot. `dateKey` is the Dhaka calendar date
 *  (YYYY-MM-DD) the slot belongs to. */
export interface SeededLiveSlot {
  dateKey: string;
  kind: SeededLiveSlotKind;
  /** Dhaka clock time of the slot, 'HH:MM'. */
  timeDhaka: string;
  labelBn: string;
  labelEn: string;
}

/** Live paper: 30 questions at the official pace. */
export const SEEDED_LIVE_QUESTION_COUNT = 30;
/** 30 questions × 36 s = 18 minutes. */
export const SEEDED_LIVE_MINUTES = 18;
/** Verified BCS negative marking. */
export const SEEDED_LIVE_NEGATIVE_MARKING = 0.5;
/** Official BCS pace: 120 min / 200 Q. */
export const SEEDED_LIVE_PACE_SECONDS = 36;

/** mulberry32 — small deterministic PRNG (seeded shuffle below). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a string hash — turns the 'YYYY-MM-DD:slot' seed string
 *  into a 32-bit PRNG seed. */
export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** The PRNG seed for one slot's paper. */
export function seededLiveSeed(dateKey: string, kind: SeededLiveSlotKind): number {
  return fnv1a(`${dateKey}:${kind}`);
}

/** Seeded Fisher–Yates shuffle: same input + same seed → the same
 *  order, every time, on every device. Returns a NEW array. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const a = [...items];
  const rand = mulberry32(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Draw one slot's paper from the verified pools (one array per
 *  subject, in any order). The paper is the seeded shuffle of the
 *  whole pool, sliced to `count` — deterministic per slot. When the
 *  pool holds fewer than `count` questions the whole pool is the
 *  paper (never padded with unverified questions). */
export function drawSeededLivePaper<T>(
  pools: readonly (readonly T[])[],
  dateKey: string,
  kind: SeededLiveSlotKind,
  count: number = SEEDED_LIVE_QUESTION_COUNT,
): T[] {
  const all: T[] = [];
  for (const pool of pools) all.push(...pool);
  return seededShuffle(all, seededLiveSeed(dateKey, kind)).slice(0, count);
}

/** Dhaka calendar parts for a moment (Intl, Asia/Dhaka). `hour`
 *  is 0–23 (the '24' midnight quirk of hour12:false is normalised). */
export function dhakaParts(now: Date): {
  dateKey: string;
  /** 0 = Sunday … 5 = Friday … 6 = Saturday. */
  weekday: number;
  hour: number;
  minute: number;
} {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const p: Record<string, string> = {};
  for (const part of fmt.formatToParts(now)) p[part.type] = part.value;
  const hour = Number(p.hour) === 24 ? 0 : Number(p.hour);
  const weekdayMap: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  return {
    dateKey: `${p.year}-${p.month}-${p.day}`,
    weekday: weekdayMap[p.weekday] ?? -1,
    hour,
    minute: Number(p.minute),
  };
}

const WEEKDAY_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The next scheduled live slot strictly after `now` (Dhaka time).
 *  Slots: every day 21:00, plus Friday 10:00. The first candidate
 *  after now wins — today 10:00 (Friday only), today 21:00, then
 *  tomorrow 10:00 (Friday only), tomorrow 21:00, and so on. */
export function nextSeededLiveSlot(now: Date): SeededLiveSlot {
  const here = dhakaParts(now);
  const [y, m, d] = here.dateKey.split('-').map(Number);
  const nowMinutes = here.hour * 60 + here.minute;
  for (let offset = 0; offset < 8; offset++) {
    const day = new Date(Date.UTC(y, m - 1, d + offset, 12));
    const weekday = day.getUTCDay();
    const dateKey = day.toISOString().slice(0, 10);
    const dayBn = offset === 0 ? 'আজ' : offset === 1 ? 'আগামীকাল' : WEEKDAY_BN[weekday];
    const dayEn = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : WEEKDAY_EN[weekday];
    const candidates: { kind: SeededLiveSlotKind; minutes: number; timeDhaka: string; timeBn: string; timeEn: string }[] = [];
    if (weekday === 5) {
      candidates.push({ kind: 'friday-morning', minutes: 10 * 60, timeDhaka: '10:00', timeBn: 'সকাল ১০:০০', timeEn: '10:00 AM' });
    }
    candidates.push({ kind: 'evening', minutes: 21 * 60, timeDhaka: '21:00', timeBn: 'রাত ৯:০০', timeEn: '9:00 PM' });
    for (const c of candidates) {
      if (offset === 0 && c.minutes <= nowMinutes) continue;
      return {
        dateKey,
        kind: c.kind,
        timeDhaka: c.timeDhaka,
        labelBn: `${dayBn} ${c.timeBn}`,
        labelEn: `${dayEn} ${c.timeEn}`,
      };
    }
  }
  // Unreachable (a slot exists every day) — keeps the type honest.
  throw new Error('no live exam slot found within 8 days');
}
