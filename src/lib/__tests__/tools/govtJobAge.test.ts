import { describe, it, expect } from 'vitest';
import {
  GOVT_JOB_AGE_REFERENCE,
  GOVT_JOB_BCS_MIN_AGE,
  GOVT_JOB_BCS_MAX_AGE,
  checkGovtJobAge,
} from '../../tools/govtJobAge';

describe('checkGovtJobAge', () => {
  it('DOB 2000-01-15 at 2026-11-27, limit 32 -> 26y 10m 12d, eligible, 6 years left', () => {
    const r = checkGovtJobAge('2000-01-15', 32, new Date(2026, 10, 27));
    expect(r.age.years).toBe(26);
    expect(r.age.months).toBe(10);
    expect(r.age.days).toBe(12);
    expect(r.eligible).toBe(true);
    expect(r.yearsLeft).toBe(6);
  });
  it('over the limit is not eligible', () => {
    expect(checkGovtJobAge('1990-01-01', 32, new Date(2026, 10, 27)).eligible).toBe(false);
  });
  it('age counts in completed years: eligible on the 32nd birthday and mid-32', () => {
    // 32nd birthday itself: completed age is exactly 32.
    expect(checkGovtJobAge('2000-01-15', 32, new Date(2032, 0, 15)).eligible).toBe(true);
    // Mid-32 (32y 5m): the old strict reading wrongly failed this.
    expect(checkGovtJobAge('2000-01-15', 32, new Date(2032, 5, 15)).eligible).toBe(true);
  });
  it('eligible through the day before the 33rd birthday, not on it', () => {
    // 14 Jan 2033: completed age still 32 -> eligible, eligible until this day.
    expect(checkGovtJobAge('2000-01-15', 32, new Date(2033, 0, 14)).eligible).toBe(true);
    // 15 Jan 2033: 33rd birthday, completed age 33 -> over the limit.
    expect(checkGovtJobAge('2000-01-15', 32, new Date(2033, 0, 15)).eligible).toBe(false);
  });
  it('reference data: general limit 32 for all, no separate quota limit, BCS 21-32', () => {
    expect(GOVT_JOB_AGE_REFERENCE.general).toBe(32);
    expect(GOVT_JOB_AGE_REFERENCE).not.toHaveProperty('freedomFighterQuota');
    expect(GOVT_JOB_AGE_REFERENCE.notedDate).toBe('2026-11-30');
    expect(GOVT_JOB_BCS_MIN_AGE).toBe(21);
    expect(GOVT_JOB_BCS_MAX_AGE).toBe(32);
  });
});
