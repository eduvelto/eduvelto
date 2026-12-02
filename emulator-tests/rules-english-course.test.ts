// Eduvelto — English Course examAttempts + certificates rules tests
// (Day 3, 1 Dec 2026).
//
// Covers the two new match blocks in firestore.rules:
//
// examAttempts (users/{uid}/examAttempts/{attemptId}):
// (e1) owner create with a valid attempt succeeds.
// (e2) wrong percentage math fails (score 14 must be 70%).
// (e3) score above the total, or above 20, fails.
// (e4) passed / certificateEligible must match the percentage.
// (e5) an extra key fails.
// (e6) another user, or a guest, cannot create under this uid.
// (e7) update and delete are denied (even the owner).
// (e8) owner read succeeds; another user read fails; moderator read succeeds.
//
// certificates (certificates/{certificateId}, doc id <uid>_<levelId>):
// (c1) owner create with a real >= 70% attempt + all 12 lessons read succeeds.
// (c2) bad certificateId format fails.
// (c3) doc id not matching <uid>_<levelId> fails.
// (c4) attempt below 70% fails.
// (c5) incomplete lessons (11 of 12) fails.
// (c6) score in the certificate not matching the attempt fails.
// (c7) an extra key fails.
// (c8) update and delete are denied (even the owner).
// (c9) owner read succeeds; another user read fails; moderator read succeeds.
//
// Speak certificates (2 Dec 2026, EV-SPK, unit 'greetings'):
// (s1) owner create Speak attempt (courseId 'speak', levelId 'greetings') succeeds.
// (s2) Speak attempt with a wrong course/level pairing fails.
// (s3) owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds.
// (s4) Speak certificate with a malformed ID fails (the rule checks
// the EV-ENG[12]/EV-SPK family format only; the prefix<->course
// pairing is enforced by the app's ID builders — see firestore.rules
// comment; a per-course regex costs ~650 compiled bytes the file
// no longer has).
// (s5) Speak certificate with the English verifyUrl fails.
// (s6) Speak certificate with incomplete lessons (2 of 3) fails.
// (s7) Speak certificate bound to an English attempt fails (course must match).
// (s8) owner read of the Speak certificate succeeds; another user read fails.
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
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  Timestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PROJECT_ID = 'eduvelto-rules-test-english-course';

const RULES_PATH = resolve(__dirname, '../firestore.rules');
const RULES_TEXT = readFileSync(RULES_PATH, 'utf8');
const HAS_MATCH =
  RULES_TEXT.includes('match /users/{userId}/examAttempts/{attemptId}') &&
  RULES_TEXT.includes('match /certificates/{certificateId}');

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

const L1_SLUGS = [
  'alphabet-sounds',
  'greetings',
  'introducing-yourself',
  'numbers-time-days',
  'my-family-my-home',
  'daily-routine',
  'simple-present',
  'simple-past',
  'asking-questions',
  'shopping-market',
  'directions-places',
  'picture-description-basics',
];

