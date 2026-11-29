// Eduvelto — dailyStats rules tests (owner order 29 Nov 2026,
// 06:48; free visitor counter).
//
// Covers the dailyStats match in firestore.rules (one doc per day,
// {uniqueVisitors, updatedAt}):
// (d1) unauthenticated create at exactly 1 succeeds.
// (d2) create at 2, with a bad date id, or with an extra key fails.
// (d3) unauthenticated update of exactly +1 succeeds.
// (d4) update of +2, or an update that does not add 1, fails.
// (d5) unauthenticated single-doc get succeeds (public aggregate).
// (d6) unauthenticated list fails; admin list succeeds.
// (d7) recordDailyVisit counts once per browser per day and the
//      doc increments (guard + increment, via the lib).
// (d8) delete is denied.
// Run with `npm run test:rules`.
import { describe, it, beforeAll, afterAll, expect } from 'vitest';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { recordDailyVisit } from '../src/lib/visitCounter';

const PROJECT_ID = 'eduvelto-rules-test-daily-stats';

const RULES_PATH = resolve(__dirname, '../firestore.rules');
const RULES_TEXT = readFileSync(RULES_PATH, 'utf8');
const HAS_MATCH = RULES_TEXT.includes('match /dailyStats/{dateId}');

const describeOrSkip = HAS_MATCH ? describe : describe.skip;

let env: RulesTestEnvironment;

const [EMULATOR_HOST, EMULATOR_PORT] = (
  process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'
).split(':');

async function asAdmin<T>(fn: (db: Firestore) => Promise<T>): Promise<T> {
  let out!: T;
  await env.withSecurityRulesDisabled(async (ctx) => {
    out = await fn(ctx.firestore() as unknown as Firestore);
  });
  return out;
}

function memStore(): { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void } {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v);
    },
  };
}

describeOrSkip('dailyStats rules (free visitor counter)', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: RULES_TEXT,
        host: EMULATOR_HOST,
        port: Number(EMULATOR_PORT),
      },
    });
    // Owner user doc so the admin-list check (d6) has a role to read.
    await asAdmin(async (db) => {
      await setDoc(doc(db, 'users', 'owner-uid'), { role: 'owner', isActive: true });
    });
  }, 60000);

  afterAll(async () => {
    await env?.cleanup();
  });

  const guestDb = () =>
    env.unauthenticatedContext().firestore() as unknown as Firestore;
  const ownerDb = () =>
    env.authenticatedContext('owner-uid').firestore() as unknown as Firestore;

  const TS = (ms: number) => Timestamp.fromMillis(ms);
  const NOW = Date.UTC(2026, 10, 29, 6, 0, 0);

  it('d1: unauthenticated create at exactly 1 succeeds', async () => {
    const db = guestDb();
    await assertSucceeds(
      setDoc(doc(db, 'dailyStats', '2026-11-29'), {
        uniqueVisitors: 1,
        updatedAt: TS(NOW),
      }),
    );
  });

  it('d2: create at 2, with a bad date id, or with an extra key fails', async () => {
    const db = guestDb();
    await assertFails(
      setDoc(doc(db, 'dailyStats', '2026-11-30'), {
        uniqueVisitors: 2,
        updatedAt: TS(NOW),
      }),
    );
    await assertFails(
      setDoc(doc(db, 'dailyStats', '29-11-2026'), {
        uniqueVisitors: 1,
        updatedAt: TS(NOW),
      }),
    );
    await assertFails(
      setDoc(doc(db, 'dailyStats', '2026-12-01'), {
        uniqueVisitors: 1,
        updatedAt: TS(NOW),
        note: 'hi',
      }),
    );
  });

  it('d3: unauthenticated update of exactly +1 succeeds', async () => {
    const db = guestDb();
    await asAdmin(async (admin) => {
      await setDoc(doc(admin, 'dailyStats', '2026-11-28'), {
        uniqueVisitors: 5,
        updatedAt: TS(NOW),
      });
    });
    await assertSucceeds(
      updateDoc(doc(db, 'dailyStats', '2026-11-28'), {
        uniqueVisitors: increment(1),
        updatedAt: serverTimestamp(),
      }),
    );
    const after = await asAdmin((admin) => getDoc(doc(admin, 'dailyStats', '2026-11-28')));
    expect(after.data()?.uniqueVisitors).toBe(6);
  });

  it('d4: update of +2, or an update that does not add 1, fails', async () => {
    const db = guestDb();
    await assertFails(
      updateDoc(doc(db, 'dailyStats', '2026-11-28'), {
        uniqueVisitors: increment(2),
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      updateDoc(doc(db, 'dailyStats', '2026-11-28'), {
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it('d5: unauthenticated single-doc get succeeds (public aggregate)', async () => {
    const db = guestDb();
    const snap = await assertSucceeds(getDoc(doc(db, 'dailyStats', '2026-11-28')));
    expect(snap.data()?.uniqueVisitors).toBe(6);
  });

  it('d6: unauthenticated list fails; admin list succeeds', async () => {
    const guest = guestDb();
    await assertFails(getDocs(collection(guest, 'dailyStats')));
    const owner = ownerDb();
    const snap = await assertSucceeds(getDocs(collection(owner, 'dailyStats')));
    expect(snap.docs.length).toBeGreaterThanOrEqual(2);
  });

  it('d7: recordDailyVisit counts once per browser per day', async () => {
    const db = guestDb();
    const storeA = memStore();
    const first = await recordDailyVisit(db, storeA, new Date('2026-11-29T12:00:00Z'));
    expect(first).toEqual({ counted: true });
    const docAfterFirst = await asAdmin((admin) =>
      getDoc(doc(admin, 'dailyStats', '2026-11-29')),
    );
    // d1 created the 2026-11-29 doc at 1; this visit makes it 2.
    expect(docAfterFirst.data()?.uniqueVisitors).toBe(2);
    const second = await recordDailyVisit(db, storeA, new Date('2026-11-29T15:00:00Z'));
    expect(second).toEqual({ counted: false, reason: 'already-counted' });
    // A second browser (fresh guard) counts once more.
    const storeB = memStore();
    const third = await recordDailyVisit(db, storeB, new Date('2026-11-29T16:00:00Z'));
    expect(third).toEqual({ counted: true });
    const docAfterThird = await asAdmin((admin) =>
      getDoc(doc(admin, 'dailyStats', '2026-11-29')),
    );
    expect(docAfterThird.data()?.uniqueVisitors).toBe(3);
  });

  it('d8: delete is denied', async () => {
    const db = guestDb();
    await assertFails(deleteDoc(doc(db, 'dailyStats', '2026-11-29')));
  });
});
