// Depth-6 slice A — geometry/date/time edge fixes (17 Dec 2026).
import { describe, expect, it } from 'vitest';
import { areaOf, volumeOf, pythagoras, solveTriangle, circleFromRadius, circleFromArea } from '../../tools/mathTools';
import { dateDifference, addDays, parseDuration, formatDuration, durationBetween, addDurations, DURATION_LIMIT_MS } from '../../tools/dateTimeTools';
import { isLeapYear, neighbouringLeapYears } from '../../tools/converterTools';

describe('geometry overflow / underflow', () => {
  it('area: trapezium a=b=1e308, h=2 is 2e308→too large, h=1 fits; triangle halving first', () => {
    expect(areaOf('trapezium', { a: 1e308, b: 1e308, height: 1 })?.area).toBe(1e308);
    expect(areaOf('triangle', { base: 1.5e154, height: 1.5e154 })?.area).toBeCloseTo(1.125e308, -300);
    expect(areaOf('rectangle', { length: 1e308, width: 1e308 })).toBeNull();
    expect(areaOf('rectangle', { length: 1e-200, width: 1e-200 })).toBeNull(); // underflows to 0
    expect(areaOf('rectangle', { length: 10, width: 5 })?.perimeter).toBe(30);
    expect(areaOf('triangle', { base: 8, height: 5 })?.perimeter).toBeNull();
    expect(areaOf('ellipse', { a: 1e308, b: 0.5 })?.area).toBeCloseTo(Math.PI * 5e307, -300);
  });
  it('volume: huge×huge×tiny fits; surface areas; pyramid surface undetermined', () => {
    expect(volumeOf('cuboid', { length: 1e200, width: 1e200, height: 1e-100 })?.volume).toBeCloseTo(1e300, -290);
    expect(volumeOf('cylinder', { radius: 1e200, height: 1e-100 })?.volume).toBeCloseTo(Math.PI * 1e300, -290);
    expect(volumeOf('cube', { side: 1e200 })).toBeNull();
    expect(volumeOf('cube', { side: 5 })?.surfaceArea).toBe(150);
    expect(volumeOf('sphere', { radius: 3 })?.surfaceArea).toBeCloseTo(113.097336, 5);
    expect(volumeOf('pyramid', { length: 6, width: 4, height: 10 })?.surfaceArea).toBeNull();
  });
  it('pythagoras: hypot keeps 1e308 legs finite; angles/area/perimeter', () => {
    expect(pythagoras(1e308, 1e308, null)?.value).toBeCloseTo(Math.SQRT2 * 1e308, -300);
    expect(pythagoras(1.5e308, 1.5e308, null)).toBeNull();
    expect(pythagoras(null, 4, 5)).toMatchObject({ value: 3, area: 6, perimeter: 12 });
    expect(pythagoras(3, 4, null)?.angleA).toBeCloseTo(36.869898, 5);
    expect(pythagoras(0, 4, null)).toBeNull();
    expect(pythagoras(Number.NaN, 4, null)).toBeNull();
  });
  it('triangle SAS obtuse angle is not the asin supplement (a=5,b=3,C=30 → A≈118.015246)', () => {
    const r = solveTriangle({ a: 5, b: 3, C: 30 });
    expect(r?.A).toBeCloseTo(118.015246, 5);
    expect(r?.kind).toBe('obtuse');
    expect(r?.area).toBeCloseTo(3.75, 6);
  });
  it('triangle SSS at 1e308 scale and invalid supplied values rejected', () => {
    const r = solveTriangle({ a: 1e308, b: 1e308, c: 1e308 });
    expect(r?.A).toBeCloseTo(60, 5);
    expect(r?.sidesKind).toBe('equilateral');
    expect(solveTriangle({ a: 3, b: 4, c: 5, A: 200 })).toBeNull();
    expect(solveTriangle({ a: -3, b: 4, C: 90 })).toBeNull();
    expect(solveTriangle({ a: 3, b: 4, c: 5 })).toMatchObject({ area: 6, perimeter: 12, kind: 'right', sidesKind: 'scalene' });
  });
  it('circle: Infinity/zero results rejected; from area', () => {
    expect(circleFromRadius(1e308)).toBeNull();
    expect(circleFromRadius(1e-200)).toBeNull();
    expect(circleFromArea(Math.PI * 25)).toMatchObject({ radius: 5, diameter: 10 });
    expect(circleFromArea(0)).toBeNull();
  });
});

