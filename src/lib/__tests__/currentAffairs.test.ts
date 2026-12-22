// Eduvelto — Daily Current Affairs data invariants (22 Dec 2026,
// Lane D). The slim list must stay a verbatim copy of verified news
// items: if a headline/summary/source in news.ts is corrected, this
// test fails until currentAffairs.ts is updated to match — the two
// can never drift silently, and nothing here is invented.
import { describe, expect, it } from 'vitest';
import {
  CURRENT_AFFAIRS_DATE,
  CURRENT_AFFAIRS_ITEMS,
  currentAffairsFreshness,
} from '../currentAffairs';
import { newsBySlug } from '../news';

describe('Daily Current Affairs data', () => {
  it('holds 5–10 bullets with unique slugs', () => {
    expect(CURRENT_AFFAIRS_ITEMS.length).toBeGreaterThanOrEqual(5);
    expect(CURRENT_AFFAIRS_ITEMS.length).toBeLessThanOrEqual(10);
    const slugs = CURRENT_AFFAIRS_ITEMS.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every bullet is a verbatim copy of a news item verified on the list date', () => {
    for (const item of CURRENT_AFFAIRS_ITEMS) {
      const news = newsBySlug(item.slug);
      expect(news, `missing news item for ${item.slug}`).toBeDefined();
      expect(item.verifiedDate).toBe(CURRENT_AFFAIRS_DATE);
      expect(item.categoryBn).toBe(news!.categoryBn);
      expect(item.categoryEn).toBe(news!.categoryEn);
      expect(item.date).toBe(news!.date);
      expect(item.headlineBn).toBe(news!.headlineBn);
      expect(item.headlineEn).toBe(news!.headlineEn);
      expect(item.summaryBn).toBe(news!.summaryBn);
      expect(item.summaryEn).toBe(news!.summaryEn);
      expect(item.sourceNameBn).toBe(news!.sourceNameBn);
      expect(item.sourceNameEn).toBe(news!.sourceNameEn);
      expect(item.sourceUrl).toBe(news!.sourceUrl);
      expect(item.verifiedDate).toBe(news!.verifiedDate);
      expect(item.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it('freshness is honest: today only on the list date itself', () => {
    expect(currentAffairsFreshness(CURRENT_AFFAIRS_DATE)).toBe('today');
    expect(currentAffairsFreshness('2999-01-01')).toBe('stale');
    expect(currentAffairsFreshness('2000-01-01')).toBe('future');
    expect(currentAffairsFreshness('2026-12-23', '2026-12-22')).toBe('stale');
    expect(currentAffairsFreshness('2026-12-22', '2026-12-22')).toBe('today');
  });
});
