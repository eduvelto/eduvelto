// Eduvelto — trafficStats + World Dictionary rules tests
// (30 Nov 2026, Dec-2 delivery integration).
//
// Covers the five new match blocks in firestore.rules:
// trafficStats (traffic monitoring §8) + dictionarySubmissions /
// dictionaryRevisions / dictionaryCustomEntries / dictionaryVocab
// (World Dictionary §5).
//
// trafficStats (one doc per day, YYYY-MM-DD):
// (t1) unauthenticated single-doc get succeeds (public aggregate).
// (t2) guest create fails; admin create with the exact key set and
//      a valid date id succeeds.
// (t3) admin create with a bad date id or an extra key fails.
// (t4) guest list fails; admin list succeeds.
// (t5) admin update with the exact key set succeeds.
// (t6) delete is denied (even admin).
//
// dictionarySubmissions:
// (s1) signed-in create with own uid + status 'pending' succeeds.
// (s2) create with another uid, with status != 'pending', or
//      unauthenticated fails.
// (s3) submitter read fails; moderator read/update succeed.
// (s4) delete is denied.
//
// dictionaryRevisions (append-only audit log):
// (r1) moderator create/read succeed; plain-user create fails.
// (r2) update and delete are denied (even moderator).
//
// dictionaryCustomEntries:
// (c1) moderator create/read/update succeed; guest read fails.
// (c2) delete is denied.
//
// dictionaryVocab:
// (v1) own read/write succeed; another user's doc fails; guest fails.
// (v2) delete is denied (even the owner — the rule is split
//      read/create/update precisely so `write` does not grant it).
//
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
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PROJECT_ID = 'eduvelto-rules-test-dictionary-traffic';

const RULES_PATH = resolve(__dirname, '../firestore.rules');
const RULES_TEXT = readFileSync(RULES_PATH, 'utf8');
const HAS_MATCH =
  RULES_TEXT.includes('match /trafficStats/{dateId}') &&
  RULES_TEXT.includes('match /dictionarySubmissions/{submissionId}') &&
  RULES_TEXT.includes('match /dictionaryRevisions/{revisionId}') &&
  RULES_TEXT.includes('match /dictionaryCustomEntries/{slug}') &&
  RULES_TEXT.includes('match /dictionaryVocab/{userId}');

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

