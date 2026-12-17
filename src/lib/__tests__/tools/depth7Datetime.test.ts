// Depth-7 slice B (date/time/education) — regression tests.
// Hand-checks are in each test name/comment; DST dates are the
// published 2026 US transitions (spring forward 8 Mar, fall back
// 1 Nov) and London's (29 Mar / 25 Oct).
import { describe, expect, it } from 'vitest';
import { isoWeekNumber } from '../../tools/converterTools';
import {
  convertBetweenZones,
  resolveWallClock,
  wallClockInZoneToDate,
} from '../../tools/timeZones';
import { addToDate, parseIsoDate, weekdayOf } from '../../tools/addDaysToDate';
import { convertCgpaToPercentage } from '../../tools/cgpaToPercentage';
import { percentageToGpaCalculatorSpec } from '../../tools/specs/percentageToGpaCalculator';
import { formatStopwatch } from '../../tools/timerEngine';
import { calculateWorkingDays } from '../../tools/financeHealthTools';

describe('isoWeekNumber (week number calculator)', () => {
  it('27 Nov 2026 is ISO week 48 of 2026; 29 Dec 2025 is week 1 of 2026', () => {
    expect(isoWeekNumber(2026, 11, 27)).toEqual({ isoYear: 2026, week: 48 });
    expect(isoWeekNumber(2025, 12, 29)).toEqual({ isoYear: 2026, week: 1 });
    expect(isoWeekNumber(2027, 1, 1)).toEqual({ isoYear: 2026, week: 53 });
    expect(isoWeekNumber(2023, 1, 1)).toEqual({ isoYear: 2022, week: 52 });
  });

  it('years below 100 are not read as 19xx (0099-01-01 is week 1 of 99)', () => {
    expect(isoWeekNumber(99, 1, 1)).toEqual({ isoYear: 99, week: 1 });
    expect(isoWeekNumber(1, 1, 1)).toEqual({ isoYear: 1, week: 1 });
  });

  it('rejects year 0, years past 9999 and impossible dates', () => {
    expect(isoWeekNumber(0, 1, 1)).toBeNull();
    expect(isoWeekNumber(10000, 1, 1)).toBeNull();
    expect(isoWeekNumber(2026, 2, 30)).toBeNull();
    expect(isoWeekNumber(2026, 13, 1)).toBeNull();
  });
});

describe('time-zone conversion (DST honesty)', () => {
  it('labels UTC offsets: 15:00 Dhaka = 09:00 London in winter', () => {
    const out = convertBetweenZones('2026-11-27', '15:00', 'Asia/Dhaka', 'Europe/London');
    expect(out?.toLocal).toContain('09:00');
    expect(out?.fromOffset).toBe('UTC+06:00');
    expect(out?.toOffset).toBe('UTC+00:00');
    expect(out?.ambiguous).toBe(false);
  });

  it('summer offset: 15:00 Dhaka on 1 Jul 2026 = 10:00 London (UTC+01:00)', () => {
    const out = convertBetweenZones('2026-07-01', '15:00', 'Asia/Dhaka', 'Europe/London');
    expect(out?.toLocal).toContain('10:00');
    expect(out?.toOffset).toBe('UTC+01:00');
  });

  it('rejects impossible dates instead of rolling over (2026-02-30)', () => {
    expect(resolveWallClock('2026-02-30', '15:00', 'Asia/Dhaka').kind).toBe('invalid');
    expect(wallClockInZoneToDate('2026-02-30', '15:00', 'Asia/Dhaka')).toBeNull();
    expect(convertBetweenZones('2026-02-30', '15:00', 'Asia/Dhaka', 'Europe/London')).toBeNull();
    expect(resolveWallClock('2028-02-29', '15:00', 'Asia/Dhaka').kind).toBe('exact');
  });

  it('DST gap: 02:30 in New York on 8 Mar 2026 never occurs', () => {
    expect(resolveWallClock('2026-03-08', '02:30', 'America/New_York').kind).toBe('gap');
    expect(wallClockInZoneToDate('2026-03-08', '02:30', 'America/New_York')).toBeNull();
    // The hours either side of the gap exist.
    expect(resolveWallClock('2026-03-08', '01:30', 'America/New_York').kind).toBe('exact');
    expect(resolveWallClock('2026-03-08', '03:30', 'America/New_York').kind).toBe('exact');
    // London spring forward 29 Mar 2026, 01:00 -> 02:00.
    expect(resolveWallClock('2026-03-29', '01:30', 'Europe/London').kind).toBe('gap');
  });

  it('ambiguous: 01:30 in New York on 1 Nov 2026 happens twice, first is EDT', () => {
    const resolved = resolveWallClock('2026-11-01', '01:30', 'America/New_York');
    expect(resolved.kind).toBe('ambiguous');
    // First occurrence is 05:30 UTC (UTC-4); second would be 06:30 UTC.
    expect(resolved.instant?.toISOString()).toBe('2026-11-01T05:30:00.000Z');
    const out = convertBetweenZones('2026-11-01', '01:30', 'America/New_York', 'Asia/Dhaka');
    expect(out?.ambiguous).toBe(true);
    expect(out?.fromOffset).toBe('UTC-04:00');
    expect(out?.toLocal).toContain('11:30');
  });

  it('guide example: 23:00 Dhaka on 1 Jan = 17:00 London, 12:00 New York', () => {
    expect(convertBetweenZones('2026-01-01', '23:00', 'Asia/Dhaka', 'Europe/London')?.toLocal)
      .toContain('17:00');
    expect(convertBetweenZones('2026-01-01', '23:00', 'Asia/Dhaka', 'America/New_York')?.toLocal)
      .toContain('12:00');
  });
});

