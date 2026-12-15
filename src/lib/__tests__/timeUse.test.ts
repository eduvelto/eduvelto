import { describe, expect, it } from 'vitest';
import { calculateTimeUse } from '../tools/timeUse';

const defaults = {
  ageYears: 20,
  smartphoneYears: 7,
  sleepMinutes: 7 * 60,
  prayerMinutes: 30,
  studyWorkMinutes: 5 * 60,
  exerciseMinutes: 15,
  familyMinutes: 60,
  phoneMinutes: 4 * 60,
};

describe('calculateTimeUse', () => {
  it('leaves 6h 15m on the default day', () => {
    const r = calculateTimeUse(defaults);
    expect(r.accountedMinutes).toBe(1065);
    expect(r.remainingMinutes).toBe(375);
    expect(r.segments.reduce((s, x) => s + x.minutes, 0)).toBe(1440);
    expect(r.segments.reduce((s, x) => s + x.percent, 0)).toBeCloseTo(100);
  });

  it('adds phone time up over a year and over smartphone years', () => {
    const r = calculateTimeUse(defaults);
    expect(r.phoneHoursPerYear).toBe(1460);
    expect(r.phoneDaysPerYear).toBeCloseTo(60.83, 2);
    expect(r.phoneHoursSoFar).toBe(10220);
    expect(r.phoneYearsSoFar).toBeCloseTo(1.17, 2);
    expect(r.savedDaysPerYearCuttingOneHour).toBeCloseTo(15.21, 2);
  });

  it('rejects an overfilled day and impossible smartphone years', () => {
    expect(() =>
      calculateTimeUse({ ...defaults, sleepMinutes: 20 * 60 }),
    ).toThrow('day overfilled');
    expect(() =>
      calculateTimeUse({ ...defaults, smartphoneYears: 25 }),
    ).toThrow('smartphoneYears exceeds ageYears');
    expect(() => calculateTimeUse({ ...defaults, phoneMinutes: -1 })).toThrow();
  });

  it('caps the one-hour saving at the actual phone time', () => {
    const r = calculateTimeUse({ ...defaults, phoneMinutes: 30 });
    expect(r.savedDaysPerYearCuttingOneHour).toBeCloseTo(7.6, 1);
  });
});
