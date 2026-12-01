// Eduvelto — Word of the Day draws ONLY from verified words
// (owner brief §8, 30 Nov 2026; Batch 03 + Batch 04, 1 Dec 2026).
//
// The day's word must be one of the 498 human-verified words — never
// one of the 6,297 unreviewed AI drafts. These tests pin that: the pool
// is exactly the 498 verified words, the helper is deterministic per
// date, and a full year of dates never yields an unreviewed word.

import { describe, expect, it } from 'vitest';
import { VERIFIED_COUNT, VERIFIED_WORDS, verificationStatusFor } from '../dictionaryWorld';
import { verifiedWordOfDayForDate } from '../dictionaryWordOfDay';

describe('Word of the Day — verified words only', () => {
  it('the verified pool is exactly the 498 verified words', () => {
    expect(VERIFIED_COUNT).toBe(498);
    expect(VERIFIED_WORDS).toHaveLength(498);
    expect(new Set(VERIFIED_WORDS).size).toBe(498);
    for (const w of VERIFIED_WORDS) {
      expect(verificationStatusFor(w)).toBe('verified');
    }
  });

  it('is deterministic: the same date always gives the same word', () => {
    const d = new Date(2026, 10, 30);
    expect(verifiedWordOfDayForDate(d)).toBe(verifiedWordOfDayForDate(new Date(2026, 10, 30)));
  });

  it('a full year of dates only ever yields verified words', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 365; i++) {
      const d = new Date(2026, 10, 30 + i);
      const w = verifiedWordOfDayForDate(d);
      expect(VERIFIED_WORDS).toContain(w);
      expect(verificationStatusFor(w)).toBe('verified');
      seen.add(w);
    }
    // The hash spreads across the pool — not one word all year.
    expect(seen.size).toBeGreaterThan(50);
  });

  it('knowledge is not in the verified pool (it is unreviewed)', () => {
    expect(VERIFIED_WORDS).not.toContain('knowledge');
    expect(verificationStatusFor('knowledge')).toBe('unreviewed');
  });
});
