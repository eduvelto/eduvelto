// Depth-5 slice B (education/job) — regression tests, 17 Dec 2026.
// Every expected value hand-computed.
import { describe, it, expect } from 'vitest';
import { calculateAttendance } from '../../tools/attendance';
import { calculateNegativeMarking } from '../../tools/negativeMarking';
import { buildRoutine, parseRoutineSubjects } from '../../tools/studyRoutine';
import { nextPomodoroPhase, pomodoroPhaseSeconds, POMODORO_DEFAULTS } from '../../tools/pomodoro';
import { convertSalary, hourlyToSalary } from '../../tools/salaryToHourly';
import { estimateReading, formatReadingDuration } from '../../tools/readingTime';
import { buildApplicationLetter, isValidLetterDate, type ApplicationLetterInput } from '../../tools/applicationLetter';

describe('attendance float guard', () => {
  it('target 80, 0/1 -> 4 classes (4/5 = 80%), not 5', () => {
    expect(calculateAttendance(0, 1, 80).classesNeeded).toBe(4);
  });
  it('target 90, 0/1 -> 9 classes (9/10 = 90%), not 10', () => {
    expect(calculateAttendance(0, 1, 90).classesNeeded).toBe(9);
  });
  it('target 70, 109/187 -> 73 needed, not 74', () => {
    // (109+73)/(187+73) = 182/260 = 70% exactly.
    expect(calculateAttendance(109, 187, 70).classesNeeded).toBe(73);
  });
  it('can-miss is maximal: 80/100 target 75 -> 6 (80/106 = 75.47%, 80/107 = 74.77%)', () => {
    expect(calculateAttendance(80, 100, 75).classesCanMiss).toBe(6);
  });
  it('rejects absurd totals and 100% target', () => {
    expect(() => calculateAttendance(0, 2_000_000, 75)).toThrow();
    expect(() => calculateAttendance(50, 100, 100)).toThrow();
    expect(() => calculateAttendance(-1, 100, 75)).toThrow();
    expect(() => calculateAttendance(50, 0, 75)).toThrow();
  });
});

describe('negative marking rounding', () => {
  it('3 correct x 1.1 marks -> raw 3.3, not 3.3000000000000003', () => {
    const r = calculateNegativeMarking({ totalQuestions: 10, attempted: 3, correct: 3, marksPerQuestion: 1.1, negativePerWrong: 0.5 });
    expect(r.rawScore).toBe(3.3);
    expect(r.maxScore).toBe(11);
    expect(r.finalScore).toBe(3.3);
  });
  it('rejects negative/NaN/huge inputs', () => {
    const base = { totalQuestions: 100, attempted: 50, correct: 40, marksPerQuestion: 1, negativePerWrong: 0.5 };
    expect(() => calculateNegativeMarking({ ...base, negativePerWrong: -0.5 })).toThrow();
    expect(() => calculateNegativeMarking({ ...base, marksPerQuestion: Number.NaN })).toThrow();
    expect(() => calculateNegativeMarking({ ...base, totalQuestions: 200_000, attempted: 0, correct: 0 })).toThrow();
  });
});

describe('study routine', () => {
  it('days are returned in week order even if toggled back on last', () => {
    const r = buildRoutine([{ name: 'Bangla', hoursPerWeek: 2 }], ['Friday', 'Saturday'], 16);
    expect(r.slots.map((s) => s.day)).toEqual(['Saturday', 'Friday']);
  });
  it('leftover block starts after first day ends, not after last day', () => {
    // A: 1h over 3 days -> per-day block max(30, round(20/30)*30=30)
    // so day1 30, day2 30, day3 0. B: 10h -> 210/day x2 + 180 = 600.
    // No leftover here; use C: 2.5h over 3 days -> block 60,60,30.
    const r = buildRoutine(
      [{ name: 'A', hoursPerWeek: 1 }, { name: 'B', hoursPerWeek: 2.5 }],
      ['Saturday', 'Sunday', 'Monday'], 16,
    );
    const sat = r.slots.filter((s) => s.day === 'Saturday');
    // Saturday blocks must not overlap.
    const sorted = [...sat].sort((a, b) => a.startHour - b.startHour);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].startHour).toBeGreaterThanOrEqual(
        sorted[i - 1].startHour + sorted[i - 1].durationMin / 60 - 1e-9,
      );
    }
    const totalMin = r.slots.reduce((sum, s) => sum + s.durationMin, 0);
    expect(totalMin).toBe(210); // 1h + 2.5h
  });
  it('routine past midnight throws instead of printing 25:00', () => {
    expect(() => buildRoutine([{ name: 'Bangla', hoursPerWeek: 20 }], ['Saturday'], 16)).toThrow(/midnight/);
  });
  it('unknown day and >168h subject are rejected/dropped', () => {
    expect(() => buildRoutine([{ name: 'Bangla', hoursPerWeek: 2 }], ['Funday'], 16)).toThrow();
    expect(() => buildRoutine([{ name: 'Bangla', hoursPerWeek: 200 }], ['Saturday'], 16)).toThrow();
  });
  it('parse: Bangla digits, comma in subject name, invalid lines reported', () => {
    const r = parseRoutineSubjects('বাংলা, ৫\nEnglish, Grammar, 4\nno hours here\nMath, -2\nScience, ৩.৫');
    expect(r.subjects).toEqual([
      { name: 'বাংলা', hoursPerWeek: 5 },
      { name: 'English, Grammar', hoursPerWeek: 4 },
      { name: 'Science', hoursPerWeek: 3.5 },
    ]);
    expect(r.invalidLines).toEqual(['no hours here', 'Math, -2']);
  });
});

