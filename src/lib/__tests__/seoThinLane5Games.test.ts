// SEO/thin lane 5 (24 Dec 2026): games cluster.
//
// Measured by source content words (game guide + extra guide +
// more/FAQ, excluding shell, game UI labels and related cards) at
// main 993b68dd, these 12 sitemap game pages were the thinnest
// non-tool pages left at 292-314 Bangla words (word-scramble
// already carries its own borderline guide; services start at 321,
// sitemap answers at 345). Each now carries an original,
// game-specific technique section (src/lib/seoThinLane5Games.ts)
// lifting it past 480 words in both languages. Floors pinned
// below; also pins that the new sections do not repeat existing
// guide/extra/more/FAQ text, carry no browser/no-upload claim and
// no verification label, and that every treated slug is a real
// sitemap game with an existing guide.
import { describe, expect, it } from 'vitest';
import { SEO_THIN_LANE5_GAME_GUIDES } from '../seoThinLane5Games';
import { GAME_GUIDES } from '../gameGuides';
import { GAMES } from '../games';
import {
  EXTRA_GUIDE_FAQ,
  EXTRA_GUIDE_MORE,
  GAME_EXTRA_GUIDES,
} from '../thinLane3Guides';

const TREATED = [
  'runner',
  'number-memory',
  'drive-3d',
  'human-benchmark',
  'map-pin',
  'math-duel',
  'color-blind',
  'perfect-circle',
  'reaction',
  'higher-or-lower',
  'amar-jibon-3d',
  'infinite-alchemy',
];

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function totalWords(slug: string, lang: 'bn' | 'en'): number {
  const base = GAME_GUIDES.find((g) => g.slug === slug)!;
  const extra = GAME_EXTRA_GUIDES.find((g) => g.slug === slug)!;
  const more = EXTRA_GUIDE_MORE[slug];
  const faq = EXTRA_GUIDE_FAQ[slug];
  const lane = SEO_THIN_LANE5_GAME_GUIDES[slug];
  const parts = lang === 'bn'
    ? [base.aboutBn, ...base.howBn, ...base.tipsBn,
       extra.introBn, ...extra.pointsBn, extra.closingBn,
       more.bn, faq.qBn, faq.aBn,
       lane.headingBn, ...lane.paragraphsBn, ...lane.bulletsBn]
    : [base.aboutEn, ...base.howEn, ...base.tipsEn,
       extra.introEn, ...extra.pointsEn, extra.closingEn,
       more.en, faq.qEn, faq.aEn,
       lane.headingEn, ...lane.paragraphsEn, ...lane.bulletsEn];
  return words(parts.join(' '));
}

describe('seo thin lane5 games', () => {
  it('treats exactly the 12 thinnest non-tool game pages', () => {
    expect(Object.keys(SEO_THIN_LANE5_GAME_GUIDES).sort()).toEqual([...TREATED].sort());
    const gameSlugs = new Set(GAMES.map((g) => g.slug));
    for (const slug of TREATED) {
      expect(gameSlugs.has(slug), slug).toBe(true);
      expect(GAME_GUIDES.some((g) => g.slug === slug), slug).toBe(true);
    }
  });

  it('every treated game clears 480 words in both languages', () => {
    for (const slug of TREATED) {
      const bn = totalWords(slug, 'bn');
      const en = totalWords(slug, 'en');
      expect(bn, `${slug} bn total (${bn})`).toBeGreaterThanOrEqual(480);
      expect(en, `${slug} en total (${en})`).toBeGreaterThanOrEqual(480);
    }
  });

  it('new sections are substantial, structured and non-repeating', () => {
    for (const slug of TREATED) {
      const lane = SEO_THIN_LANE5_GAME_GUIDES[slug];
      expect(lane.paragraphsBn.length, slug).toBe(3);
      expect(lane.paragraphsEn.length, slug).toBe(3);
      expect(lane.bulletsBn.length, slug).toBe(4);
      expect(lane.bulletsEn.length, slug).toBe(4);
      const laneBn = words([lane.headingBn, ...lane.paragraphsBn, ...lane.bulletsBn].join(' '));
      const laneEn = words([lane.headingEn, ...lane.paragraphsEn, ...lane.bulletsEn].join(' '));
      expect(laneBn, `${slug} new bn (${laneBn})`).toBeGreaterThanOrEqual(170);
      expect(laneEn, `${slug} new en (${laneEn})`).toBeGreaterThanOrEqual(195);

      const base = GAME_GUIDES.find((g) => g.slug === slug)!;
      const extra = GAME_EXTRA_GUIDES.find((g) => g.slug === slug)!;
      const existing = new Set([
        base.aboutBn, base.aboutEn, ...base.howBn, ...base.howEn,
        ...base.tipsBn, ...base.tipsEn,
        extra.introBn, extra.introEn, ...extra.pointsBn, ...extra.pointsEn,
        extra.closingBn, extra.closingEn,
        EXTRA_GUIDE_MORE[slug].bn, EXTRA_GUIDE_MORE[slug].en,
        EXTRA_GUIDE_FAQ[slug].aBn, EXTRA_GUIDE_FAQ[slug].aEn,
      ]);
      for (const text of [...lane.paragraphsBn, ...lane.paragraphsEn,
                          ...lane.bulletsBn, ...lane.bulletsEn]) {
        expect(existing.has(text), `${slug} repeats existing text`).toBe(false);
      }
    }
  });

  it('headings are unique and copy carries no banned claims or labels', () => {
    const headings = TREATED.map((s) => SEO_THIN_LANE5_GAME_GUIDES[s].headingEn);
    expect(new Set(headings).size).toBe(headings.length);
    const copy = JSON.stringify(SEO_THIN_LANE5_GAME_GUIDES);
    expect(copy).not.toMatch(
      /in your browser|never leaves|no upload|ব্রাউজারেই|আপলোড হয় না|যাচাইকৃত|verified answer/i,
    );
  });
});
