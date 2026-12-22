// Store landing titles complete + unique (22 Dec 2026 safe fix, subset A).
// Trimmed from adsenseSafeFix20261222.test.ts: the games/en-practice
// noindex cases are HELD with subset B during AdSense review.
import { describe, expect, it } from 'vitest';
import { STORE_LANDING } from '../storeLandingMeta';

describe('store landing titles 22 Dec 2026', () => {
  it('titles are complete, trimmed and unique in both languages', () => {
    const metas = Object.values(STORE_LANDING);
    for (const key of ['titleBn', 'titleEn'] as const) {
      const titles = metas.map((m) => m[key]);
      expect(new Set(titles).size).toBe(titles.length);
      for (const title of titles) {
        expect(title).toBe(title.trim());
        expect(title.endsWith('(')).toBe(false);
        expect(title.endsWith(',')).toBe(false);
      }
    }
    expect(STORE_LANDING.p110.titleEn).toContain('IUT');
    expect(STORE_LANDING.p107.titleEn).not.toBe(STORE_LANDING.p108.titleEn);
    expect(STORE_LANDING.p103.titleBn).not.toBe(STORE_LANDING.p104.titleBn);
  });
});
