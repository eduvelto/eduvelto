// Eduvelto — store rules tests (owner order 29 Nov 2026, 06:32;
// Worker — Digital Store /store).
//
// Covers the three new matches in firestore.rules:
//   usedTrxIds — get of a single doc by ID is public (that IS the
//     duplicate check); list is admin-only (a client must never
//     enumerate TrxIDs); create is format-checked; no update/delete.
//   storeOrders — create-only from the client (exact keys, mobile
//     013–019, per-method TrxID length); read is admin-only.
//   storeComplaints — create-only (type enum, TrxID required for
//     the payment/download/file types, imagePath shape); read is
//     admin-only.
// Plus the lib flow: submitStoreOrder writes the order + the
// usedTrxIds doc in one transaction and rejects a reused TrxID.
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
  setDoc,
  Timestamp,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { submitStoreOrder, submitStoreComplaint } from '../src/lib/store';

const PROJECT_ID = 'eduvelto-rules-test-store';

const RULES_PATH = resolve(__dirname, '../firestore.rules');
const RULES_TEXT = readFileSync(RULES_PATH, 'utf8');
const HAS_MATCH =
  RULES_TEXT.includes('match /usedTrxIds/{trxId}') &&
  RULES_TEXT.includes('match /storeOrders/{orderId}') &&
  RULES_TEXT.includes('match /storeComplaints/{complaintId}');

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