describeOrSkip('trafficStats + dictionary rules (30 Nov 2026)', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: RULES_TEXT,
        host: EMULATOR_HOST,
        port: Number(EMULATOR_PORT),
      },
    });
    // Role docs so isAdmin()/isModerator() have roles to read.
    await asAdmin(async (db) => {
      await setDoc(doc(db, 'users', 'owner-uid'), { role: 'owner', isActive: true });
      await setDoc(doc(db, 'users', 'mod-uid'), { role: 'moderator', isActive: true });
      await setDoc(doc(db, 'users', 'user-1'), { role: 'student', isActive: true });
      await setDoc(doc(db, 'users', 'user-2'), { role: 'student', isActive: true });
    });
  }, 60000);

  afterAll(async () => {
    await env?.cleanup();
  });

  const guestDb = () =>
    env.unauthenticatedContext().firestore() as unknown as Firestore;
  const ownerDb = () =>
    env.authenticatedContext('owner-uid').firestore() as unknown as Firestore;
  const modDb = () =>
    env.authenticatedContext('mod-uid').firestore() as unknown as Firestore;
  const user1Db = () =>
    env.authenticatedContext('user-1').firestore() as unknown as Firestore;
  const user2Db = () =>
    env.authenticatedContext('user-2').firestore() as unknown as Firestore;

  const TS = (ms: number) => Timestamp.fromMillis(ms);
  const NOW = Date.UTC(2026, 10, 30, 6, 0, 0);

  const trafficDoc = {
    date: '2026-11-30',
    uniqueVisitors: 123,
    concurrentUsersEst: 5,
    degradationLevel: 'none',
    degradationSetAt: null,
    adminBrowserReads: 10,
    adminBrowserWrites: 2,
    adminBrowserDeletes: 0,
    updatedAt: TS(NOW),
  };

  it('t1: unauthenticated single-doc get succeeds (public aggregate)', async () => {
    await asAdmin(async (admin) => {
      await setDoc(doc(admin, 'trafficStats', '2026-11-30'), trafficDoc);
    });
    const db = guestDb();
    const snap = await assertSucceeds(getDoc(doc(db, 'trafficStats', '2026-11-30')));
    expect(snap.data()?.uniqueVisitors).toBe(123);
  });

  it('t2: guest create fails; admin create with the exact key set succeeds', async () => {
    const guest = guestDb();
    await assertFails(setDoc(doc(guest, 'trafficStats', '2026-11-29'), trafficDoc));
    const owner = ownerDb();
    await assertSucceeds(
      setDoc(doc(owner, 'trafficStats', '2026-11-29'), {
        ...trafficDoc,
        date: '2026-11-29',
      }),
    );
  });

  it('t3: admin create with a bad date id or an extra key fails', async () => {
    const owner = ownerDb();
    await assertFails(
      setDoc(doc(owner, 'trafficStats', '30-11-2026'), {
        ...trafficDoc,
        date: '30-11-2026',
      }),
    );
    await assertFails(
      setDoc(doc(owner, 'trafficStats', '2026-11-28'), {
        ...trafficDoc,
        date: '2026-11-28',
        note: 'hi',
      }),
    );
  });

  it('t4: guest list fails; admin list succeeds', async () => {
    const guest = guestDb();
    await assertFails(getDocs(collection(guest, 'trafficStats')));
    const owner = ownerDb();
    const snap = await assertSucceeds(getDocs(collection(owner, 'trafficStats')));
    expect(snap.docs.length).toBeGreaterThanOrEqual(2);
  });

  it('t5: admin update with the exact key set succeeds', async () => {
    const owner = ownerDb();
    await assertSucceeds(
      updateDoc(doc(owner, 'trafficStats', '2026-11-29'), {
        uniqueVisitors: 124,
        updatedAt: serverTimestamp(),
      }),
    );
    const after = await asAdmin((admin) => getDoc(doc(admin, 'trafficStats', '2026-11-29')));
    expect(after.data()?.uniqueVisitors).toBe(124);
  });

  it('t6: delete is denied (even admin)', async () => {
    const owner = ownerDb();
    await assertFails(deleteDoc(doc(owner, 'trafficStats', '2026-11-29')));
  });

  it('s1: signed-in create with own uid + status pending succeeds', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'dictionarySubmissions', 'sub-1'), {
        submitterUid: 'user-1',
        status: 'pending',
        word: 'testword',
        meaning: 'a test meaning',
        createdAt: TS(NOW),
      }),
    );
  });

  it('s2: create with another uid, wrong status, or unauthenticated fails', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(doc(db, 'dictionarySubmissions', 'sub-2'), {
        submitterUid: 'user-2',
        status: 'pending',
        word: 'otherword',
        createdAt: TS(NOW),
      }),
    );
    await assertFails(
      setDoc(doc(db, 'dictionarySubmissions', 'sub-3'), {
        submitterUid: 'user-1',
        status: 'approved',
        word: 'testword',
        createdAt: TS(NOW),
      }),
    );
    const guest = guestDb();
    await assertFails(
      setDoc(doc(guest, 'dictionarySubmissions', 'sub-4'), {
        submitterUid: 'user-1',
        status: 'pending',
        word: 'testword',
        createdAt: TS(NOW),
      }),
    );
  });

  it('s3: submitter read fails; moderator read/update succeed', async () => {
    const user1 = user1Db();
    await assertFails(getDoc(doc(user1, 'dictionarySubmissions', 'sub-1')));
    const mod = modDb();
    const snap = await assertSucceeds(getDoc(doc(mod, 'dictionarySubmissions', 'sub-1')));
    expect(snap.data()?.word).toBe('testword');
    await assertSucceeds(
      updateDoc(doc(mod, 'dictionarySubmissions', 'sub-1'), { status: 'reviewing' }),
    );
  });

  it('s4: submission delete is denied', async () => {
    const mod = modDb();
    await assertFails(deleteDoc(doc(mod, 'dictionarySubmissions', 'sub-1')));
  });

  it('r1: moderator create/read succeed; plain-user create fails', async () => {
    const mod = modDb();
    await assertSucceeds(
      setDoc(doc(mod, 'dictionaryRevisions', 'rev-1'), {
        submissionId: 'sub-1',
        action: 'approved',
        byUid: 'mod-uid',
        createdAt: TS(NOW),
      }),
    );
    const snap = await assertSucceeds(getDoc(doc(mod, 'dictionaryRevisions', 'rev-1')));
    expect(snap.data()?.action).toBe('approved');
    const user1 = user1Db();
    await assertFails(
      setDoc(doc(user1, 'dictionaryRevisions', 'rev-2'), {
        submissionId: 'sub-1',
        action: 'approved',
        byUid: 'user-1',
        createdAt: TS(NOW),
      }),
    );
  });

  it('r2: revision update and delete are denied (even moderator)', async () => {
    const mod = modDb();
    await assertFails(updateDoc(doc(mod, 'dictionaryRevisions', 'rev-1'), { action: 'rejected' }));
    await assertFails(deleteDoc(doc(mod, 'dictionaryRevisions', 'rev-1')));
  });

  it('c1: moderator create/read/update succeed; guest read fails', async () => {
    const mod = modDb();
    await assertSucceeds(
      setDoc(doc(mod, 'dictionaryCustomEntries', 'testword'), {
        word: 'testword',
        meaning: 'a test meaning',
        status: 'published',
        createdAt: TS(NOW),
      }),
    );
    const snap = await assertSucceeds(getDoc(doc(mod, 'dictionaryCustomEntries', 'testword')));
    expect(snap.data()?.status).toBe('published');
    await assertSucceeds(
      updateDoc(doc(mod, 'dictionaryCustomEntries', 'testword'), { status: 'draft' }),
    );
    const guest = guestDb();
    await assertFails(getDoc(doc(guest, 'dictionaryCustomEntries', 'testword')));
  });

  it('c2: custom-entry delete is denied', async () => {
    const mod = modDb();
    await assertFails(deleteDoc(doc(mod, 'dictionaryCustomEntries', 'testword')));
  });

  it('v1: own vocab read/write succeed; another user and guest fail', async () => {
    const user1 = user1Db();
    await assertSucceeds(
      setDoc(doc(user1, 'dictionaryVocab', 'user-1'), {
        lists: [{ name: 'default', words: ['the', 'be'] }],
        updatedAt: TS(NOW),
      }),
    );
    const snap = await assertSucceeds(getDoc(doc(user1, 'dictionaryVocab', 'user-1')));
    expect(snap.data()?.lists[0].words).toContain('the');
    await assertSucceeds(
      updateDoc(doc(user1, 'dictionaryVocab', 'user-1'), { updatedAt: serverTimestamp() }),
    );
    const user2 = user2Db();
    await assertFails(getDoc(doc(user2, 'dictionaryVocab', 'user-1')));
    await assertFails(
      setDoc(doc(user2, 'dictionaryVocab', 'user-1'), { lists: [], updatedAt: TS(NOW) }),
    );
    const guest = guestDb();
    await assertFails(getDoc(doc(guest, 'dictionaryVocab', 'user-1')));
  });

  it('v2: vocab delete is denied (even the owner)', async () => {
    const user1 = user1Db();
    await assertFails(deleteDoc(doc(user1, 'dictionaryVocab', 'user-1')));
  });

  it('v3: admin list succeeds (backup export); plain-user list fails', async () => {
    // The vocab rule is own-user-only for get/create/update, but a
    // bare collection list cannot satisfy uid() == userId — so list
    // is admin-only, or the owner's backup export could never read
    // the collection (BRT-01).
    const owner = ownerDb();
    const snap = await assertSucceeds(getDocs(collection(owner, 'dictionaryVocab')));
    expect(snap.docs.length).toBeGreaterThanOrEqual(1);
    const user1 = user1Db();
    await assertFails(getDocs(collection(user1, 'dictionaryVocab')));
  });
});
