import { describe, it, expect } from 'vitest';
import { updateGameStreak, gameStreakLabel } from '../gameStreak';

describe('updateGameStreak (AI code logic)', () => {
  it('starts a fresh streak at 1', () => {
    expect(updateGameStreak(null, 'Tue Dec 02 2026', 'Mon Dec 01 2026')).toEqual({
      lastDate: 'Tue Dec 02 2026',
      count: 1,
    });
  });

  it('does not change on the same day', () => {
    const data = { lastDate: 'Tue Dec 02 2026', count: 3 };
    expect(updateGameStreak(data, 'Tue Dec 02 2026', 'Mon Dec 01 2026')).toBe(data);
  });

  it('increments when the last visit was yesterday', () => {
    expect(
      updateGameStreak({ lastDate: 'Mon Dec 01 2026', count: 3 }, 'Tue Dec 02 2026', 'Mon Dec 01 2026'),
    ).toEqual({ lastDate: 'Tue Dec 02 2026', count: 4 });
  });

  it('resets to 1 after a missed day', () => {
    expect(
      updateGameStreak({ lastDate: 'Sun Nov 30 2026', count: 9 }, 'Tue Dec 02 2026', 'Mon Dec 01 2026'),
    ).toEqual({ lastDate: 'Tue Dec 02 2026', count: 1 });
  });
});

describe('gameStreakLabel', () => {
  it('reads "N Day Streak" in English and "N দিনের ধারাবাহিকতা" in Bangla', () => {
    expect(gameStreakLabel(1, 'en')).toBe('🔥 1 Day Streak');
    expect(gameStreakLabel(5, 'bn')).toBe('🔥 5 দিনের ধারাবাহিকতা');
  });
});
