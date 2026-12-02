// CGPA Target Planner — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import { CGPA_MAX, planCgpaTarget } from '../../tools/cgpaTarget';

describe('planCgpaTarget — worked example from the spec', () => {
  it('current 3.20 over 60 credits, target 3.50 over 120 total -> needed 3.80', () => {
    // Needed = (3.50 × 120 − 3.20 × 60) ÷ 60 = (420 − 192) ÷ 60 = 228 ÷ 60 = 3.80.
    const r = planCgpaTarget({
      currentCgpa: 3.2,
      completedCredits: 60,
      targetCgpa: 3.5,
      totalCredits: 120,
    });
    expect(r.neededGpa).toBe(3.8);
    expect(r.remainingCredits).toBe(60);
    expect(r.status).toBe('possible');
    // Max reachable = (192 + 4.00 × 60) ÷ 120 = 432 ÷ 120 = 3.60.
    expect(r.maxReachableCgpa).toBe(3.6);
    expect(r.earnedPoints).toBe(192);
    expect(r.targetPoints).toBe(420);
  });

  it('impossible target is flagged with the maximum reachable CGPA', () => {
    // Needed = (3.90 × 120 − 2.00 × 100) ÷ 20 = (468 − 200) ÷ 20 = 13.40 > 4.00.
    // Max reachable = (200 + 4.00 × 20) ÷ 120 = 280 ÷ 120 = 2.33.
    const r = planCgpaTarget({
      currentCgpa: 2.0,
      completedCredits: 100,
      targetCgpa: 3.9,
      totalCredits: 120,
    });
    expect(r.status).toBe('impossible');
    expect(r.neededGpa).toBe(13.4);
    expect(r.maxReachableCgpa).toBe(2.33);
  });

  it('already-secured target is flagged when the needed GPA is below 0', () => {
    // Needed = (1.00 × 120 − 3.00 × 90) ÷ 30 = (120 − 270) ÷ 30 = −5.00 < 0.
    const r = planCgpaTarget({
      currentCgpa: 3.0,
      completedCredits: 90,
      targetCgpa: 1.0,
      totalCredits: 120,
    });
    expect(r.status).toBe('secured');
    expect(r.neededGpa).toBe(-5);
  });

  it('target equal to current CGPA needs exactly the current CGPA', () => {
    // Needed = (3.00 × 120 − 3.00 × 60) ÷ 60 = 180 ÷ 60 = 3.00.
    const r = planCgpaTarget({
      currentCgpa: 3.0,
      completedCredits: 60,
      targetCgpa: 3.0,
      totalCredits: 120,
    });
    expect(r.neededGpa).toBe(3);
    expect(r.status).toBe('possible');
  });
});

describe('CGPA constants', () => {
  it('the CGPA scale tops out at 4.00', () => {
    expect(CGPA_MAX).toBe(4);
  });
});

describe('planCgpaTarget validation', () => {
  const base = { currentCgpa: 3.2, completedCredits: 60, targetCgpa: 3.5, totalCredits: 120 };

  it('rejects CGPAs outside 0–4.00, zero completed credits, and total <= completed', () => {
    expect(() => planCgpaTarget({ ...base, currentCgpa: 4.01 })).toThrow(/currentCgpa/);
    expect(() => planCgpaTarget({ ...base, currentCgpa: -0.1 })).toThrow(/currentCgpa/);
    expect(() => planCgpaTarget({ ...base, targetCgpa: 4.5 })).toThrow(/targetCgpa/);
    expect(() => planCgpaTarget({ ...base, completedCredits: 0 })).toThrow(/completedCredits/);
    expect(() => planCgpaTarget({ ...base, totalCredits: 60 })).toThrow(/totalCredits/);
    expect(() => planCgpaTarget({ ...base, totalCredits: 40 })).toThrow(/totalCredits/);
  });
});
