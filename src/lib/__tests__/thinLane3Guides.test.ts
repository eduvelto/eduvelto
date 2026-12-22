// Thin-page lane 3 guard (22 Dec 2026): games leaves, services
// guides, life pages and the games/services hubs were under 300 main
// words in the audit. These tests keep the extra guides complete,
// substantive in both locales and non-duplicated.

import { describe, expect, it } from 'vitest';
import { GAMES } from '../games';
import { GAME_GUIDES } from '../gameGuides';
import { SERVICE_GUIDES } from '../services';
import {
  GAME_EXTRA_GUIDES,
  HUB_EXTRA_GUIDES,
  LIFE_EXTRA_GUIDES,
  EXTRA_GUIDE_FAQ,
  EXTRA_GUIDE_MORE,
  SERVICE_EXTRA_GUIDES,
  type ExtraGuide,
} from '../thinLane3Guides';

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function guideWords(g: ExtraGuide, lang: 'bn' | 'en'): number {
  const more = EXTRA_GUIDE_MORE[g.slug];
  const faq = EXTRA_GUIDE_FAQ[g.slug];
  return lang === 'bn'
    ? words(g.introBn) +
        g.pointsBn.reduce((n, s) => n + words(s), 0) +
        words(g.closingBn) +
        (more ? words(more.bn) : 0) +
        (faq ? words(faq.qBn) + words(faq.aBn) : 0)
    : words(g.introEn) +
        g.pointsEn.reduce((n, s) => n + words(s), 0) +
        words(g.closingEn) +
        (more ? words(more.en) : 0) +
        (faq ? words(faq.qEn) + words(faq.aEn) : 0);
}

const ALL = [
  ...GAME_EXTRA_GUIDES,
  ...SERVICE_EXTRA_GUIDES,
  ...LIFE_EXTRA_GUIDES,
  ...HUB_EXTRA_GUIDES,
];

describe('thinLane3Guides', () => {
  it('covers every game, service guide, life page and hub exactly once', () => {
    expect(GAME_EXTRA_GUIDES.map((g) => g.slug).sort()).toEqual(
      GAMES.map((g) => g.slug).sort(),
    );
    expect(SERVICE_EXTRA_GUIDES.map((g) => g.slug).sort()).toEqual(
      SERVICE_GUIDES.map((g) => g.slug).sort(),
    );
    expect(LIFE_EXTRA_GUIDES.map((g) => g.slug)).toEqual([
      'life',
      'life/budget',
      'life/calculators',
      'life/converters',
      'life/planner',
      'life/pdf-tools',
      'life/health',
      'life/government',
      'life/travel',
      'life/services',
    ]);
    expect(HUB_EXTRA_GUIDES.map((g) => g.slug)).toEqual(['games', 'services']);
  });

  it('each extra guide is substantive in both locales (>=170 words)', () => {
    for (const g of ALL) {
      expect(guideWords(g, 'bn'), `${g.slug} bn`).toBeGreaterThanOrEqual(170);
      expect(guideWords(g, 'en'), `${g.slug} en`).toBeGreaterThanOrEqual(170);
      expect(g.pointsBn.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(g.pointsEn.length, g.slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('game guide + extra together reach >=280 words per locale', () => {
    for (const extra of GAME_EXTRA_GUIDES) {
      const base = GAME_GUIDES.find((g) => g.slug === extra.slug);
      expect(base, extra.slug).toBeDefined();
      if (!base) continue;
      const bn =
        words(base.aboutBn) +
        base.howBn.reduce((n, s) => n + words(s), 0) +
        base.tipsBn.reduce((n, s) => n + words(s), 0) +
        guideWords(extra, 'bn');
      const en =
        words(base.aboutEn) +
        base.howEn.reduce((n, s) => n + words(s), 0) +
        base.tipsEn.reduce((n, s) => n + words(s), 0) +
        guideWords(extra, 'en');
      expect(bn, `${extra.slug} bn total`).toBeGreaterThanOrEqual(280);
      expect(en, `${extra.slug} en total`).toBeGreaterThanOrEqual(280);
    }
  });

  it('guides are not duplicated across pages', () => {
    const intros = ALL.flatMap((g) => [g.introBn, g.introEn]);
    expect(new Set(intros).size).toBe(intros.length);
    const points = ALL.flatMap((g) => [...g.pointsBn, ...g.pointsEn]);
    expect(new Set(points).size).toBe(points.length);
    const closings = ALL.flatMap((g) => [g.closingBn, g.closingEn]);
    expect(new Set(closings).size).toBe(closings.length);
    for (const g of ALL) {
      expect(EXTRA_GUIDE_MORE[g.slug], g.slug).toBeDefined();
      expect(EXTRA_GUIDE_FAQ[g.slug], g.slug).toBeDefined();
    }
    const mores = ALL.flatMap((g) => [
      EXTRA_GUIDE_MORE[g.slug].bn,
      EXTRA_GUIDE_MORE[g.slug].en,
    ]);
    expect(new Set(mores).size).toBe(mores.length);
  });

  it('carries no banned public claims', () => {
    const text = ALL.flatMap((g) => [
      g.introBn,
      g.introEn,
      ...g.pointsBn,
      ...g.pointsEn,
      g.closingBn,
      g.closingEn,
      EXTRA_GUIDE_MORE[g.slug].bn,
      EXTRA_GUIDE_MORE[g.slug].en,
      EXTRA_GUIDE_FAQ[g.slug].qBn,
      EXTRA_GUIDE_FAQ[g.slug].aBn,
      EXTRA_GUIDE_FAQ[g.slug].qEn,
      EXTRA_GUIDE_FAQ[g.slug].aEn,
    ]).join(' ');
    expect(text).not.toMatch(/no-upload|never leaves|browser-processing/i);
    expect(text).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW/);
  });
});
