// Eduvelto — Firebase §4 optimisation tests (30 Nov 2026).
//
// Mocked-Firestore checks for the §4 fixes: the per-exam
// server-side filter in listPublishedMocks, the session cache
// in getVerifiedMockBundlesCached, and the confirmed-keys cache
// in awardMissingJobAchievements. No live Firestore is touched;
// the mocks record the query constraints and call counts, which
// is exactly what the optimisations change (reads are billed
// per document returned, so fewer queries / fewer re-checks is
// the saving). Follows the mocked-Firestore pattern in
// referrals.test.ts.
import { describe, it, expect, vi, beforeEach } from 'vitest';

type ConstraintMarker = Record<string, unknown>;

let lastQuery: { collection: unknown; constraints: ConstraintMarker[] } | null = null;
let cannedDocs: Array<{ id: string; data: () => Record<string, unknown> }> = [];
let cannedDocExists = false;

vi.mock('firebase/firestore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/firestore')>();
  return {
    ...actual,
    collection: vi.fn((_db: unknown, ...path: string[]) => ({ __collection: path.join('/') })),
    doc: vi.fn((_db: unknown, ...path: string[]) => ({ __doc: path.join('/') })),
    query: vi.fn((col: unknown, ...constraints: ConstraintMarker[]) => {
      lastQuery = { collection: col, constraints };
      return { __query: true, collection: col, constraints };
    }),
    where: vi.fn((field: string, op: string, value: unknown) => ({
      __where: { field, op, value },
    })),
    orderBy: vi.fn((field: string, dir?: string) => ({ __orderBy: { field, dir } })),
    limit: vi.fn((n: number) => ({ __limit: n })),
    getDocs: vi.fn(async () => ({ docs: cannedDocs })),
    getDoc: vi.fn(async () => ({ exists: () => cannedDocExists })),
    setDoc: vi.fn(async () => undefined),
    serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
  };
});

vi.mock('../../firebase', () => ({ db: { __fakeDb: true } }));

import { getDocs, getDoc, setDoc } from 'firebase/firestore';
import { listPublishedMocks } from '../jobMock';
import {
  awardMissingJobAchievements,
  clearConfirmedAchievementKeys,
} from '../jobDashboardData';
import {
  clearVerifiedMockBundlesCache,
  getVerifiedMockBundlesCached,
} from '../mockExam';

const mockedGetDocs = vi.mocked(getDocs);
const mockedGetDoc = vi.mocked(getDoc);
const mockedSetDoc = vi.mocked(setDoc);

function whereConstraints(): Array<{ field: string; op: string; value: unknown }> {
  if (!lastQuery) return [];
  return lastQuery.constraints
    .filter((c) => '__where' in c)
    .map((c) => (c as { __where: { field: string; op: string; value: unknown } }).__where);
}

beforeEach(() => {
  vi.clearAllMocks();
  lastQuery = null;
  cannedDocs = [];
  cannedDocExists = false;
  clearVerifiedMockBundlesCache();
  clearConfirmedAchievementKeys();
});

describe('listPublishedMocks — server-side exam filter (§4)', () => {
  it('adds an examSlug == constraint when an exam is given', async () => {
    await listPublishedMocks({ examSlug: 'bcs', kind: 'full' });
    expect(mockedGetDocs).toHaveBeenCalledTimes(1);
    expect(whereConstraints()).toContainEqual({ field: 'status', op: '==', value: 'published' });
    expect(whereConstraints()).toContainEqual({ field: 'examSlug', op: '==', value: 'bcs' });
  });

  it('reads the whole published set only when no exam is given', async () => {
    await listPublishedMocks();
    expect(mockedGetDocs).toHaveBeenCalledTimes(1);
    expect(whereConstraints()).toContainEqual({ field: 'status', op: '==', value: 'published' });
    expect(whereConstraints().some((w) => w.field === 'examSlug')).toBe(false);
  });
});

describe('getVerifiedMockBundlesCached — one catalog read per session (§4)', () => {
  it('pays getDocs once across two calls', async () => {
    await getVerifiedMockBundlesCached();
    await getVerifiedMockBundlesCached();
    expect(mockedGetDocs).toHaveBeenCalledTimes(1);
  });

  it('re-reads after the cache is cleared', async () => {
    await getVerifiedMockBundlesCached();
    clearVerifiedMockBundlesCache();
    await getVerifiedMockBundlesCached();
    expect(mockedGetDocs).toHaveBeenCalledTimes(2);
  });
});

describe('awardMissingJobAchievements — confirmed keys are not re-checked (§4)', () => {
  it('checks each key once per session, never twice', async () => {
    cannedDocExists = true;
    await awardMissingJobAchievements('u1', ['streak-7', 'mock-10']);
    await awardMissingJobAchievements('u1', ['streak-7', 'mock-10']);
    expect(mockedGetDoc).toHaveBeenCalledTimes(2);
    expect(mockedSetDoc).not.toHaveBeenCalled();
  });

  it('still checks a new key, and writes only when the doc is missing', async () => {
    cannedDocExists = true;
    await awardMissingJobAchievements('u1', ['streak-7']);
    expect(mockedGetDoc).toHaveBeenCalledTimes(1);
    cannedDocExists = false;
    await awardMissingJobAchievements('u1', ['mock-10']);
    expect(mockedGetDoc).toHaveBeenCalledTimes(2);
    expect(mockedSetDoc).toHaveBeenCalledTimes(1);
  });

  it('does not let one student inherit another student’s confirmations', async () => {
    cannedDocExists = true;
    await awardMissingJobAchievements('u1', ['streak-7']);
    await awardMissingJobAchievements('u2', ['streak-7']);
    expect(mockedGetDoc).toHaveBeenCalledTimes(2);
  });
});
