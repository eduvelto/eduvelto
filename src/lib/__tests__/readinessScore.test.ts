// Phase 6C — Exam Readiness Score: formula, bands, storage.
import { describe, expect, it } from 'vitest';
import {
  computeReadiness,
  loadReadiness,
  READINESS_KEY,
  readinessBandFor,
  saveReadiness,
} from '../readinessScore';

function fakeStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

describe('computeReadiness', () => {
  it('perfect attempt at pace with full coverage -> 100, ready', () => {
    const r = computeReadiness({
      correct: 30, attempted: 30, avgSecondsPerQuestion: 36,
      paceSecondsPerQuestion: 36, topicsAttempted: 5, topicsTotal: 5,
    });
    expect(r).toEqual({
      score: 100, accuracyPct: 100, speedPct: 100, coveragePct: 100,
      band: 'ready', untimed: false,
    });
  });

  it('weights are 50/30/20 and speed falls linearly to 0 at twice the pace', () => {
    // Accuracy 80, speed 50 (54 s vs 36 s pace -> 100 - 50 = 50),
    // coverage 100 -> 0.5*80 + 0.3*50 + 0.2*100 = 75.
    const r = computeReadiness({
      correct: 8, attempted: 10, avgSecondsPerQuestion: 54,
      paceSecondsPerQuestion: 36, topicsAttempted: 4, topicsTotal: 4,
    });
    expect(r.accuracyPct).toBe(80);
    expect(r.speedPct).toBe(50);
    expect(r.coveragePct).toBe(100);
    expect(r.score).toBe(75);
    expect(r.band).toBe('almost');
    // At twice the pace the speed component is 0.
    const slow = computeReadiness({
      correct: 10, attempted: 10, avgSecondsPerQuestion: 72,
      paceSecondsPerQuestion: 36, topicsAttempted: 1, topicsTotal: 1,
    });
    expect(slow.speedPct).toBe(0);
    expect(slow.score).toBe(70); // 50 + 0 + 20
  });

  it('faster than the pace still scores 100 on speed, never more', () => {
    const r = computeReadiness({
      correct: 5, attempted: 10, avgSecondsPerQuestion: 20,
      paceSecondsPerQuestion: 36, topicsAttempted: 1, topicsTotal: 2,
    });
    expect(r.speedPct).toBe(100);
    expect(r.score).toBe(65); // 25 + 30 + 10
  });

  it('untimed attempts reweight to 70/30 with no speed component', () => {
    const r = computeReadiness({
      correct: 8, attempted: 10, avgSecondsPerQuestion: null,
      paceSecondsPerQuestion: 36, topicsAttempted: 2, topicsTotal: 4,
    });
    expect(r.speedPct).toBeNull();
    expect(r.untimed).toBe(true);
    expect(r.score).toBe(71); // 0.7*80 + 0.3*50
  });

  it('nothing attempted -> 0, starting band', () => {
    const r = computeReadiness({
      correct: 0, attempted: 0, avgSecondsPerQuestion: null,
      paceSecondsPerQuestion: 36, topicsAttempted: 0, topicsTotal: 5,
    });
    expect(r.score).toBe(0);
    expect(r.band).toBe('starting');
  });

  it('band boundaries are 80 / 60 / 40', () => {
    expect(readinessBandFor(80)).toBe('ready');
    expect(readinessBandFor(79)).toBe('almost');
    expect(readinessBandFor(60)).toBe('almost');
    expect(readinessBandFor(59)).toBe('practice');
    expect(readinessBandFor(40)).toBe('practice');
    expect(readinessBandFor(39)).toBe('starting');
  });
});

describe('readiness storage', () => {
  it('saves and loads the latest score per exam+subject', () => {
    const store = fakeStorage();
    expect(loadReadiness('bcs', 'Bangla Language & Literature', store)).toBeNull();
    saveReadiness(
      'bcs',
      'Bangla Language & Literature',
      { score: 72, accuracyPct: 70, speedPct: 80, coveragePct: 60, band: 'almost', untimed: false },
      store,
    );
    expect(loadReadiness('bcs', 'Bangla Language & Literature', store)).toMatchObject({
      score: 72,
      band: 'almost',
    });
    expect(store.getItem(READINESS_KEY)).toContain('bcs:Bangla Language & Literature');
    // Another subject is independent.
    expect(loadReadiness('bcs', 'English Language & Literature', store)).toBeNull();
    // Overwrite keeps the latest.
    saveReadiness(
      'bcs',
      'Bangla Language & Literature',
      { score: 85, accuracyPct: 90, speedPct: 80, coveragePct: 80, band: 'ready', untimed: false },
      store,
    );
    expect(loadReadiness('bcs', 'Bangla Language & Literature', store)?.score).toBe(85);
  });
});
