// Eduvelto — Smart Mistake Bank tests (Phase 5, 29 Nov 2026).
// Guards the bank's contract: only answered-wrong questions are
// saved, re-misses bump the count, the 500-entry cap drops the
// least-recently-missed first, clearing touches only the bank key,
// and corrupt storage never throws.

import { describe, expect, it } from 'vitest';
import {
  MISTAKE_BANK_KEY,
  MISTAKE_BANK_MAX_ENTRIES,
  clearMistakeBank,
  isMistakeDue,
  scheduleMistakeReview,
  loadMistakeBank,
  mistakeBankCount,
  mistakeBankQuestions,
  recordMistakeQuestions,
  recordMistakes,
  removeMistakes,
  sortMistakesForReview,
  type MistakeEntry,
  type MistakeStorage,
} from '../mistakeBank';
import type { MockQuestion } from '../jobAdmissionPrep';

function memoryStorage(): MistakeStorage & { keys: () => string[] } {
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

function q(id: string, correctLetter: 'A' | 'B' | 'C' | 'D' = 'A'): MockQuestion {
  return {
    id,
    topic: 'grammar',
    questionText: `Question ${id}?`,
    options: [
      { letter: 'A', text: 'Alpha' },
      { letter: 'B', text: 'Beta' },
      { letter: 'C', text: 'Gamma' },
      { letter: 'D', text: 'Delta' },
    ],
    correctLetter,
    explanation: `Explanation ${id}.`,
  } as MockQuestion;
}

describe('mistake bank (Phase 5)', () => {
  it('saves only answered-wrong questions — never right answers or skips', () => {
    const storage = memoryStorage();
    const questions = [q('q1'), q('q2'), q('q3')];
    const answers = { q1: 'B', q2: 'A' }; // q1 wrong, q2 right, q3 skipped
    const bank = recordMistakes(questions, answers, 'bcs', 'English Language & Literature', storage);
    expect(bank.map((e) => e.question.id)).toEqual(['q1']);
    expect(bank[0].missCount).toBe(1);
    expect(bank[0].exam).toBe('bcs');
    expect(bank[0].subject).toBe('English Language & Literature');
    expect(bank[0].missedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('saves nothing when every answered question was right', () => {
    const storage = memoryStorage();
    const bank = recordMistakes([q('q1'), q('q2')], { q1: 'A', q2: 'A' }, 'bcs', 'English', storage);
    expect(bank).toEqual([]);
    expect(storage.getItem(MISTAKE_BANK_KEY)).toBeNull();
  });

  it('re-missing bumps the miss count and keeps the original exam/subject', () => {
    const storage = memoryStorage();
    const questions = [q('q1')];
    recordMistakes(questions, { q1: 'B' }, 'bcs', 'English Language & Literature', storage);
    const bank = recordMistakes(questions, { q1: 'C' }, 'bank', 'Other Subject', storage);
    expect(bank).toHaveLength(1);
    expect(bank[0].missCount).toBe(2);
    expect(bank[0].exam).toBe('bcs');
    expect(bank[0].subject).toBe('English Language & Literature');
  });

  it('caps at 500 entries, dropping the least-recently-missed first', () => {
    const storage = memoryStorage();
    const questions = Array.from({ length: MISTAKE_BANK_MAX_ENTRIES + 10 }, (_, i) => q(`q${i}`));
    const answers = Object.fromEntries(questions.map((x) => [x.id, 'B']));
    const bank = recordMistakes(questions, answers, 'bcs', 'English', storage);
    expect(bank).toHaveLength(MISTAKE_BANK_MAX_ENTRIES);
    // The first 10 (oldest) were dropped; the newest 500 remain.
    expect(bank[0].question.id).toBe('q10');
    expect(bank[bank.length - 1].question.id).toBe(`q${MISTAKE_BANK_MAX_ENTRIES + 9}`);
    expect(mistakeBankCount(storage)).toBe(MISTAKE_BANK_MAX_ENTRIES);
  });

  it('a re-missed question survives the cap (it moves to the newest end)', () => {
    const storage = memoryStorage();
    const old = Array.from({ length: MISTAKE_BANK_MAX_ENTRIES }, (_, i) => q(`old${i}`));
    recordMistakes(old, Object.fromEntries(old.map((x) => [x.id, 'B'])), 'bcs', 'English', storage);
    // Re-miss old0, then add one brand-new question: old0 must survive.
    const bank = recordMistakes(
      [q('old0'), q('brand-new')],
      { old0: 'B', 'brand-new': 'B' },
      'bcs',
      'English',
      storage,
    );
    expect(bank.map((e) => e.question.id)).toContain('old0');
    expect(bank.map((e) => e.question.id)).toContain('brand-new');
    expect(bank).toHaveLength(MISTAKE_BANK_MAX_ENTRIES);
    expect(bank.find((e) => e.question.id === 'old0')?.missCount).toBe(2);
  });

  it('clear removes only the bank key, never anything else in storage', () => {
    const storage = memoryStorage();
    storage.setItem('some-other-key', 'keep me');
    recordMistakes([q('q1')], { q1: 'B' }, 'bcs', 'English', storage);
    clearMistakeBank(storage);
    expect(loadMistakeBank(storage)).toEqual([]);
    expect(storage.getItem('some-other-key')).toBe('keep me');
    expect(storage.keys()).toEqual(['some-other-key']);
  });

  it('corrupt stored JSON loads as an empty bank instead of throwing', () => {
    const storage = memoryStorage();
    storage.setItem(MISTAKE_BANK_KEY, '{not json');
    expect(loadMistakeBank(storage)).toEqual([]);
    expect(mistakeBankCount(storage)).toBe(0);
    // …and recording over it still works.
    const bank = recordMistakes([q('q1')], { q1: 'B' }, 'bcs', 'English', storage);
    expect(bank).toHaveLength(1);
  });

  it('mistakeBankQuestions returns the stored questions as a playable set', () => {
    const storage = memoryStorage();
    recordMistakes([q('q1'), q('q2')], { q1: 'B', q2: 'B' }, 'bcs', 'English', storage);
    const entries: MistakeEntry[] = loadMistakeBank(storage);
    const questions = mistakeBankQuestions(entries);
    expect(questions.map((x) => x.id)).toEqual(['q1', 'q2']);
    expect(questions[0].questionText).toBe('Question q1?');
    expect(questions[0].options).toHaveLength(4);
    expect(questions[0].correctLetter).toBe('A');
  });

  it('works with no storage at all (server / unavailable localStorage)', () => {
    expect(loadMistakeBank(null)).toEqual([]);
    expect(mistakeBankCount(null)).toBe(0);
    expect(recordMistakes([q('q1')], { q1: 'B' }, 'bcs', 'English', null)).toEqual([]);
    expect(() => clearMistakeBank(null)).not.toThrow();
  });
});

describe('mistake bank — Speak review helpers (1 Dec 2026)', () => {
  it('recordMistakeQuestions banks already-known-wrong questions without an answers map', () => {
    const storage = memoryStorage();
    const bank = recordMistakeQuestions([q('s1'), q('s2')], 'speak', 'speak-greetings', storage);
    expect(bank).toHaveLength(2);
    expect(bank[0].exam).toBe('speak');
    expect(bank[0].subject).toBe('speak-greetings');
    expect(bank[0].missCount).toBe(1);
    // Re-recording the same question bumps the count and keeps the original exam.
    const again = recordMistakeQuestions([q('s1')], 'speak', 'speak-greetings', storage);
    expect(again.find((e) => e.question.id === 's1')?.missCount).toBe(2);
    expect(again.find((e) => e.question.id === 's1')?.exam).toBe('speak');
  });

  it('recordMistakeQuestions with no storage returns an empty bank', () => {
    expect(recordMistakeQuestions([q('s1')], 'speak', 'speak-greetings', null)).toEqual([]);
  });

  it('removeMistakes drops only the named questions', () => {
    const storage = memoryStorage();
    recordMistakes([q('q1'), q('q2'), q('q3')], { q1: 'B', q2: 'B', q3: 'B' }, 'bcs', 'English', storage);
    const kept = removeMistakes(['q2'], storage);
    expect(kept.map((e) => e.question.id)).toEqual(['q1', 'q3']);
    expect(loadMistakeBank(storage).map((e) => e.question.id)).toEqual(['q1', 'q3']);
  });

  it('sortMistakesForReview orders most-missed first, then oldest first', () => {
    const storage = memoryStorage();
    recordMistakes([q('a'), q('b'), q('c')], { a: 'B', b: 'B', c: 'B' }, 'speak', 'speak-greetings', storage);
    // Miss 'b' twice more so it is most-missed.
    recordMistakeQuestions([q('b')], 'speak', 'speak-greetings', storage);
    recordMistakeQuestions([q('b')], 'speak', 'speak-greetings', storage);
    const sorted = sortMistakesForReview(loadMistakeBank(storage));
    expect(sorted[0].question.id).toBe('b');
    expect(sorted[0].missCount).toBe(3);
    // 'a' and 'c' both missed once; the older one ('a') comes first.
    expect(sorted.slice(1).map((e) => e.question.id)).toEqual(['a', 'c']);
  });

  it('spaced review: correct schedules 1/3/7 days then graduates; wrong resets', () => {
    const storage = memoryStorage();
    recordMistakeQuestions([q('s1')], 'speak', 'speak', storage);
    const t0 = new Date('2026-12-20T10:00:00.000Z');
    const a = scheduleMistakeReview('s1', true, t0, storage);
    expect(a?.strength).toBe(1);
    expect(a?.dueAt).toBe('2026-12-21T10:00:00.000Z');
    expect(isMistakeDue(a!, t0)).toBe(false);
    expect(isMistakeDue(a!, new Date('2026-12-21T10:00:01.000Z'))).toBe(true);
    const b = scheduleMistakeReview('s1', true, t0, storage);
    expect(b?.strength).toBe(2);
    expect(b?.dueAt).toBe('2026-12-23T10:00:00.000Z');
    const c = scheduleMistakeReview('s1', false, t0, storage);
    expect(c?.strength).toBe(0);
    expect(c?.dueAt).toBe('2026-12-21T10:00:00.000Z');
    scheduleMistakeReview('s1', true, t0, storage);
    scheduleMistakeReview('s1', true, t0, storage);
    const sevenDay = scheduleMistakeReview('s1', true, t0, storage);
    expect(sevenDay?.strength).toBe(3);
    expect(sevenDay?.dueAt).toBe('2026-12-27T10:00:00.000Z');
    const grad = scheduleMistakeReview('s1', true, t0, storage);
    expect(grad).toBeNull();
    expect(loadMistakeBank(storage)).toEqual([]);
  });
});
