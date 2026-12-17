import { describe, it, expect } from 'vitest';
import { examCountdown, examTargetIso, isoDateDaysFromNow, studyPlan, weeksAndDays } from '../../tools/examCountdown';

describe('examCountdown', () => {
  it('counts down to a date', () => {
    const c = examCountdown('2026-12-01', new Date(2026, 10, 27));
    expect(c.days).toBe(4);
    expect(c.totalHours).toBe(96);
    expect(c.daysAgo).toBe(0);
    expect(c.past).toBe(false);
  });
  it('optional exam time: 2026-12-01 10:00 from 2026-11-27 00:00 is 4d 10h, 106 total hours', () => {
    const c = examCountdown('2026-12-01', new Date(2026, 10, 27), '10:00');
    expect(c.days).toBe(4);
    expect(c.hours).toBe(10);
    expect(c.totalHours).toBe(106);
  });
  it('examTargetIso combines date and time, blank time stays date-only', () => {
    expect(examTargetIso('2026-12-01', '10:00')).toBe('2026-12-01T10:00:00');
    expect(examTargetIso('2026-12-01', '')).toBe('2026-12-01');
    expect(() => examTargetIso('2026-12-01', '25:00')).toThrow();
    expect(() => examTargetIso('2026-12-01', '10:75')).toThrow();
  });
  it('past date reports whole days ago and zero hours left', () => {
    const c = examCountdown('2026-11-20', new Date(2026, 10, 27, 12));
    expect(c.past).toBe(true);
    expect(c.daysAgo).toBe(7);
    expect(c.totalHours).toBe(0);
  });
  it('isoDateDaysFromNow(30) from 2026-11-27 is 2026-12-27', () => {
    expect(isoDateDaysFromNow(30, new Date(2026, 10, 27))).toBe('2026-12-27');
  });
  it('weeksAndDays(10) = 1 week 3 days', () => {
    expect(weeksAndDays(10)).toEqual({ weeks: 1, days: 3 });
  });
});

describe('studyPlan', () => {
  it('10 days 4 hours left at 4 h/day -> 11 study days, 44 study hours', () => {
    const totalMs = (10 * 24 + 4) * 3600000;
    expect(studyPlan(totalMs, 4)).toEqual({ studyDays: 11, totalStudyHours: 44 });
  });
  it('exactly 30 days at 2.5 h/day -> 30 study days, 75 study hours', () => {
    expect(studyPlan(30 * 86400000, 2.5)).toEqual({ studyDays: 30, totalStudyHours: 75 });
  });
  it('past exam leaves no study time', () => {
    expect(studyPlan(-86400000, 4)).toEqual({ studyDays: 0, totalStudyHours: 0 });
  });
  it('rejects an impossible hours-per-day rate', () => {
    expect(() => studyPlan(86400000, 0)).toThrow();
    expect(() => studyPlan(86400000, 25)).toThrow();
  });
});
