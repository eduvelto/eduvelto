import { describe, expect, it } from 'vitest';
import { HOME_GAMES, HOME_GUIDES, HOME_JOB_GROUPS, HOME_NEWS, HOME_STORE } from '../homeSlim';
import { jobCategoryGroups } from '../jobProfile';
import { GAMES } from '../games';
import { STORE_BDT } from '../storePrices';
import { storeLandingPathById } from '../storeLandingMeta';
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
  it('HOME_JOB_GROUPS matches slim jobCategoryGroups', () => {
    const expected = jobCategoryGroups().map((g) => ({
      category: { slug: g.category.slug, bn: g.category.bn, en: g.category.en },
      exams: g.exams.map((d) => ({
        slug: d.slug, bn: d.bn, en: d.en, orgBn: d.orgBn, orgEn: d.orgEn,
        stepsBn: d.stepsBn, stepsEn: d.stepsEn, accent: d.accent,
      })),
    }));
    expect(HOME_JOB_GROUPS).toEqual(expected);
  });
  it('HOME_GAMES matches the 4 homepage games', () => {
    const expected = GAMES
      .filter((g) => ['wordle', 'math-duel', 'sudoku', 'map-pin'].includes(g.id))
      .map((g) => ({
        id: g.id, path: g.path, icon: g.icon, nameBn: g.nameBn,
        nameEn: g.nameEn, descBn: g.descBn, descEn: g.descEn,
      }));
    expect(HOME_GAMES).toEqual(expected);
  });
  it('HOME_STORE matches landing paths + prices', () => {
    for (const id of ['p34', 'p32', 'p33'] as const) {
      expect(HOME_STORE[id]).toEqual({ path: storeLandingPathById(id), price: STORE_BDT[id] });
    }
  });
});