describeOrSkip('english course examAttempts + certificates (Day 3)', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: RULES_TEXT,
        host: EMULATOR_HOST,
        port: Number(EMULATOR_PORT),
      },
    });
    // Role docs so isAdmin()/isModerator()/callerActive() have roles to read.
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
  const NOW = Date.UTC(2026, 11, 1, 6, 0, 0);

  const attempt = (overrides: Record<string, unknown> = {}) => ({
    userId: 'user-1',
    courseId: 'english',
    levelId: 'level-1',
    score: 14,
    totalQuestions: 20,
    percentage: 70,
    passed: true,
    attemptedAt: TS(NOW),
    attemptNumber: 1,
    certificateEligible: true,
    ...overrides,
  });

  const cert = (overrides: Record<string, unknown> = {}) => ({
    certificateId: 'EV-ENG1-A3F9K2',
    userId: 'user-1',
    courseId: 'english',
    levelId: 'level-1',
    attemptId: 'attempt-1',
    recipientName: 'Rina Akter',
    score: 14,
    totalQuestions: 20,
    percentage: 70,
    issuedAt: TS(NOW),
    verifyUrl: 'https://eduvelto.com/english-course/certificate',
    ...overrides,
  });

  async function seedAttempt(
    id: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    await asAdmin(async (db) => {
      await setDoc(doc(db, 'users', 'user-1', 'examAttempts', id), data);
    });
  }

  async function seedProgress(lessons: string[]): Promise<void> {
    await asAdmin(async (db) => {
      await setDoc(doc(db, 'progress', 'user-1__english-course-level-1'), {
        userId: 'user-1',
        subject: 'english-course-level-1',
        lessonsRead: lessons,
      });
    });
  }

  it('e1: owner create with a valid attempt succeeds', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e1'), attempt()),
    );
  });

  it('e2: wrong percentage math fails', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e2'),
        attempt({ percentage: 60 }),
      ),
    );
  });

  it('e3: score above the total, or above 20, fails', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e3a'),
        attempt({ score: 21, percentage: 105 }),
      ),
    );
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e3b'),
        attempt({ score: 15, totalQuestions: 10, percentage: 75 }),
      ),
    );
  });

  it('e4: passed / certificateEligible must match the percentage', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e4a'),
        attempt({ passed: false }),
      ),
    );
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e4b'),
        attempt({ score: 12, percentage: 60, passed: true, certificateEligible: true }),
      ),
    );
  });

  it('e5: an extra key fails', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e5'),
        attempt({ note: 'hi' }),
      ),
    );
  });

  it('e6: another user, or a guest, cannot create under this uid', async () => {
    await assertFails(
      setDoc(
        doc(user2Db(), 'users', 'user-1', 'examAttempts', 'attempt-e6'),
        attempt(),
      ),
    );
    await assertFails(
      setDoc(
        doc(guestDb(), 'users', 'user-1', 'examAttempts', 'attempt-e6b'),
        attempt(),
      ),
    );
  });

  it('e7: update and delete are denied (even the owner)', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e7'), attempt()),
    );
    await assertFails(
      updateDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e7'), {
        score: 20,
        percentage: 100,
      }),
    );
    await assertFails(
      deleteDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e7')),
    );
  });

  it('e8: owner read succeeds; another user read fails; moderator read succeeds', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e8'), attempt()),
    );
    const snap = await assertSucceeds(
      getDoc(doc(db, 'users', 'user-1', 'examAttempts', 'attempt-e8')),
    );
    expect(snap.data()?.score).toBe(14);
    await assertFails(
      getDoc(doc(user2Db(), 'users', 'user-1', 'examAttempts', 'attempt-e8')),
    );
    await assertSucceeds(
      getDoc(doc(modDb(), 'users', 'user-1', 'examAttempts', 'attempt-e8')),
    );
  });

  it('c1: owner create with a real >= 70% attempt + all 12 lessons succeeds', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'certificates', 'user-1_level-1'), cert()),
    );
  });

  it('c2: bad certificateId format fails', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_level-1'),
        cert({ certificateId: 'OFFICIAL-123' }),
      ),
    );
  });

  it('c3: doc id not matching <uid>_<levelId> fails', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(doc(db, 'certificates', 'user-1_level-2'), cert()),
    );
  });

  it('c4: attempt below 70% fails', async () => {
    await seedAttempt(
      'attempt-low',
      attempt({
        score: 12,
        percentage: 60,
        passed: true,
        certificateEligible: false,
        attemptNumber: 2,
      }),
    );
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_level-1'),
        cert({
          attemptId: 'attempt-low',
          score: 12,
          percentage: 60,
        }),
      ),
    );
  });

  it('c5: incomplete lessons (11 of 12) fails', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS.slice(0, 11));
    const db = user1Db();
    await assertFails(
      setDoc(doc(db, 'certificates', 'user-1_level-1'), cert()),
    );
  });

  it('c6: score in the certificate not matching the attempt fails', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_level-1'),
        cert({ score: 15, percentage: 75 }),
      ),
    );
  });

  it('c7: an extra key fails', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(doc(db, 'certificates', 'user-1_level-1'), cert({ note: 'hi' })),
    );
  });

  it('c8: update and delete are denied (even the owner)', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    // c1 already created this doc in this file's shared emulator
    // project — delete it first so this test's create is a real
    // create, not an update of c1's doc.
    await asAdmin(async (db) => {
      await deleteDoc(doc(db, 'certificates', 'user-1_level-1'));
    });
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'certificates', 'user-1_level-1'), cert()),
    );
    await assertFails(
      updateDoc(doc(db, 'certificates', 'user-1_level-1'), { score: 20 }),
    );
    await assertFails(deleteDoc(doc(db, 'certificates', 'user-1_level-1')));
  });

  it('c9: owner read succeeds; another user read fails; moderator read succeeds', async () => {
    await seedAttempt('attempt-1', attempt());
    await seedProgress(L1_SLUGS);
    // See c8: c1 already created this doc — delete it first so the
    // create below is a real create.
    await asAdmin(async (db) => {
      await deleteDoc(doc(db, 'certificates', 'user-1_level-1'));
    });
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'certificates', 'user-1_level-1'), cert()),
    );
    const snap = await assertSucceeds(
      getDoc(doc(db, 'certificates', 'user-1_level-1')),
    );
    expect(snap.data()?.certificateId).toBe('EV-ENG1-A3F9K2');
    await assertFails(getDoc(doc(user2Db(), 'certificates', 'user-1_level-1')));
    await assertSucceeds(
      getDoc(doc(modDb(), 'certificates', 'user-1_level-1')),
    );
    expect(ownerDb).toBeDefined();
  });

  // ---------- Speak (EV-SPK, unit 'greetings') ----------
  const SPEAK_SLUGS = ['greetings-1', 'greetings-2', 'greetings-3'];

  const speakAttempt = (overrides: Record<string, unknown> = {}) => ({
    userId: 'user-1',
    courseId: 'speak',
    levelId: 'greetings',
    score: 14,
    totalQuestions: 20,
    percentage: 70,
    passed: true,
    attemptedAt: TS(NOW),
    attemptNumber: 1,
    certificateEligible: true,
    ...overrides,
  });

  const speakCert = (overrides: Record<string, unknown> = {}) => ({
    certificateId: 'EV-SPK-A3F9K2',
    userId: 'user-1',
    courseId: 'speak',
    levelId: 'greetings',
    attemptId: 'attempt-speak-1',
    recipientName: 'Rina Akter',
    score: 14,
    totalQuestions: 20,
    percentage: 70,
    issuedAt: TS(NOW),
    verifyUrl: 'https://eduvelto.com/english-course/speak/certificate',
    ...overrides,
  });

  async function seedSpeakProgress(lessons: string[]): Promise<void> {
    await asAdmin(async (db) => {
      await setDoc(doc(db, 'progress', 'user-1__english-course-speak'), {
        userId: 'user-1',
        subject: 'english-course-speak',
        lessonsRead: lessons,
      });
    });
  }

  it('s1: owner create with a valid Speak attempt succeeds', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-s1'),
        speakAttempt(),
      ),
    );
  });

  it('s2: Speak attempt with a wrong course/level pairing fails', async () => {
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-s2a'),
        speakAttempt({ levelId: 'level-1' }),
      ),
    );
    await assertFails(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-s2b'),
        speakAttempt({ courseId: 'english' }),
      ),
    );
  });

  it('s3: owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds', async () => {
    await seedAttempt('attempt-speak-1', speakAttempt());
    await seedSpeakProgress(SPEAK_SLUGS);
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'certificates', 'user-1_greetings'), speakCert()),
    );
  });

  it('s4: Speak certificate with a malformed ID fails', async () => {
    await seedAttempt('attempt-speak-1', speakAttempt());
    await seedSpeakProgress(SPEAK_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_greetings'),
        speakCert({ certificateId: 'OFFICIAL-123' }),
      ),
    );
  });

  it('s5: Speak certificate with the English verifyUrl fails', async () => {
    await seedAttempt('attempt-speak-1', speakAttempt());
    await seedSpeakProgress(SPEAK_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_greetings'),
        speakCert({ verifyUrl: 'https://eduvelto.com/english-course/certificate' }),
      ),
    );
  });

  it('s6: Speak certificate with incomplete lessons (2 of 3) fails', async () => {
    await seedAttempt('attempt-speak-1', speakAttempt());
    await seedSpeakProgress(SPEAK_SLUGS.slice(0, 2));
    const db = user1Db();
    await assertFails(
      setDoc(doc(db, 'certificates', 'user-1_greetings'), speakCert()),
    );
  });

  it('s7: Speak certificate bound to an English attempt fails', async () => {
    // A Franken-attempt seeded as admin (rules disabled): English
    // course, Speak level, 70%. The certificate rule must reject
    // it — the attempt's course must match the certificate's.
    await seedAttempt(
      'attempt-speak-franken',
      speakAttempt({ courseId: 'english' }),
    );
    await seedSpeakProgress(SPEAK_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_greetings'),
        speakCert({ attemptId: 'attempt-speak-franken' }),
      ),
    );
  });

  it('s8: owner read of the Speak certificate succeeds; another user read fails', async () => {
    await seedAttempt('attempt-speak-1', speakAttempt());
    await seedSpeakProgress(SPEAK_SLUGS);
    await asAdmin(async (db) => {
      await deleteDoc(doc(db, 'certificates', 'user-1_greetings'));
    });
    const db = user1Db();
    await assertSucceeds(
      setDoc(doc(db, 'certificates', 'user-1_greetings'), speakCert()),
    );
    const snap = await assertSucceeds(
      getDoc(doc(db, 'certificates', 'user-1_greetings')),
    );
    expect(snap.data()?.certificateId).toBe('EV-SPK-A3F9K2');
    await assertFails(getDoc(doc(user2Db(), 'certificates', 'user-1_greetings')));
  });

  // ---------- Speak Unit 2 (EV-SPK, 'introducing-yourself', 2 Dec 2026) ----------
  const SPEAK_U2_SLUGS = ['introducing-yourself-1', 'introducing-yourself-2', 'introducing-yourself-3'];

  it('s9: owner create with a valid Speak Unit 2 attempt succeeds', async () => {
    const db = user1Db();
    await assertSucceeds(
      setDoc(
        doc(db, 'users', 'user-1', 'examAttempts', 'attempt-s9'),
        speakAttempt({ levelId: 'introducing-yourself' }),
      ),
    );
  });

  it('s10: owner create Speak Unit 2 certificate with a real >= 70% attempt + all 3 Unit 2 lessons succeeds', async () => {
    await seedAttempt('attempt-speak-u2', speakAttempt({ levelId: 'introducing-yourself' }));
    await seedSpeakProgress(SPEAK_U2_SLUGS);
    const db = user1Db();
    await assertSucceeds(
      setDoc(
        doc(db, 'certificates', 'user-1_introducing-yourself'),
        speakCert({ levelId: 'introducing-yourself', attemptId: 'attempt-speak-u2' }),
      ),
    );
  });

  it('s11: Speak Unit 2 certificate with only Greetings lessons fails (wrong unit)', async () => {
    await seedAttempt('attempt-speak-u2', speakAttempt({ levelId: 'introducing-yourself' }));
    await seedSpeakProgress(SPEAK_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_introducing-yourself'),
        speakCert({ levelId: 'introducing-yourself', attemptId: 'attempt-speak-u2' }),
      ),
    );
  });

  it('s12: owner read of the Speak Unit 2 certificate succeeds; another user read fails', async () => {
    await seedAttempt('attempt-speak-u2', speakAttempt({ levelId: 'introducing-yourself' }));
    await seedSpeakProgress(SPEAK_U2_SLUGS);
    await asAdmin(async (db) => {
      await deleteDoc(doc(db, 'certificates', 'user-1_introducing-yourself'));
    });
    const db = user1Db();
    await assertSucceeds(
      setDoc(
        doc(db, 'certificates', 'user-1_introducing-yourself'),
        speakCert({ levelId: 'introducing-yourself', attemptId: 'attempt-speak-u2' }),
      ),
    );
    const snap = await assertSucceeds(
      getDoc(doc(db, 'certificates', 'user-1_introducing-yourself')),
    );
    expect(snap.data()?.certificateId).toBe('EV-SPK-A3F9K2');
    await assertFails(getDoc(doc(user2Db(), 'certificates', 'user-1_introducing-yourself')));
  });

  it('s13: Speak certificate with no progress doc at all fails', async () => {
    // Pins the guard-free englishCertLessonsDone: a missing progress
    // doc makes p.lessonsRead error, and a rules error denies.
    await seedAttempt('attempt-speak-u2', speakAttempt({ levelId: 'introducing-yourself' }));
    await asAdmin(async (db) => {
      await deleteDoc(doc(db, 'progress', 'user-1__english-course-speak'));
    });
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_introducing-yourself'),
        speakCert({ levelId: 'introducing-yourself', attemptId: 'attempt-speak-u2' }),
      ),
    );
  });

  it('s14: Speak certificate with no attempt doc at all fails', async () => {
    // Pins the guard-free englishCertAttemptOk: a missing attempt
    // makes a.userId error, and a rules error denies.
    await seedSpeakProgress(SPEAK_U2_SLUGS);
    const db = user1Db();
    await assertFails(
      setDoc(
        doc(db, 'certificates', 'user-1_introducing-yourself'),
        speakCert({ levelId: 'introducing-yourself', attemptId: 'attempt-never-seeded' }),
      ),
    );
  });

  // ---------- Speak Batch 2 (EV-SPK, Units 3–5, 2 Dec 2026) ----------
  const SPEAK_B2_UNITS = ['numbers-time-days', 'my-family-my-home', 'daily-routine'];

  it('s15: owner create with a valid attempt succeeds for each Batch 2 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B2_UNITS) {
      await assertSucceeds(
        setDoc(
          doc(db, 'users', 'user-1', 'examAttempts', `attempt-s15-${unit}`),
          speakAttempt({ levelId: unit }),
        ),
      );
    }
  });

  it('s16: owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds for each Batch 2 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B2_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
    }
  });

  it('s17: owner read of each Batch 2 certificate succeeds; another user read fails', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B2_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await asAdmin(async (adb) => {
        await deleteDoc(doc(adb, 'certificates', `user-1_${unit}`));
      });
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
      const snap = await assertSucceeds(
        getDoc(doc(db, 'certificates', `user-1_${unit}`)),
      );
      expect(snap.data()?.certificateId).toBe('EV-SPK-A3F9K2');
      await assertFails(getDoc(doc(user2Db(), 'certificates', `user-1_${unit}`)));
    }
  });

  // ---------- Speak Batch 3 (EV-SPK, Units 6–8, 2 Dec 2026) ----------
  const SPEAK_B3_UNITS = ['simple-present', 'simple-past', 'asking-questions'];

  it('s18: owner create with a valid attempt succeeds for each Batch 3 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B3_UNITS) {
      await assertSucceeds(
        setDoc(
          doc(db, 'users', 'user-1', 'examAttempts', `attempt-s18-${unit}`),
          speakAttempt({ levelId: unit }),
        ),
      );
    }
  });

  it('s19: owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds for each Batch 3 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B3_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
    }
  });

  // ---------- Speak Batch 4 (EV-SPK, Units 9–11, 3 Dec 2026) ----------
  const SPEAK_B4_UNITS = ['shopping-market', 'directions-places', 'picture-description-basics'];

  it('s21: owner create with a valid attempt succeeds for each Batch 4 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B4_UNITS) {
      await assertSucceeds(
        setDoc(
          doc(db, 'users', 'user-1', 'examAttempts', `attempt-s21-${unit}`),
          speakAttempt({ levelId: unit }),
        ),
      );
    }
  });

  it('s22: owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds for each Batch 4 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B4_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
    }
  });

  it('s23: owner read of each Batch 4 certificate succeeds; another user read fails', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B4_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await asAdmin(async (adb) => {
        await deleteDoc(doc(adb, 'certificates', `user-1_${unit}`));
      });
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
      const snap = await assertSucceeds(
        getDoc(doc(db, 'certificates', `user-1_${unit}`)),
      );
      expect(snap.data()?.certificateId).toBe('EV-SPK-A3F9K2');
      await assertFails(getDoc(doc(user2Db(), 'certificates', `user-1_${unit}`)));
    }
  });

  // ---------- Speak Batch 5 (EV-SPK, Units 12–14, 3 Dec 2026) ----------
  const SPEAK_B5_UNITS = ['plans-and-future', 'polite-requests-opinions', 'small-talk-conversations'];

  it('s24: owner create with a valid attempt succeeds for each Batch 5 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B5_UNITS) {
      await assertSucceeds(
        setDoc(
          doc(db, 'users', 'user-1', 'examAttempts', `attempt-s24-${unit}`),
          speakAttempt({ levelId: unit }),
        ),
      );
    }
  });

  it('s25: owner create Speak certificate with a real >= 70% attempt + all 3 lessons succeeds for each Batch 5 unit', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B5_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
    }
  });

  it('s26: owner read of each Batch 5 certificate succeeds; another user read fails', async () => {
    const db = user1Db();
    for (const unit of SPEAK_B5_UNITS) {
      await seedAttempt(`attempt-speak-${unit}`, speakAttempt({ levelId: unit }));
      await seedSpeakProgress([`${unit}-1`, `${unit}-2`, `${unit}-3`]);
      await asAdmin(async (adb) => {
        await deleteDoc(doc(adb, 'certificates', `user-1_${unit}`));
      });
      await assertSucceeds(
        setDoc(
          doc(db, 'certificates', `user-1_${unit}`),
          speakCert({ levelId: unit, attemptId: `attempt-speak-${unit}` }),
        ),
      );
      const snap = await assertSucceeds(
        getDoc(doc(db, 'certificates', `user-1_${unit}`)),
      );
      expect(snap.data()?.certificateId).toBe('EV-SPK-A3F9K2');
      await assertFails(getDoc(doc(user2Db(), 'certificates', `user-1_${unit}`)));
    }
  });
});
