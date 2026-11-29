// Eduvelto — free visitor counter unit tests (29 Nov 2026).
//
// Covers the Dhaka date math (the UTC+6 boundary), the once-per-day
// guard, and the no-db paths. The Firestore increment itself is
// covered by emulator-tests/rules-daily-stats.test.ts (rules +
// recordDailyVisit flow) and by the live delta verification.

import { describe, expect, it } from 'vitest';
import {
  dateKeyDaysAgo,
  dhakaDateKey,
  getDailyUniqueVisitors,
  getYesterdayUniqueVisitors,
  recordDailyVisit,
  shouldCountVisit,
  yesterdayDateKey,
} from '../visitCounter';

function memStore(): { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void } {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v);
    },
  };
}

describe('Dhaka date keys', () => {
  it('uses Asia/Dhaka (UTC+6): 17:59 UTC is still the same Dhaka day, 18:00 UTC is the next', () => {
    expect(dhakaDateKey(new Date('2026-11-29T17:59:59Z'))).toBe('2026-11-29');
    expect(dhakaDateKey(new Date('2026-11-29T18:00:00Z'))).toBe('2026-11-30');
  });

  it('yesterday crosses month and year boundaries', () => {
    expect(yesterdayDateKey(new Date('2026-11-30T00:30:00Z'))).toBe('2026-11-29');
    expect(yesterdayDateKey(new Date('2026-01-01T00:30:00Z'))).toBe('2025-12-31');
    expect(dateKeyDaysAgo(7, new Date('2026-11-29T12:00:00Z'))).toBe('2026-11-22');
  });

  it('keys are zero-padded YYYY-MM-DD', () => {
    expect(dhakaDateKey(new Date('2026-01-05T12:00:00Z'))).toBe('2026-01-05');
  });
});

describe('once-per-day guard', () => {
  it('counts when nothing is stored, or the stored day differs', () => {
    expect(shouldCountVisit(null, '2026-11-29')).toBe(true);
    expect(shouldCountVisit('2026-11-28', '2026-11-29')).toBe(true);
  });

  it('does not count a second visit the same day', () => {
    expect(shouldCountVisit('2026-11-29', '2026-11-29')).toBe(false);
  });
});

describe('no-db paths (never throw)', () => {
  it('recordDailyVisit with no db is unavailable', async () => {
    await expect(recordDailyVisit(null, memStore())).resolves.toEqual({
      counted: false,
      reason: 'unavailable',
    });
  });

  it('recordDailyVisit with no storage is unavailable', async () => {
    await expect(recordDailyVisit(null, null)).resolves.toEqual({
      counted: false,
      reason: 'unavailable',
    });
  });

  it('read helpers return null with no db', async () => {
    await expect(getDailyUniqueVisitors('2026-11-29', null)).resolves.toBeNull();
    await expect(getYesterdayUniqueVisitors(null)).resolves.toBeNull();
  });
});
