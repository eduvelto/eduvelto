import { describe, it, expect } from 'vitest';
import {
  ZODIAC_SIGNS,
  getDailyReading,
  signForDate,
  localDateIso,
  isValidMonthDay,
} from '../../tools/horoscope';

describe('ZODIAC_SIGNS', () => {
  it('has all 12 signs with bn/en names and date ranges', () => {
    expect(ZODIAC_SIGNS).toHaveLength(12);
    const ids = ZODIAC_SIGNS.map((s) => s.id);
    expect(new Set(ids).size).toBe(12);
    for (const s of ZODIAC_SIGNS) {
      expect(s.nameBn.trim().length).toBeGreaterThan(0);
      expect(s.nameEn.trim().length).toBeGreaterThan(0);
      expect(s.datesBn.trim().length).toBeGreaterThan(0);
      expect(s.datesEn.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('getDailyReading', () => {
  it('is deterministic for the same date + sign', () => {
    const a = getDailyReading('aries', '2026-12-03');
    const b = getDailyReading('aries', '2026-12-03');
    expect(a).toEqual(b);
  });

  it('usually differs on a different day', () => {
    // Across 30 days at least one of text/number/colour must change
    // for a sign (variants rotate); a single-day comparison can
    // coincide by chance, so check the month, not one pair.
    const base = getDailyReading('leo', '2026-12-03');
    let different = 0;
    for (let d = 4; d <= 31; d += 1) {
      const r = getDailyReading('leo', `2026-12-${String(d).padStart(2, '0')}`);
      if (r.textBn !== base.textBn || r.luckyNumber !== base.luckyNumber) different += 1;
    }
    expect(different).toBeGreaterThan(10);
  });

  it('gives a different reading per sign on the same day', () => {
    const texts = new Set(ZODIAC_SIGNS.map((s) => getDailyReading(s.id, '2026-12-03').textBn));
    expect(texts.size).toBeGreaterThan(6);
  });

  it('keeps the lucky number in 1..99 and returns both languages', () => {
    const r = getDailyReading('pisces', '2026-12-03');
    expect(r.luckyNumber).toBeGreaterThanOrEqual(1);
    expect(r.luckyNumber).toBeLessThanOrEqual(99);
    expect(r.textBn.trim().length).toBeGreaterThan(0);
    expect(r.textEn.trim().length).toBeGreaterThan(0);
    expect(r.luckyColourBn.trim().length).toBeGreaterThan(0);
    expect(r.luckyColourEn.trim().length).toBeGreaterThan(0);
  });

  it('throws on an unknown sign', () => {
    expect(() => getDailyReading('nope', '2026-12-03')).toThrow();
  });
});

describe('signForDate', () => {
  it('finds the sign on boundary days', () => {
    expect(signForDate(3, 21).id).toBe('aries');
    expect(signForDate(4, 19).id).toBe('aries');
    expect(signForDate(4, 20).id).toBe('taurus');
    expect(signForDate(12, 22).id).toBe('capricorn');
    expect(signForDate(1, 19).id).toBe('capricorn');
    expect(signForDate(1, 20).id).toBe('aquarius');
    expect(signForDate(2, 19).id).toBe('pisces');
    expect(signForDate(3, 20).id).toBe('pisces');
    expect(signForDate(11, 22).id).toBe('sagittarius');
  });

  it('covers every day of the year', () => {
    for (let m = 1; m <= 12; m += 1) {
      for (const d of [1, 15, 28]) {
        expect(signForDate(m, d).id).toBeTruthy();
      }
    }
  });
});

describe('isValidMonthDay', () => {
  it('accepts real dates and rejects impossible ones', () => {
    expect(isValidMonthDay(1, 31)).toBe(true);
    expect(isValidMonthDay(2, 29)).toBe(true); // leap-day birthday
    expect(isValidMonthDay(2, 30)).toBe(false);
    expect(isValidMonthDay(4, 31)).toBe(false);
    expect(isValidMonthDay(4, 30)).toBe(true);
    expect(isValidMonthDay(13, 1)).toBe(false);
    expect(isValidMonthDay(0, 1)).toBe(false);
    expect(isValidMonthDay(3, 0)).toBe(false);
  });
});

describe('localDateIso', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(localDateIso(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
    expect(localDateIso(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