describe('date difference / add days', () => {
  it('impossible dates rejected instead of rolling over', () => {
    expect(() => dateDifference('2026-02-30', '2026-03-05')).toThrow(/not a real calendar date/);
    expect(() => dateDifference('2026-13-01', '2026-12-01')).toThrow(/not a real calendar date/);
    expect(() => addDays('2023-02-29', 1)).toThrow(/not a real calendar date/);
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });
  it('guide example recomputed: 25→29 Nov 2026 = 4 days, 2 working (Fri–Sat weekend, end excluded)', () => {
    const r = dateDifference('2026-11-25', '2026-11-29');
    expect(r).toMatchObject({ days: 4, workingDays: 2, weekends: 2, weeks: 0, weekRemainderDays: 4 });
  });
  it('reversed span signs and week remainder; huge span is O(1)', () => {
    expect(dateDifference('2026-12-11', '2026-12-01')).toMatchObject({ days: -10, weeks: -1, weekRemainderDays: -3 });
    const r = dateDifference('0001-01-01', '9999-12-31');
    expect(r.workingDays + r.weekends).toBe(r.days);
  });
  it('addDays validates whole days and year range', () => {
    expect(() => addDays('2026-11-27', 1.5)).toThrow(/whole number/);
    expect(() => addDays('9999-12-31', 1)).toThrow(/year range/);
    expect(addDays('2026-11-27', -30)).toBe('2026-10-28');
    expect(addDays('0099-12-31', 1)).toBe('0100-01-01');
  });
});

describe('durations', () => {
  it('strict parsing: junk, partial units and stray text rejected', () => {
    expect(() => parseDuration('90m junk')).toThrow(/Could not read/);
    expect(() => parseDuration('1h30')).toThrow(/Could not read/);
    expect(() => parseDuration('1.5.2h')).toThrow(/Could not read/);
    expect(() => parseDuration('abc')).toThrow(/Could not read/);
  });
  it('Bangla digits, days/weeks, negative subtraction, fractional seconds', () => {
    expect(parseDuration('৯০m')).toBe(90 * 60 * 1000);
    expect(parseDuration('১:৩০:০০')).toBe(5400 * 1000);
    expect(parseDuration('2d')).toBe(2 * 86400 * 1000);
    expect(parseDuration('1w')).toBe(7 * 86400 * 1000);
    expect(parseDuration('-30m')).toBe(-30 * 60 * 1000);
    expect(addDurations([parseDuration('1h'), parseDuration('-30m')])).toBe(30 * 60 * 1000);
    expect(parseDuration('1.5s')).toBe(1500);
  });
  it('overflow capped; format keeps milliseconds and never -0s', () => {
    expect(() => parseDuration('1000000h')).toThrow(/too large/);
    expect(() => addDurations([DURATION_LIMIT_MS, 1])).toThrow(/too large/);
    expect(formatDuration(1500)).toBe('1s 500ms');
    expect(formatDuration(-500)).toBe('-500ms');
    expect(formatDuration(0)).toBe('0s');
    expect(() => formatDuration(Number.NaN)).toThrow(/finite/);
  });
  it('durationBetween accepts seconds and Bangla digits', () => {
    expect(durationBetween('০৯:৩০:৩০', '17:45:30')).toBe((8 * 3600 + 15 * 60) * 1000);
    expect(() => durationBetween('24:00', '25:00')).toThrow(/valid time/);
  });
});

describe('leap year range and neighbours', () => {
  it('year 0, negatives and huge years rejected', () => {
    expect(isLeapYear(0)).toBeNull();
    expect(isLeapYear(-4)).toBeNull();
    expect(isLeapYear(1e21)).toBeNull();
    expect(isLeapYear(2028)).toBe(true);
    expect(isLeapYear(2100)).toBe(false);
  });
  it('neighbouring leap years skip 2100', () => {
    expect(neighbouringLeapYears(2026)).toEqual({ previous: 2024, next: 2028 });
    expect(neighbouringLeapYears(2097)).toEqual({ previous: 2096, next: 2104 });
    expect(neighbouringLeapYears(0)).toBeNull();
  });
});
