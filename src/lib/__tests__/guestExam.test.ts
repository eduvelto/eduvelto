// Guest free model test / quiz (owner order 22 Dec 2026).
import { describe, expect, it } from 'vitest';
import { GUEST_EXAM_OPTIONS, scoreGuestExam } from '../guestExam';
import { loginWallCopy } from '../gating';

describe('scoreGuestExam', () => {
  it('BCS pattern: −0.50 per wrong, unanswered free', () => {
    const r = scoreGuestExam({ correct: 20, wrong: 6, unanswered: 4, negativeMarking: 0.5 });
    expect(r).toMatchObject({ total: 30, deduction: 3, score: 17, percentage: 56.67 });
  });

  it('board MCQ pattern: no negative marking, deduction honestly 0', () => {
    const r = scoreGuestExam({ correct: 3, wrong: 2, unanswered: 1, negativeMarking: 0 });
    expect(r).toMatchObject({ total: 6, deduction: 0, score: 3, percentage: 50 });
  });

  it('Bank/Primary/NTRCA pattern: −0.25 per wrong', () => {
    const r = scoreGuestExam({ correct: 10, wrong: 4, unanswered: 0, negativeMarking: 0.25 });
    expect(r.deduction).toBe(1);
    expect(r.score).toBe(9);
  });

  it('refuses impossible inputs instead of guessing', () => {
    expect(() => scoreGuestExam({ correct: -1, wrong: 0, unanswered: 0, negativeMarking: 0 })).toThrow();
    expect(() => scoreGuestExam({ correct: 1.5, wrong: 0, unanswered: 0, negativeMarking: 0 })).toThrow();
    expect(() => scoreGuestExam({ correct: 1, wrong: 0, unanswered: 0, negativeMarking: 2 })).toThrow();
  });
});

describe('GUEST_EXAM_OPTIONS', () => {
  it('every guest option is a real login-free route with bn+en copy', () => {
    const routes = GUEST_EXAM_OPTIONS.map((o) => o.to);
    expect(routes).toContain('/jobs/syllabus-mock/bcs');
    expect(routes).not.toContain('/learn/practice'); // unrouted with class pages 22 Dec 2026
    expect(routes).toContain('/free-quiz');
    for (const o of GUEST_EXAM_OPTIONS) {
      expect(o.titleBn).toContain('লগইন ছাড়া');
      expect(o.bodyBn.length).toBeGreaterThan(0);
      expect(o.bodyEn.length).toBeGreaterThan(0);
      expect(o.negativeMarking).toBeGreaterThanOrEqual(0);
    }
    // BCS model test carries the verified −0.50 pattern.
    expect(GUEST_EXAM_OPTIONS.find((o) => o.id === 'bcs-model')?.negativeMarking).toBe(0.5);
  });

  it('no public copy carries a verification label or question count', () => {
    const all = GUEST_EXAM_OPTIONS.map((o) => `${o.titleBn} ${o.bodyBn} ${o.titleEn} ${o.bodyEn}`).join(' ');
    expect(all).not.toMatch(/যাচাইকৃত|Verified/);
  });
});

describe('login wall copy after the guest-exam order', () => {
  it('exam/practice walls no longer say there is no guest exam', () => {
    for (const kind of ['exam', 'practice'] as const) {
      const c = loginWallCopy(kind);
      expect(c.bodyBn).toContain('লগইন ছাড়াই');
      expect(c.bodyBn).not.toContain('অতিথি হিসেবে পরীক্ষা দেওয়ার ব্যবস্থা নেই');
      expect(c.bodyEn).not.toContain('no guest exam');
    }
  });
});
