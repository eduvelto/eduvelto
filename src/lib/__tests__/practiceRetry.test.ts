import { describe, expect, it } from 'vitest';
import { practiceRetryWrongAnswers, practiceWrongIds } from '../practiceRetry';
import { loginWallCopy } from '../gating';

const qs = [
  { id: 'q1', correctLetter: 'A' as const },
  { id: 'q2', correctLetter: 'B' as const },
  { id: 'q3', correctLetter: 'C' as const },
];

describe('practice wrong-only retry (Batch 3)', () => {
  it('wrong ids exclude correct and unanswered', () => {
    expect(practiceWrongIds(qs, { q1: 'A', q2: 'D' })).toEqual(['q2']);
    expect(practiceWrongIds(qs, {})).toEqual([]);
    expect(practiceWrongIds(qs, { q1: 'A', q2: 'B', q3: 'C' })).toEqual([]);
  });

  it('retry clears only wrong answers, correct stay locked', () => {
    expect(practiceRetryWrongAnswers(qs, { q1: 'A', q2: 'D', q3: 'A' })).toEqual({ q1: 'A' });
    expect(practiceRetryWrongAnswers(qs, { q1: 'A' })).toEqual({ q1: 'A' });
  });

  it('practice copy offers guest practice, login only saves progress (22 Dec 2026)', () => {
    const c = loginWallCopy('practice');
    expect(c.titleBn).toContain('লগইন');
    expect(c.titleEn).toContain('Sign in');
    expect(c.bodyBn).toContain('লগইন ছাড়াই');
    expect(`${c.bodyBn} ${c.bodyEn}`).not.toMatch(/যাচাইকৃত|Verified|\d+\s*(টি প্রশ্ন|questions)/);
  });
});