describe('pomodoro engine', () => {
  it('skipping before any completed session gives short break, not long', () => {
    expect(nextPomodoroPhase('focus', 0)).toBe('shortBreak');
    expect(nextPomodoroPhase('focus', 4)).toBe('longBreak');
    expect(nextPomodoroPhase('focus', 8)).toBe('longBreak');
    expect(nextPomodoroPhase('shortBreak', 4)).toBe('focus');
  });
  it('phase seconds reject 0 / negative / fractional / huge minutes', () => {
    for (const bad of [0, -5, 2.5, 9999, Number.NaN]) {
      expect(() => pomodoroPhaseSeconds('focus', { ...POMODORO_DEFAULTS, focusMin: bad })).toThrow();
    }
    expect(pomodoroPhaseSeconds('focus', { ...POMODORO_DEFAULTS, focusMin: 180 })).toBe(10800);
  });
});

describe('salary bounds', () => {
  it('hours per week above 168 rejected both directions', () => {
    expect(() => convertSalary({ amount: 50000, period: 'monthly', hoursPerWeek: 200 })).toThrow(/168/);
    expect(() => hourlyToSalary({ hourlyRate: 300, hoursPerWeek: 169 })).toThrow(/168/);
  });
  it('overflow amount rejected instead of Infinity', () => {
    expect(() => convertSalary({ amount: 1e308, period: 'monthly', hoursPerWeek: 40 })).toThrow();
    expect(() => hourlyToSalary({ hourlyRate: 1e308, hoursPerWeek: 40 })).toThrow();
  });
  it('zero salary is still a valid conversion', () => {
    expect(convertSalary({ amount: 0, period: 'monthly', hoursPerWeek: 40 }).hourly).toBe(0);
  });
});

describe('reading time', () => {
  it('1000 words at 200 wpm -> 300s reading, ~429s speaking, 2 pages', () => {
    const r = estimateReading(1000, 200);
    expect(r.readingSeconds).toBe(300);
    expect(r.speakingSeconds).toBe(429); // 1000/140*60 = 428.57
    expect(r.pages).toBe(2);
  });
  it('duration shows hours and Bangla units', () => {
    expect(formatReadingDuration(5400, 'en')).toBe('1 h 30 min');
    expect(formatReadingDuration(330, 'bn')).toBe('৫ মিনিট ৩০ সেকেন্ড');
    expect(formatReadingDuration(45, 'en')).toBe('45 sec');
    expect(formatReadingDuration(0, 'bn')).toBe('০ সেকেন্ড');
  });
  it('rejects impossible speed / word count', () => {
    expect(() => estimateReading(100, 0)).toThrow();
    expect(() => estimateReading(-5, 200)).toThrow();
    expect(() => estimateReading(100, Number.NaN)).toThrow();
  });
});

describe('application letter validation', () => {
  const base: ApplicationLetterInput = {
    applicantName: 'Rahim Uddin', address: '', phone: '', email: '',
    date: '2026-11-28', recipientTitle: '', recipientName: '',
    organization: 'Eduvelto', post: 'Assistant Teacher', reference: '',
    points: [], closing: 'sincerely',
  };
  it('impossible date 2026-02-30 is reported, not printed', () => {
    expect(isValidLetterDate('2026-02-30')).toBe(false);
    expect(isValidLetterDate('2026-02-28')).toBe(true);
    const r = buildApplicationLetter('en', { ...base, date: '2026-02-30' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.missing).toContain('date');
  });
  it('mistyped email is reported; empty email is fine', () => {
    const bad = buildApplicationLetter('en', { ...base, email: 'rahim@' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.missing).toContain('email');
    expect(buildApplicationLetter('en', base).ok).toBe(true);
  });
  it('duplicate points and pasted newlines are cleaned', () => {
    const r = buildApplicationLetter('en', {
      ...base,
      applicantName: 'Rahim\nUddin',
      points: ['BBA degree', 'BBA degree', '  Two   years experience '],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.letter).toContain('Rahim Uddin');
    expect(r.letter.match(/BBA degree/g)).toHaveLength(1);
    expect(r.letter).toContain('Two years experience');
  });
});
