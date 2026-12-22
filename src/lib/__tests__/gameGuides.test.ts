// Thin-page enrichment guard (22 Dec 2026): every game detail page
// must carry a real guide in both locales — the games cluster was
// the thinnest indexable cluster live (median 88 bn / 95 en main
// words). These tests keep the guides complete, substantive and
// non-duplicated if games are added later.

import { describe, expect, it } from 'vitest';
import { GAMES } from '../games';
import { GAME_GUIDES, gameGuideBySlug } from '../gameGuides';

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('gameGuides', () => {
  it('covers every registered game exactly once', () => {
    const slugs = GAME_GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const game of GAMES) {
      expect(gameGuideBySlug(game.slug), game.slug).toBeDefined();
    }
    expect(GAME_GUIDES.length).toBe(GAMES.length);
  });

  it('each guide is substantive in both locales (>=110 words)', () => {
    for (const g of GAME_GUIDES) {
      const bnWords =
        words(g.aboutBn) +
        g.howBn.reduce((n, s) => n + words(s), 0) +
        g.tipsBn.reduce((n, s) => n + words(s), 0);
      const enWords =
        words(g.aboutEn) +
        g.howEn.reduce((n, s) => n + words(s), 0) +
        g.tipsEn.reduce((n, s) => n + words(s), 0);
      expect(bnWords, `${g.slug} bn`).toBeGreaterThanOrEqual(110);
      expect(enWords, `${g.slug} en`).toBeGreaterThanOrEqual(110);
      expect(g.howBn.length).toBeGreaterThanOrEqual(3);
      expect(g.howEn.length).toBeGreaterThanOrEqual(3);
      expect(g.tipsBn.length).toBeGreaterThanOrEqual(3);
      expect(g.tipsEn.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('guides are not duplicated across games', () => {
    const abouts = GAME_GUIDES.flatMap((g) => [g.aboutBn, g.aboutEn]);
    expect(new Set(abouts).size).toBe(abouts.length);
    const steps = GAME_GUIDES.flatMap((g) => [...g.howBn, ...g.howEn]);
    expect(new Set(steps).size).toBe(steps.length);
  });
});
