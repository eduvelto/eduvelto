import { describe, expect, it } from 'vitest';
import {
  MOCK_ATTEMPT_LIMIT,
  MOCK_ATTEMPT_STORAGE_KEY,
  loadMockAttempts,
  saveMockAttempt,
  type StoredMockAttempt,
} from '../mockAttemptStore';

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    map,
  };
}

const attempt = (n: number): StoredMockAttempt => ({
  bundleId: `bundle-${n}`,
  titleBn: 'মক',
  titleEn: 'Mock',
  submittedAtMillis: 1_700_000_000_000 + n,
  score: n,
  totalMarks: 10,
  correctCount: n,
  wrongCount: 10 - n,
  unansweredCount: 0,
  percentage: n * 10,
  timeSpentSeconds: 60,
});

describe('mockAttemptStore', () => {
  it('round-trips newest first and caps the list', () => {
    const storage = fakeStorage();
    for (let i = 0; i < MOCK_ATTEMPT_LIMIT + 5; i += 1) saveMockAttempt(attempt(i), storage);
    const loaded = loadMockAttempts(storage);
    expect(loaded).toHaveLength(MOCK_ATTEMPT_LIMIT);
    expect(loaded[0].bundleId).toBe(`bundle-${MOCK_ATTEMPT_LIMIT + 4}`);
  });

  it('stores no answer key or selections', () => {
    const storage = fakeStorage();
    saveMockAttempt(attempt(1), storage);
    const raw = storage.map.get(MOCK_ATTEMPT_STORAGE_KEY) ?? '';
    expect(raw).not.toContain('correctIndex');
    expect(raw).not.toContain('selected');
    expect(raw).not.toContain('answers');
  });

  it('corrupt storage reads as empty', () => {
    expect(loadMockAttempts(fakeStorage({ [MOCK_ATTEMPT_STORAGE_KEY]: '{nope' }))).toEqual([]);
    expect(loadMockAttempts(fakeStorage({ [MOCK_ATTEMPT_STORAGE_KEY]: '{"a":1}' }))).toEqual([]);
    expect(loadMockAttempts(null)).toEqual([]);
  });
});
