// Eduvelto Speak — gamification state tests (1 Dec 2026).
//
// Guards the streak rule (same day = no change, next day = +1,
// one missed day + freeze = freeze spent + streak kept, two or
// more missed days = restart), the lesson reward (10 XP + 5
// gems, +5/+5 when perfect), the freeze purchase (50 gems) and
// the placement pass (unit complete + XP).

import { describe, expect, it } from 'vitest';
import {
  EMPTY_SPEAK_STATE,
  applyActivityDay,
  buyStreakFreeze,
  completeLesson,
  completeReviewSession,
  lessonReward,
  loadSpeakState,
  passPlacement,
  type SpeakState,
  type SpeakStorage,
} from '../speakProgress';

function memoryStorage(): SpeakStorage & { keys: () => string[] } {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    keys: () => [...store.keys()],
  };
}

function state(over: Partial<SpeakState>): SpeakState {
  return { ...EMPTY_SPEAK_STATE, completedLessons: [], ...over };
}

describe('applyActivityDay (streak rule)', () => {
  it('first activity starts a 1-day streak', () => {
    const r = applyActivityDay(state({}), '2026-12-01');
    expect(r).toEqual({ streak: 1, lastActiveDate: '2026-12-01', freezes: 0, usedFreeze: false });
  });

  it('same day again changes nothing', () => {
    const r = applyActivityDay(state({ streak: 5, lastActiveDate: '2026-12-01' }), '2026-12-01');
    expect(r.streak).toBe(5);
    expect(r.usedFreeze).toBe(false);
  });

  it('next day grows the streak by one', () => {
    const r = applyActivityDay(state({ streak: 5, lastActiveDate: '2026-12-01' }), '2026-12-02');
    expect(r.streak).toBe(6);
    expect(r.lastActiveDate).toBe('2026-12-02');
  });

  it('one missed day with a freeze spends the freeze and keeps the streak', () => {
    const r = applyActivityDay(
      state({ streak: 7, lastActiveDate: '2026-12-01', freezes: 1 }),
      '2026-12-03',
    );
    expect(r.streak).toBe(7);
    expect(r.freezes).toBe(0);
    expect(r.usedFreeze).toBe(true);
  });

  it('one missed day without a freeze restarts the streak', () => {
    const r = applyActivityDay(state({ streak: 7, lastActiveDate: '2026-12-01', freezes: 0 }), '2026-12-03');
    expect(r.streak).toBe(1);
    expect(r.usedFreeze).toBe(false);
  });

  it('two missed days restart even with a freeze (one freeze covers one day)', () => {
    const r = applyActivityDay(
      state({ streak: 7, lastActiveDate: '2026-12-01', freezes: 1 }),
      '2026-12-04',
    );
    expect(r.streak).toBe(1);
    expect(r.freezes).toBe(1);
  });
});

describe('lessonReward', () => {
  it('perfect lesson earns 15 XP and 10 gems', () => {
    expect(lessonReward(0)).toEqual({ xp: 15, gems: 10, perfect: true });
  });

  it('lesson with mistakes earns 10 XP and 5 gems', () => {
    expect(lessonReward(2)).toEqual({ xp: 10, gems: 5, perfect: false });
  });
});

describe('completeLesson', () => {
  it('awards XP/gems, marks the lesson complete and persists', () => {
    const storage = memoryStorage();
    const { state: next, reward } = completeLesson(
      state({}),
      'greetings-1',
      0,
      new Date(2026, 11, 1),
      storage,
    );
    expect(reward).toEqual({ xp: 15, gems: 10, perfect: true });
    expect(next.completedLessons).toEqual(['greetings-1']);
    expect(next.streak).toBe(1);
    expect(next.xp).toBe(15);
    expect(next.gems).toBe(10);
    expect(loadSpeakState(storage).xp).toBe(15);
  });

  it('replaying a completed lesson still earns rewards (practice)', () => {
    const storage = memoryStorage();
    const first = completeLesson(state({}), 'greetings-1', 0, new Date(2026, 11, 1), storage);
    const second = completeLesson(first.state, 'greetings-1', 1, new Date(2026, 11, 1), storage);
    expect(second.state.completedLessons).toEqual(['greetings-1']);
    expect(second.state.xp).toBe(25);
  });
});

describe('buyStreakFreeze', () => {
  it('costs 50 gems and adds one freeze', () => {
    const storage = memoryStorage();
    const next = buyStreakFreeze(state({ gems: 60, freezes: 0 }), storage);
    expect(next).not.toBeNull();
    expect(next?.gems).toBe(10);
    expect(next?.freezes).toBe(1);
  });

  it('returns null when gems are short', () => {
    expect(buyStreakFreeze(state({ gems: 49 }), memoryStorage())).toBeNull();
  });
});

describe('passPlacement', () => {
  it('marks every lesson complete, adds XP and a streak day', () => {
    const storage = memoryStorage();
    const { state: next } = passPlacement(
      state({}),
      ['greetings-1', 'greetings-2', 'greetings-3'],
      new Date(2026, 11, 1),
      storage,
    );
    expect(next.placementPassed).toBe(true);
    expect(next.completedLessons).toEqual(['greetings-1', 'greetings-2', 'greetings-3']);
    expect(next.xp).toBe(10);
    expect(next.streak).toBe(1);
  });
});

describe('completeReviewSession', () => {
  it('adds 2 XP per correct answer and a streak day', () => {
    const storage = memoryStorage();
    const next = completeReviewSession(state({ xp: 5 }), 3, new Date(2026, 11, 1), storage);
    expect(next.state.xp).toBe(11);
    expect(next.state.streak).toBe(1);
    expect(next.state.reviewFixed).toBe(3);
  });
});

describe('loadSpeakState', () => {
  it('returns empty state for missing or corrupt storage', () => {
    const storage = memoryStorage();
    expect(loadSpeakState(storage).xp).toBe(0);
    storage.setItem('eduvelto-speak-v1', 'not-json{');
    expect(loadSpeakState(storage).xp).toBe(0);
    storage.setItem('eduvelto-speak-v1', JSON.stringify({ xp: 'lots' }));
    expect(loadSpeakState(storage).xp).toBe(0);
  });
});
