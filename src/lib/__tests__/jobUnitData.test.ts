// Eduvelto — job exam profile data tests (5 Dec 2026).
//
// Pins the Verified line for the NEW job template:
// - Every profile carries a circular source string (no sourceless
//   numbers).
// - Salary rows: grade 1–20, basic pay positive, 2026 basic above
//   2015 basic where both exist.
// - Trend rows: positive values; yearly rows have one value per
//   year and the scale covers the largest value.
// - The age checker math: completed years decide; exactly at the
//   min/max is eligible; invalid or future dates return null.
// - All 15 job hubs have a profile (stubs included — a stub renders
//   the honest "যাচাই হয়নি" state, never invented figures).

import { describe, expect, it } from 'vitest';
import {
  JOB_UNIT_PROFILES,
  checkJobAge,
  jobAgeAt,
  jobUnitProfile,
} from '../jobUnitData';

describe('jobUnitProfile', () => {
  it('returns the BCS profile and null for unknown keys', () => {
    const bcs = jobUnitProfile('bcs');
    expect(bcs?.postsBn).toContain('২,১৫০');
    expect(bcs?.feeBn).toBe('৳২০০ (কোটা ৳৫০)');
    expect(bcs?.age?.minAge).toBe(21);
    expect(bcs?.age?.maxAge).toBe(32);
    expect(jobUnitProfile('nope')).toBeNull();
  });

  it('covers all 15 job hubs', () => {
    const slugs = [
      'bcs', 'bank', 'primary-teacher', 'ntrca', 'dgfood',
      'bpsc-non-cadre', 'cag', 'bfsa', 'others', 'ministries',
      'defence', 'autonomous', 'private-ngo', 'it-professional',
      'grade-11-20',
    ];
    expect(Object.keys(JOB_UNIT_PROFILES).sort()).toEqual(slugs.sort());
    for (const slug of slugs) {
      expect(jobUnitProfile(slug)?.slug).toBe(slug);
    }
  });

  it('every profile carries a circular source string', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      expect(p.circularSourceBn.length, `${key} circularSourceBn`).toBeGreaterThan(10);
      expect(p.circularSourceEn.length, `${key} circularSourceEn`).toBeGreaterThan(10);
    }
  });

  it('every salary row has a sane grade and positive basic pay', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      for (const row of p.salary?.rows ?? []) {
        expect(row.grade, `${key} grade`).toBeGreaterThanOrEqual(1);
        expect(row.grade, `${key} grade`).toBeLessThanOrEqual(20);
        expect(row.basic2015, `${key} basic2015`).toBeGreaterThan(0);
        if (row.basic2026 !== undefined) {
          expect(row.basic2026, `${key} basic2026 > 2015`).toBeGreaterThan(row.basic2015);
        }
        if (row.maxBasic2015 !== undefined) {
          expect(row.maxBasic2015, `${key} max > basic`).toBeGreaterThan(row.basic2015);
        }
      }
      if (p.salary) {
        expect(p.salary.sourceBn.length, `${key} salary source`).toBeGreaterThan(10);
      }
    }
  });

  it('trend rows are positive and the scale covers the largest value', () => {
    for (const [key, p] of Object.entries(JOB_UNIT_PROFILES)) {
      const trend = p.trend;
      if (!trend) continue;
      if (trend.kind === 'yearly') {
        expect(trend.years?.length, `${key} years`).toBeGreaterThan(0);
      }
      for (const row of trend.rows) {
        for (const v of row.values) {
          expect(v, `${key} trend value`).toBeGreaterThan(0);
          expect(v, `${key} trend value <= scale`).toBeLessThanOrEqual(trend.scale);
        }
        if (trend.kind === 'yearly') {
          expect(row.values.length, `${key} yearly values`).toBe(trend.years!.length);
        }
      }
      expect(trend.sourceBn.length, `${key} trend source`).toBeGreaterThan(10);
    }
  });

  it('BCS yearly trend has 5 values per subject (43rd–47th)', () => {
    const trend = jobUnitProfile('bcs')!.trend!;
    expect(trend.kind).toBe('yearly');
    expect(trend.years).toEqual(['৪৩তম', '৪৪তম', '৪৫তম', '৪৬তম', '৪৭তম']);
    const english = trend.rows.find((r) => r.subjectEn === 'English')!;
    expect(english.values).toEqual([35, 32, 34, 31, 35]);
  });
});

describe('jobAgeAt', () => {
  it('counts completed years and remaining months', () => {
    expect(jobAgeAt(new Date('2000-06-15T00:00:00'), new Date('2025-11-01T00:00:00'))).toEqual({
      years: 25,
      months: 4,
    });
    // Birthday not yet reached this year.
    expect(jobAgeAt(new Date('2000-12-15T00:00:00'), new Date('2025-11-01T00:00:00'))).toEqual({
      years: 24,
      months: 10,
    });
  });

  it('rejects invalid and future dates', () => {
    expect(jobAgeAt(new Date('invalid'), new Date('2025-11-01T00:00:00'))).toBeNull();
    expect(jobAgeAt(new Date('2030-01-01T00:00:00'), new Date('2025-11-01T00:00:00'))).toBeNull();
  });
});

describe('checkJobAge', () => {
  const rule = { minAge: 21, maxAge: 32, sourceBn: 'x', sourceEn: 'x' };
  const asOf = new Date('2025-11-01T00:00:00');

  it('eligible inside the window, too young below, too old above', () => {
    expect(checkJobAge(rule, new Date('2000-01-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    expect(checkJobAge(rule, new Date('2010-01-01T00:00:00'), asOf)?.verdict).toBe('too-young');
    expect(checkJobAge(rule, new Date('1990-01-01T00:00:00'), asOf)?.verdict).toBe('too-old');
  });

  it('exactly at the min and max ages is eligible (completed years decide)', () => {
    expect(checkJobAge(rule, new Date('2004-11-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    expect(checkJobAge(rule, new Date('1993-11-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    // 32 years 11 months is still 32.
    expect(checkJobAge(rule, new Date('1992-12-01T00:00:00'), asOf)?.verdict).toBe('eligible');
    // 33 completed years is too old.
    expect(checkJobAge(rule, new Date('1992-10-31T00:00:00'), asOf)?.verdict).toBe('too-old');
  });

  it('returns null for an invalid birth date', () => {
    expect(checkJobAge(rule, new Date('invalid'), asOf)).toBeNull();
  });
});
