// Eduvelto Speak — quality pass v7 (20 Dec 2026).
// Regression tests for the audit fixes: review-answer position
// bias, dictation contractions, corrupt-date streak freeze,
// daily-challenge double award / level targeting, mistake-bank
// storage hardening, and the reachable 7-day review round.

import { describe, expect, it } from 'vitest';
import {
  allSpeakLessons,
  exerciseToMockQuestion,
  normaliseSpoken,
  speakCurrentLessonId,
} from '../speakCourse';
import { dailyChallengeExercises } from '../speakDaily';
import {
  EMPTY_SPEAK_STATE,
  applyActivityDay,
  completeDailyChallenge,
  completeGame,
  completeReviewSession,
  daysBetween,
  loadSpeakState,
  type SpeakState,
  type SpeakStorage,
} from '../speakProgress';
import {
  MISTAKE_BANK_KEY,
  loadMistakeBank,
  recordMistakeQuestions,
  scheduleMistakeReview,
  type MistakeStorage,
} from '../mistakeBank';
import type { MockQuestion } from '../jobAdmissionPrep';

function memStorage(): SpeakStorage & MistakeStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

function state(patch: Partial<SpeakState> = {}): SpeakState {
  return { ...EMPTY_SPEAK_STATE, completedLessons: [], accessories: [], achievements: [], ...patch };
}

describe('review answer position (was 78% option A)', () => {
  it('correct letter is spread across positions over the whole course', () => {
    const counts: Record<string, number> = {};
    let total = 0;
    for (const { lesson } of allSpeakLessons()) {
      for (const ex of lesson.exercises) {
        const q = exerciseToMockQuestion(ex);
        if (!q) continue;
        total += 1;
        counts[q.correctLetter] = (counts[q.correctLetter] ?? 0) + 1;
        const idx = q.correctLetter.charCodeAt(0) - 65;
        expect(q.options[idx]).toBeDefined();
        expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
      }
    }
    expect(total).toBeGreaterThan(500);
    // No single position may hold even half the answers.
    for (const n of Object.values(counts)) expect(n / total).toBeLessThan(0.5);
    expect(Object.keys(counts).sort()).toEqual(['A', 'B', 'C', 'D']);
  });
});

describe('normaliseSpoken dictation fairness', () => {
  it('contractions match the full form the device reads aloud', () => {
    expect(normaliseSpoken("I'm fine, thank you.")).toBe(normaliseSpoken('I am fine, thank you.'));
    expect(normaliseSpoken("Don't go.")).toBe(normaliseSpoken('Do not go.'));
    expect(normaliseSpoken('I can’t swim.')).toBe(normaliseSpoken('I cannot swim.'));
    expect(normaliseSpoken('I can not swim.')).toBe(normaliseSpoken("I can't swim."));
  });
  it('hyphenated numbers match spaced numbers', () => {
    expect(normaliseSpoken('twenty-five')).toBe(normaliseSpoken('twenty five'));
  });
  it('still distinguishes different sentences', () => {
    expect(normaliseSpoken('I am fine')).not.toBe(normaliseSpoken('I am not fine'));
  });
});

describe('streak date hardening', () => {
  it('overflow dates are rejected, not rolled into the next month', () => {
    expect(daysBetween('2026-02-31', '2026-03-01')).toBeNull();
    expect(daysBetween('2026-12-01', '2026-12-02')).toBe(1);
  });
  it('a corrupt lastActiveDate restarts today instead of freezing forever', () => {
    const r = applyActivityDay({ streak: 9, lastActiveDate: 'not-a-date', freezes: 1 }, '2026-12-20');
    expect(r).toEqual({ streak: 1, lastActiveDate: '2026-12-20', freezes: 1, usedFreeze: false });
  });
  it('loadSpeakState drops corrupt stored dates', () => {
    const storage = memStorage();
    storage.setItem('eduvelto-speak-v1', JSON.stringify({
      ...EMPTY_SPEAK_STATE, xp: 50, lastActiveDate: '2026-13-40', todayDate: 'x', lastDailyDate: '2026-02-31',
    }));
    const loaded = loadSpeakState(storage);
    expect(loaded.xp).toBe(50);
    expect(loaded.lastActiveDate).toBe('');
    expect(loaded.todayDate).toBe('');
    expect(loaded.lastDailyDate).toBe('');
  });
});

