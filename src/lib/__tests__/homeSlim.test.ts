import { describe, expect, it } from 'vitest';
import { HOME_GUIDES, HOME_NEWS } from '../homeSlim';
import { newsSorted } from '../news';
import { PUBLIC_GUIDE_META } from '../publicGuideMeta';

// Drift guard: homeSlim.ts is generated (scripts/generate-home-slim.mjs).
// If news/guides change, re-run the generator — do not edit by hand.
describe('homeSlim', () => {
  it('HOME_NEWS matches latest 4 news rows/fields', () => {
    const expected = newsSorted().slice(0, 4).map((n) => ({
      slug: n.slug, categoryBn: n.categoryBn, categoryEn: n.categoryEn,
      date: n.date, headlineBn: n.headlineBn, headlineEn: n.headlineEn,
      summaryBn: n.summaryBn, summaryEn: n.summaryEn,
    }));
    expect(HOME_NEWS).toEqual(expected);
  });
  it('HOME_GUIDES matches latest 6 guides by updatedAt', () => {
    const expected = PUBLIC_GUIDE_META
      .filter((g) => g.updatedAt && !Number.isNaN(Date.parse(g.updatedAt)))
      .sort((a, b) => Date.parse(b.updatedAt!) - Date.parse(a.updatedAt!))
      .slice(0, 6)
      .map((g) => ({
        slug: g.slug, path: g.path, titleBn: g.titleBn, titleEn: g.titleEn,
        ...(g.category ? { category: g.category } : {}), updatedAt: g.updatedAt,
      }));
    expect(HOME_GUIDES).toEqual(expected);
  });
});
