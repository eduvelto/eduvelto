// Eduvelto — Add Days to a Date tests (Calc batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  addToDate,
  formatBanglaDate,
  formatGregorian,
  formatIso,
  isValidDate,
  parseIsoDate,
  weekdayName,
  weekdayOf,
} from '../../tools/addDaysToDate';

describe('addToDate — days and weeks', () => {
  it('6 Dec 2026 + 30 days = 5 Jan 2027 (Tuesday)', () => {
    const r = addToDate({ year: 2026, month: 12, day: 6 }, 30, 'days', 'add');
    expect(r.iso).toBe('2027-01-05');
    expect(r.weekday).toBe(2);
    expect(weekdayName(r.weekday, 'en')).toBe('Tuesday');
    expect(r.clamped).toBe(false);
  });

  it('subtracts days too', () => {
    const r = addToDate({ year: 2026, month: 12, day: 6 }, 6, 'days', 'subtract');
    expect(r.iso).toBe('2026-11-30');
  });

  it('weeks are 7 days each', () => {
    const r = addToDate({ year: 2026, month: 12, day: 6 }, 2, 'weeks', 'add');
    expect(r.iso).toBe('2026-12-20');
  });

  it('adding zero days returns the same date', () => {
    const r = addToDate({ year: 2026, month: 12, day: 6 }, 0, 'days', 'add');
    expect(r.iso).toBe('2026-12-06');
    expect(r.weekday).toBe(0);
  });
});

describe('addToDate — business days', () => {
  it('Friday + 1 business day = Monday (weekend skipped)', () => {
    const r = addToDate({ year: 2026, month: 12, day: 4 }, 1, 'businessDays', 'add');
    expect(r.iso).toBe('2026-12-07');
    expect(weekdayName(r.weekday, 'en')).toBe('Monday');
  });

  it('Monday + 5 business days = next Monday', () => {
    const r = addToDate({ year: 2026, month: 12, day: 7 }, 5, 'businessDays', 'add');
    expect(r.iso).toBe('2026-12-14');
  });

  it('subtracting business days skips the weekend backwards', () => {
    const r = addToDate({ year: 2026, month: 12, day: 7 }, 1, 'businessDays', 'subtract');
    expect(r.iso).toBe('2026-12-04');
  });
});

describe('addToDate — months and years', () => {
  it('31 Jan + 1 month = 28 Feb, clamped, with the flag set', () => {
    const r = addToDate({ year: 2027, month: 1, day: 31 }, 1, 'months', 'add');
    expect(r.iso).toBe('2027-02-28');
    expect(r.clamped).toBe(true);
  });

  it('29 Feb 2028 + 1 year = 28 Feb 2029, clamped', () => {
    const r = addToDate({ year: 2028, month: 2, day: 29 }, 1, 'years', 'add');
    expect(r.iso).toBe('2029-02-28');
    expect(r.clamped).toBe(true);
  });

  it('same day number is kept when it exists', () => {
    const r = addToDate({ year: 2026, month: 12, day: 15 }, 2, 'months', 'add');
    expect(r.iso).toBe('2027-02-15');
    expect(r.clamped).toBe(false);
  });
});

describe('addToDate — validation', () => {
  it('rejects an invalid start date and an amount above 100000', () => {
    expect(() => addToDate({ year: 2026, month: 2, day: 30 }, 1, 'days', 'add')).toThrow('not a valid date');
    expect(() => addToDate({ year: 2026, month: 12, day: 6 }, 100001, 'days', 'add')).toThrow('0 to 100000');
    expect(() => addToDate({ year: 2026, month: 12, day: 6 }, 1.5, 'days', 'add')).toThrow('whole number');
  });
});

describe('formatting', () => {
  it('formats Gregorian and Bangla dates', () => {
    const d = { year: 2027, month: 1, day: 5 };
    expect(formatIso(d)).toBe('2027-01-05');
    expect(formatGregorian(d, 'en')).toBe('5 January 2027');
    expect(formatGregorian(d, 'bn')).toBe('৫ জানুয়ারি ২০২৭');
    expect(weekdayOf(d)).toBe(2);
  });

  it('Bangla date uses the shared calendar table (21 Feb 2027 = 8 Falgun 1433)', () => {
    expect(formatBanglaDate({ year: 2027, month: 2, day: 21 }, 'en')).toBe('8 Falgun 1433');
    expect(formatBanglaDate({ year: 2027, month: 2, day: 21 }, 'bn')).toBe('৮ ফাল্গুন ১৪৩৩');
    expect(formatBanglaDate({ year: 2027, month: 4, day: 14 }, 'en')).toBe('1 Boishakh 1434');
  });

  it('parseIsoDate accepts a good date and rejects a bad one', () => {
    expect(parseIsoDate('2026-12-06')).toEqual({ year: 2026, month: 12, day: 6 });
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('6 Dec 2026')).toBeNull();
    expect(isValidDate({ year: 2026, month: 2, day: 29 })).toBe(false);
    expect(isValidDate({ year: 2028, month: 2, day: 29 })).toBe(true);
  });
});