describe('award guards', () => {
  it('daily challenge cannot be awarded twice on the same day', () => {
    const storage = memStorage();
    const day = new Date(2026, 11, 20);
    const first = completeDailyChallenge(state(), day, storage);
    expect(first.state.xp).toBe(10);
    const second = completeDailyChallenge(first.state, day, storage);
    expect(second.state.xp).toBe(10);
    expect(second.state.dailyDone).toBe(1);
    const nextDay = completeDailyChallenge(second.state, new Date(2026, 11, 21), storage);
    expect(nextDay.state.xp).toBe(20);
  });
  it('negative counts never subtract XP', () => {
    const storage = memStorage();
    expect(completeReviewSession(state({ xp: 30 }), -5, new Date(2026, 11, 20), storage).state.xp).toBe(30);
    expect(completeGame(state({ xp: 30 }), -3, { storage }).state.xp).toBe(35); // completion bonus only
  });
});

describe('daily challenge level targeting', () => {
  it('a brand-new learner only gets first-unit exercises', () => {
    const firstUnitIds = new Set(
      allSpeakLessons().slice(0, 3).flatMap(({ lesson }) => lesson.exercises.map((e) => e.id)),
    );
    for (let d = 1; d <= 28; d += 1) {
      const drill = dailyChallengeExercises(new Date(2026, 11, d), []);
      expect(drill).toHaveLength(5);
      for (const ex of drill) expect(firstUnitIds.has(ex.id)).toBe(true);
    }
  });
  it('an advanced learner draws from completed lessons', () => {
    const completed = allSpeakLessons().slice(0, 30).map(({ lesson }) => lesson.id);
    const allowed = new Set(
      allSpeakLessons().slice(0, 31).flatMap(({ lesson }) => lesson.exercises.map((e) => e.id)),
    );
    const drill = dailyChallengeExercises(new Date(2026, 11, 20), completed);
    for (const ex of drill) expect(allowed.has(ex.id)).toBe(true);
  });
});

describe('current lesson after the alphabet warm-up was added', () => {
  it('existing learners are not sent back to the alphabet', () => {
    expect(speakCurrentLessonId(['greetings-1'])).toBe('greetings-2');
    expect(speakCurrentLessonId([])).toBe('alphabet-sounds-1');
    expect(speakCurrentLessonId(['alphabet-sounds-1'])).toBe('alphabet-sounds-2');
  });
});

describe('mistake bank storage hardening', () => {
  function q(id: string): MockQuestion {
    return {
      id, topic: 'grammar', questionText: `Q ${id}`,
      options: [{ letter: 'A', text: 'one' }, { letter: 'B', text: 'two' }],
      correctLetter: 'A', explanation: 'because',
    } as MockQuestion;
  }
  it('drops foreign option shapes, dedupes, clamps strength', () => {
    const storage = memStorage();
    storage.setItem(MISTAKE_BANK_KEY, JSON.stringify([
      { question: { ...q('a'), options: ['one', 'two'] }, exam: 'speak', subject: 's', missedAt: '2026-12-01T00:00:00Z', missCount: 1 },
      { question: q('b'), exam: 'speak', subject: 's', missedAt: '2026-12-01T00:00:00Z', missCount: 0, strength: 99, dueAt: 'junk' },
      { question: q('b'), exam: 'speak', subject: 's', missedAt: '2026-12-02T00:00:00Z', missCount: 5 },
      { question: { ...q('c'), correctLetter: 'D' }, exam: 'speak', subject: 's', missedAt: '2026-12-01T00:00:00Z', missCount: 1 },
    ]));
    const bank = loadMistakeBank(storage);
    expect(bank.map((e) => e.question.id)).toEqual(['b']);
    expect(bank[0].missCount).toBe(1);
    expect(bank[0].strength).toBe(3);
    expect(bank[0].dueAt).toBeUndefined();
  });
  it('new entries carry their own exam/subject; old entries are untouched', () => {
    const storage = memStorage();
    recordMistakeQuestions([q('old')], 'bcs', 'bangla', storage);
    const bank = recordMistakeQuestions([q('new')], 'speak', 'shopping-market', storage);
    expect(bank.find((e) => e.question.id === 'old')?.subject).toBe('bangla');
    expect(bank.find((e) => e.question.id === 'new')?.subject).toBe('shopping-market');
  });
  it('the 7-day round is reachable before graduation', () => {
    const storage = memStorage();
    recordMistakeQuestions([q('s')], 'speak', 'speak', storage);
    const t0 = new Date('2026-12-20T10:00:00.000Z');
    expect(scheduleMistakeReview('s', true, t0, storage)?.dueAt).toBe('2026-12-21T10:00:00.000Z');
    expect(scheduleMistakeReview('s', true, t0, storage)?.dueAt).toBe('2026-12-23T10:00:00.000Z');
    expect(scheduleMistakeReview('s', true, t0, storage)?.dueAt).toBe('2026-12-27T10:00:00.000Z');
    expect(scheduleMistakeReview('s', true, t0, storage)).toBeNull();
    expect(loadMistakeBank(storage)).toEqual([]);
  });
});
