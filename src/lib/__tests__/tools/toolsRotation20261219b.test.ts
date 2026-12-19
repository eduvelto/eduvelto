// Eduvelto — tools rotation regression, second slot 19 Dec 2026.
// Prepared 19 Dec 06:19 Dhaka while the worktree was busy; moved
// into src/lib/__tests__/tools/ the same morning (import paths
// fixed to relative).
// Tools: cricket-required-run-rate-calculator +
// exam-marks-needed-calculator (neither tested earlier today:
// reading-speed, decibel, mobile-budget-picker, solar-panel were).
// Expected values are hand-checked arithmetic.
import { describe, expect, it } from 'vitest';
import { cricketRequiredRunRateCalculatorSpec } from '../../tools/specs/cricketRequiredRunRateCalculator';
import { examMarksNeededCalculatorSpec } from '../../tools/specs/examMarksNeededCalculator';

describe('cricket-required-run-rate-calculator regression (19 Dec 2026)', () => {
  const compute = cricketRequiredRunRateCalculatorSpec.compute;

  it('hand-checked rates: 60 off 36 = 10.00, 37 off 24 = 9.25, 10 off 60 = 1.00', () => {
    const at = (runsNeeded: number, ballsRemaining: number) => {
      const r = compute({ runsNeeded, ballsRemaining });
      return r.ok ? r.headline : null;
    };
    expect(at(60, 36)).toBe('10.00');
    expect(at(37, 24)).toBe('9.25');
    expect(at(10, 60)).toBe('1.00');
    expect(at(1, 1)).toBe('6.00');
    expect(at(500, 600)).toBe('5.00');
    // 100/49*6 = 12.2448… rounds to 12.24, never 12.25.
    expect(at(100, 49)).toBe('12.24');
    // 1 off 600 balls = 0.01 exactly — shown as 0.01, not 0.00.
    expect(at(1, 600)).toBe('0.01');
  });

  it('accepts Bangla-digit strings', () => {
    const r = compute({ runsNeeded: '৬০', ballsRemaining: '৩৬' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('10.00');
  });

  it('rejects zero, fractional, out-of-bounds, blank and boolean inputs', () => {
    expect(compute({ runsNeeded: 0, ballsRemaining: 36 }).ok).toBe(false);
    expect(compute({ runsNeeded: 60, ballsRemaining: 0 }).ok).toBe(false);
    expect(compute({ runsNeeded: 10.5, ballsRemaining: 36 }).ok).toBe(false);
    expect(compute({ runsNeeded: 60, ballsRemaining: 36.5 }).ok).toBe(false);
    expect(compute({ runsNeeded: 501, ballsRemaining: 36 }).ok).toBe(false);
    expect(compute({ runsNeeded: 60, ballsRemaining: 601 }).ok).toBe(false);
    expect(compute({ runsNeeded: '', ballsRemaining: 36 }).ok).toBe(false);
    expect(compute({ runsNeeded: true, ballsRemaining: 36 }).ok).toBe(false);
    expect(compute({ runsNeeded: Number.NaN, ballsRemaining: 36 }).ok).toBe(false);
  });
});

describe('exam-marks-needed-calculator regression (19 Dec 2026)', () => {
  const compute = examMarksNeededCalculatorSpec.compute;

  it('example: 1000 total, 320 obtained, 500 remaining, 80% target needs 480 = 96%', () => {
    const r = compute({ totalMarks: 1000, obtainedSoFar: 320, remainingMarks: 500, targetPct: 80 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('96%');
      expect(r.tiles?.some((t) => t.value === '480')).toBe(true);
    }
  });

  it('already past target needs 0%, even with no exams remaining', () => {
    const r = compute({ totalMarks: 1000, obtainedSoFar: 850, remainingMarks: 100, targetPct: 80 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('0%');
    const done = compute({ totalMarks: 1000, obtainedSoFar: 900, remainingMarks: 0, targetPct: 80 });
    expect(done.ok).toBe(true);
    if (done.ok) expect(done.headline).toBe('0%');
  });

  it('exact-fit 100% is possible; one mark short of possible is an error', () => {
    const exact = compute({ totalMarks: 500, obtainedSoFar: 200, remainingMarks: 300, targetPct: 100 });
    expect(exact.ok).toBe(true);
    if (exact.ok) expect(exact.headline).toBe('100%');
    // Needs 700 but only 500 remain.
    expect(compute({ totalMarks: 1000, obtainedSoFar: 100, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    // No exams remaining and target not reached.
    expect(compute({ totalMarks: 1000, obtainedSoFar: 700, remainingMarks: 0, targetPct: 80 }).ok).toBe(false);
  });

  it('needed % rounds UP so the shown figure is always enough', () => {
    // Target 33.333% of 300 = 99.999 marks; 99.999/300 = 33.333%.
    // Shown must be 33.34% (33.33% of 300 = 99.99 < 99.999).
    const r = compute({ totalMarks: 300, obtainedSoFar: 0, remainingMarks: 300, targetPct: 33.333 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('33.34%');
  });

  it('accepts Bangla-digit strings and half marks', () => {
    const r = compute({ totalMarks: '১০০০', obtainedSoFar: '৩২০', remainingMarks: '৫০০', targetPct: '৮০' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('96%');
    const half = compute({ totalMarks: 100, obtainedSoFar: 40.5, remainingMarks: 50, targetPct: 80 });
    expect(half.ok).toBe(true);
    if (half.ok) expect(half.headline).toBe('79%'); // needs 39.5 of 50
  });

  it('rejects inconsistent totals, out-of-range target, blank and boolean inputs', () => {
    // Obtained + remaining exceeds total.
    expect(compute({ totalMarks: 1000, obtainedSoFar: 600, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    expect(compute({ totalMarks: 1000, obtainedSoFar: 320, remainingMarks: 500, targetPct: 101 }).ok).toBe(false);
    expect(compute({ totalMarks: 0, obtainedSoFar: 0, remainingMarks: 0, targetPct: 80 }).ok).toBe(false);
    expect(compute({ totalMarks: 1000, obtainedSoFar: -1, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    expect(compute({ totalMarks: '', obtainedSoFar: 320, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
    expect(compute({ totalMarks: true, obtainedSoFar: 320, remainingMarks: 500, targetPct: 80 }).ok).toBe(false);
  });
});