describe('addToDate (date adder)', () => {
  it('guide example: 16 Dec 2026 + 30 days = 15 Jan 2027, Friday', () => {
    const r = addToDate({ year: 2026, month: 12, day: 16 }, 30, 'days', 'add');
    expect(r.iso).toBe('2027-01-15');
    expect(r.weekday).toBe(5);
  });

  it('years below 100 keep their weekday (0001-01-01 was a Monday)', () => {
    expect(weekdayOf({ year: 1, month: 1, day: 1 })).toBe(1);
    expect(addToDate({ year: 99, month: 1, day: 1 }, 1, 'days', 'add').iso).toBe('0099-01-02');
  });

  it('rejects results outside 0001-9999 and year 0 starts', () => {
    expect(() => addToDate({ year: 2026, month: 1, day: 1 }, 100000, 'years', 'add'))
      .toThrow('outside the supported year range');
    expect(() => addToDate({ year: 2026, month: 1, day: 1 }, 100000, 'months', 'subtract'))
      .toThrow('outside the supported year range');
    expect(parseIsoDate('0000-01-01')).toBeNull();
  });
});

describe('CGPA to percentage', () => {
  it('proportional works on every scale: 3.5/4.0 = 87.5, 4.5/5.0 = 90', () => {
    expect(convertCgpaToPercentage(3.5, 4.0, 'proportional').percentage).toBe(87.5);
    expect(convertCgpaToPercentage(4.5, 5.0, 'proportional').percentage).toBe(90);
  });

  it('x9.5 / x10 on the 10-point scale: 8.5 -> 80.75 / 85', () => {
    expect(convertCgpaToPercentage(8.5, 10, 'x9.5').percentage).toBe(80.75);
    expect(convertCgpaToPercentage(8.5, 10, 'x10').percentage).toBe(85);
    expect(convertCgpaToPercentage(10, 10, 'x9.5').percentage).toBe(95);
  });

  it('x9.5 / x10 are rejected off the 10-point scale (no 33.25% answer)', () => {
    expect(() => convertCgpaToPercentage(3.5, 4.0, 'x9.5')).toThrow('10-point scale');
    expect(() => convertCgpaToPercentage(4.5, 5.0, 'x10')).toThrow('10-point scale');
  });
});

describe('percentage to GPA', () => {
  it('85% -> 4.25 on the 5.00 scale and 3.40 on the 4.00 scale', () => {
    const out = percentageToGpaCalculatorSpec.compute({ percentage: 85 });
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.headline).toBe('4.25');
      expect(out.tiles?.map((tile) => tile.value)).toContain('3.40');
    }
  });

  it('100% shows 5.00 / 4.00 (two decimals), 82.5% shows 4.13', () => {
    const top = percentageToGpaCalculatorSpec.compute({ percentage: 100 });
    if (top.ok) expect(top.headline).toBe('5.00');
    const decimal = percentageToGpaCalculatorSpec.compute({ percentage: 82.5 });
    if (decimal.ok) expect(decimal.headline).toBe('4.13');
  });
});

describe('formatStopwatch (stopwatch / quiz stopwatch)', () => {
  it('tenths under an hour, hours from one hour', () => {
    expect(formatStopwatch(83400)).toBe('01:23.4');
    expect(formatStopwatch(113400)).toBe('01:53.4');
    expect(formatStopwatch(3600000)).toBe('1:00:00.0');
    expect(formatStopwatch(5400000)).toBe('1:30:00.0'); // not "90:00.0"
    expect(formatStopwatch(0)).toBe('00:00.0');
  });
});

describe('calculateWorkingDays (adjacent)', () => {
  it('guide example: 2-6 Nov 2026, Fri-Sat weekend = 4 working days', () => {
    const out = calculateWorkingDays('2026-11-02', '2026-11-06', 'fri-sat', []);
    expect(out).toEqual({
      workingDays: 4, totalDays: 5, weekendDays: 1, holidayDays: 0, invalidHolidays: [],
    });
    const withHoliday = calculateWorkingDays('2026-11-02', '2026-11-06', 'fri-sat', ['2026-11-04']);
    expect(withHoliday?.workingDays).toBe(3);
  });

  it('unreadable holidays are named, not silently dropped; Bangla digits count', () => {
    const out = calculateWorkingDays('2026-11-02', '2026-11-06', 'fri-sat',
      ['2026-02-30', 'not-a-date', '২০২৬-১১-০৪']);
    expect(out?.invalidHolidays).toEqual(['2026-02-30', 'not-a-date']);
    expect(out?.holidayDays).toBe(1); // 4 Nov in Bangla digits
    expect(out?.workingDays).toBe(3);
  });
});