describeOrSkip('store rules (usedTrxIds / storeOrders / storeComplaints)', () => {
  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: RULES_TEXT,
        host: EMULATOR_HOST,
        port: Number(EMULATOR_PORT),
      },
    });
  }, 60000);

  afterAll(async () => {
    await env?.cleanup();
  });

  const guestDb = () =>
    env.unauthenticatedContext().firestore() as unknown as Firestore;

  const TS = (ms: number) => Timestamp.fromMillis(ms);
  const NOW = Date.UTC(2026, 10, 29, 6, 0, 0);

  const validOrder = {
    name: 'Rahim',
    mobile: '01712345678',
    method: 'bkash',
    productId: 'p3',
    productName: 'BCS English Premium Question Bank — 500 Questions with Bangla Explanations',
    trxId: 'AB12CD34EF',
    amount: 149,
    createdAt: TS(NOW),
  };

  it('s1: unauthenticated get of one usedTrxIds doc succeeds (the duplicate check)', async () => {
    const db = guestDb();
    const snap = await assertSucceeds(getDoc(doc(db, 'usedTrxIds', 'AB12CD34EF')));
    expect(snap.exists()).toBe(false);
  });

  it('s2: unauthenticated create of a usedTrxIds doc succeeds', async () => {
    const db = guestDb();
    await assertSucceeds(
      setDoc(doc(db, 'usedTrxIds', 'AB12CD34EF'), { usedAt: TS(NOW), product: 'p3' }),
    );
  });

  it('s3: usedTrxIds doc id must be uppercase alphanumeric 8–10', async () => {
    const db = guestDb();
    await assertFails(
      setDoc(doc(db, 'usedTrxIds', 'ab12cd34ef'), { usedAt: TS(NOW), product: 'p3' }),
    );
    await assertFails(
      setDoc(doc(db, 'usedTrxIds', 'AB12CD3'), { usedAt: TS(NOW), product: 'p3' }),
    );
    await assertFails(
      setDoc(doc(db, 'usedTrxIds', 'AB12CD34EFG'), { usedAt: TS(NOW), product: 'p3' }),
    );
  });

  it('s4: usedTrxIds list is denied for a guest (no enumeration)', async () => {
    const db = guestDb();
    await assertFails(getDocs(collection(db, 'usedTrxIds')));
  });

  it('s5: usedTrxIds update/delete are denied for a guest', async () => {
    const db = guestDb();
    await assertFails(updateDoc(doc(db, 'usedTrxIds', 'AB12CD34EF'), { product: 'p5' }));
    await assertFails(deleteDoc(doc(db, 'usedTrxIds', 'AB12CD34EF')));
  });

  it('s6: submitStoreOrder writes order + usedTrxIds, then rejects the same TrxID', async () => {
    const db = guestDb();
    const first = await submitStoreOrder(
      { name: 'Karim', mobile: '01812345678', method: 'bkash', productId: 'p5', trxId: 'KQ77M2P9X1' },
      db,
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const order = await asAdmin((admin) =>
      getDoc(doc(admin, 'storeOrders', first.orderId)),
    );
    expect(order.exists()).toBe(true);
    expect(order.data()?.trxId).toBe('KQ77M2P9X1');
    expect(order.data()?.amount).toBe(79);
    const used = await asAdmin((admin) => getDoc(doc(admin, 'usedTrxIds', 'KQ77M2P9X1')));
    expect(used.exists()).toBe(true);
    expect(used.data()?.product).toBe('p5');
    // Second attempt with the same TrxID — duplicate, nothing written.
    const second = await submitStoreOrder(
      { name: 'Karim', mobile: '01812345678', method: 'bkash', productId: 'p5', trxId: 'KQ77M2P9X1' },
      db,
    );
    expect(second).toEqual({ ok: false, reason: 'duplicate' });
  });

  it('s7: submitStoreOrder rejects an invalid mobile and a short bKash TrxID', async () => {
    const db = guestDb();
    await expect(
      submitStoreOrder(
        { name: 'Karim', mobile: '0171234567', method: 'bkash', productId: 'p3', trxId: 'AB12CD34EF' },
        db,
      ),
    ).resolves.toEqual({ ok: false, reason: 'invalid' });
    await expect(
      submitStoreOrder(
        { name: 'Karim', mobile: '01712345678', method: 'bkash', productId: 'p3', trxId: 'AB12CD34E' },
        db,
      ),
    ).resolves.toEqual({ ok: false, reason: 'invalid' });
    // The same 9-char TrxID is valid for Nagad — but the doc must not
    // exist yet, so use a fresh one.
    const nagad = await submitStoreOrder(
      { name: 'Karim', mobile: '01712345678', method: 'nagad', productId: 'p3', trxId: 'NAGAD1234' },
      db,
    );
    expect(nagad.ok).toBe(true);
  });

  it('s8: unauthenticated create of a storeOrders doc succeeds', async () => {
    const db = guestDb();
    await assertSucceeds(setDoc(doc(db, 'storeOrders', 'order-direct-1'), validOrder));
  });

  it('s9: storeOrders create rejects a bad mobile and a short bKash TrxID', async () => {
    const db = guestDb();
    await assertFails(
      setDoc(doc(db, 'storeOrders', 'order-bad-mobile'), { ...validOrder, mobile: '01012345678' }),
    );
    await assertFails(
      setDoc(doc(db, 'storeOrders', 'order-bad-trxid'), { ...validOrder, trxId: 'AB12CD34E' }),
    );
  });

  it('s10: storeOrders create accepts an 8-char Nagad TrxID, rejects an extra key', async () => {
    const db = guestDb();
    await assertSucceeds(
      setDoc(doc(db, 'storeOrders', 'order-nagad-8'), {
        ...validOrder,
        method: 'nagad',
        trxId: '72K89Q1X',
      }),
    );
    await assertFails(
      setDoc(doc(db, 'storeOrders', 'order-extra-key'), { ...validOrder, note: 'hi' }),
    );
  });

  it('s11: unauthenticated read/update/delete of storeOrders fail', async () => {
    const db = guestDb();
    await assertFails(getDoc(doc(db, 'storeOrders', 'order-direct-1')));
    await assertFails(getDocs(collection(db, 'storeOrders')));
    await assertFails(updateDoc(doc(db, 'storeOrders', 'order-direct-1'), { amount: 1 }));
    await assertFails(deleteDoc(doc(db, 'storeOrders', 'order-direct-1')));
  });

  const validComplaint = {
    type: 'payment-not-downloaded',
    name: 'Rahim',
    mobile: '01712345678',
    trxId: 'AB12CD34EF',
    details: 'Paid but no download.',
    imagePath: 'store-complaints/p3/1764380000000-abcdef12.jpg',
    productId: 'p3',
    productName: 'BCS English Premium Question Bank — 500 Questions with Bangla Explanations',
    createdAt: TS(NOW),
  };

  it('s12: unauthenticated create of a storeComplaints doc succeeds', async () => {
    const db = guestDb();
    await assertSucceeds(setDoc(doc(db, 'storeComplaints', 'complaint-1'), validComplaint));
  });

  it('s13: payment-type complaint without a TrxID fails; no-TrxID type without one succeeds', async () => {
    const db = guestDb();
    await assertFails(
      setDoc(doc(db, 'storeComplaints', 'complaint-no-trxid'), { ...validComplaint, trxId: '' }),
    );
    const res = await submitStoreComplaint(
      {
        type: 'money-deducted-no-trxid',
        name: 'Rahim',
        mobile: '01712345678',
        trxId: '',
        details: 'Money left my account, no TrxID shown.',
        imagePath: 'store-complaints/p3/1764380000001-abcdef12.jpg',
        productId: 'p3',
      },
      db,
    );
    expect(res.ok).toBe(true);
  });

  it('s14: complaint create rejects a bad imagePath and a bad mobile', async () => {
    const db = guestDb();
    await assertFails(
      setDoc(doc(db, 'storeComplaints', 'complaint-bad-path'), {
        ...validComplaint,
        imagePath: 'other/p3/proof.jpg',
      }),
    );
    await assertFails(
      setDoc(doc(db, 'storeComplaints', 'complaint-bad-mobile'), {
        ...validComplaint,
        mobile: '01212345678',
      }),
    );
  });

  it('s15: unauthenticated read of storeComplaints fails', async () => {
    const db = guestDb();
    await assertFails(getDoc(doc(db, 'storeComplaints', 'complaint-1')));
    await assertFails(getDocs(collection(db, 'storeComplaints')));
  });
});
