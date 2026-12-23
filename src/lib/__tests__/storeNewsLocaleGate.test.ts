// Worker5 (23 Dec 2026 audit): store payment separation P0 +
// news edition separation.
// - English store: no bKash/Nagad/BDT/৳/TrxID in product SEO
//   title/description/FAQ or English product lines; USD only
//   where a real USD checkout exists, never an invented price.
// - Bangla store: no USD/Gumroad/$ in product SEO/FAQ copy.
// - News: every item belongs to exactly one known edition;
//   bn defaults to Bangladesh Edition, en to World News.
import { describe, expect, it } from 'vitest';
import { STORE_PRODUCTS } from '../store';
import {
  hasUsdCheckout,
  storeBridgePath,
  storeLandingFaq,
  storeLandingSeoDescription,
  storeLandingSeoTitle,
} from '../storeLanding';
import {
  BANGLADESH_NEWS_CATEGORIES,
  NEWS_ITEMS,
  WORLD_NEWS_CATEGORIES,
  defaultNewsEdition,
  newsArchive,
  newsByEdition,
  newsEdition,
  relatedNews,
} from '../news';
import {
  CURRENT_AFFAIRS_ITEMS,
  currentAffairsByEdition,
  currentAffairsEdition,
} from '../currentAffairs';
import {
  OPPORTUNITY_GUIDE_EN,
  guideItemsFor,
  type OpportunityGuideKind,
} from '../opportunityGuides';

const EN_FORBIDDEN = /bkash|nagad|trxid|৳|\bBDT\b|\btaka\b|send money/i;
const BN_FORBIDDEN = /gumroad|\bUSD\b|\$\d/i;

describe('store payment separation (P0)', () => {
  it('English product SEO title/description/FAQ/line carry no BD payment copy', () => {
    for (const p of STORE_PRODUCTS) {
      const enText = [
        storeLandingSeoTitle(p, 'en'),
        storeLandingSeoDescription(p, 'en'),
        p.lineEn,
        ...storeLandingFaq(p).flatMap((f) => [f.q.en, f.a.en]),
      ].join('\n');
      expect(enText, p.id).not.toMatch(EN_FORBIDDEN);
    }
  });

  it('Bangla product SEO title/description/FAQ carry no USD checkout copy', () => {
    for (const p of STORE_PRODUCTS) {
      const bnText = [
        storeLandingSeoTitle(p, 'bn'),
        storeLandingSeoDescription(p, 'bn'),
        ...storeLandingFaq(p).flatMap((f) => [f.q.bn, f.a.bn]),
      ].join('\n');
      expect(bnText, p.id).not.toMatch(BN_FORBIDDEN);
    }
  });

  it('USD price shown in English only where a USD checkout exists', () => {
    const withUsd = STORE_PRODUCTS.filter(hasUsdCheckout);
    expect(withUsd.length).toBeGreaterThan(0);
    for (const p of withUsd) {
      expect(storeLandingSeoTitle(p, 'en')).toContain(`$${p.priceUsd}`);
    }
    for (const p of STORE_PRODUCTS.filter((x) => !hasUsdCheckout(x))) {
      expect(storeLandingSeoTitle(p, 'en'), p.id).not.toMatch(/\$\d/);
      expect(storeLandingSeoDescription(p, 'en'), p.id).not.toMatch(/\$\d/);
    }
  });

  it('bridge path points at the same product in the other store', () => {
    const p = STORE_PRODUCTS[0];
    expect(storeBridgePath(p, 'bn')).toMatch(/^\/en\/store\//);
    expect(storeBridgePath(p, 'en')).toMatch(/^\/bn\/store\//);
  });
});

describe('news edition separation', () => {
  it('every item category belongs to exactly one known edition', () => {
    for (const n of NEWS_ITEMS) {
      const inWorld = WORLD_NEWS_CATEGORIES.has(n.categoryEn);
      const inBd = BANGLADESH_NEWS_CATEGORIES.has(n.categoryEn);
      expect(inWorld !== inBd, `${n.slug} ${n.categoryEn}`).toBe(true);
      expect(newsEdition(n)).toBe(inWorld ? 'world' : 'bangladesh');
    }
  });

  it('editions partition the catalogue and defaults are audience-first', () => {
    const bd = newsByEdition('bangladesh');
    const world = newsByEdition('world');
    expect(bd.length).toBeGreaterThan(0);
    expect(world.length).toBeGreaterThan(0);
    expect(bd.length + world.length).toBe(NEWS_ITEMS.length);
    expect(bd.every((n) => newsEdition(n) === 'bangladesh')).toBe(true);
    expect(world.every((n) => newsEdition(n) === 'world')).toBe(true);
    expect(defaultNewsEdition('bn')).toBe('bangladesh');
    expect(defaultNewsEdition('en')).toBe('world');
  });
});

describe('news edition separation — related, archive, current affairs (Worker7)', () => {
  it('related stories stay in the same edition and category, newest first', () => {
    for (const n of NEWS_ITEMS) {
      const rel = relatedNews(n);
      expect(rel.length, n.slug).toBeLessThanOrEqual(3);
      for (const r of rel) {
        expect(newsEdition(r), `${n.slug} -> ${r.slug}`).toBe(newsEdition(n));
        expect(r.categoryEn).toBe(n.categoryEn);
        expect(r.slug).not.toBe(n.slug);
      }
      const dates = rel.map((r) => r.date);
      expect(dates).toEqual([...dates].sort().reverse());
    }
  });

  it('hub archive lists only the selected edition, minus shown cards', () => {
    for (const edition of ['bangladesh', 'world'] as const) {
      const shown = new Set(newsByEdition(edition).slice(0, 15).map((n) => n.slug));
      const archive = newsArchive(edition, shown);
      expect(archive.length).toBeGreaterThan(0);
      expect(archive.every((n) => newsEdition(n) === edition)).toBe(true);
      expect(archive.some((n) => shown.has(n.slug))).toBe(false);
      expect(archive.length + shown.size).toBe(newsByEdition(edition).length);
    }
    expect(newsArchive('all', new Set()).length).toBe(NEWS_ITEMS.length);
  });

  it('current-affairs edition mirrors newsEdition and partitions the daily list', () => {
    for (const item of CURRENT_AFFAIRS_ITEMS) {
      const full = NEWS_ITEMS.find((n) => n.slug === item.slug);
      expect(full, item.slug).toBeDefined();
      expect(currentAffairsEdition(item), item.slug).toBe(newsEdition(full!));
    }
    const bd = currentAffairsByEdition('bangladesh');
    const world = currentAffairsByEdition('world');
    expect(bd.length + world.length).toBe(CURRENT_AFFAIRS_ITEMS.length);
    expect(bd.every((i) => currentAffairsEdition(i) === 'bangladesh')).toBe(true);
    expect(world.every((i) => currentAffairsEdition(i) === 'world')).toBe(true);
    expect(currentAffairsByEdition('all')).toBe(CURRENT_AFFAIRS_ITEMS);
  });
});

describe('opportunity guide English bodies (Worker7 bn/en separation)', () => {
  it('every guide item has a complete English body with no Bangla script', () => {
    const kinds: OpportunityGuideKind[] = [
      'interview-prep',
      'career-guidance',
      'entrepreneurship',
      'income',
    ];
    for (const kind of kinds) {
      for (const item of guideItemsFor(kind)) {
        const en = OPPORTUNITY_GUIDE_EN[item.slug];
        expect(en, item.slug).toBeDefined();
        expect(en.introEn.length, item.slug).toBeGreaterThan(40);
        expect(en.sectionsEn.length, item.slug).toBe(item.sections.length);
        en.sectionsEn.forEach((section, i) => {
          expect(section.bulletsEn.length, `${item.slug}[${i}]`).toBe(
            item.sections[i].bulletsBn.length,
          );
        });
        const enText = [
          en.introEn,
          ...en.sectionsEn.flatMap((x) => [x.headingEn, ...x.bulletsEn]),
        ].join('\n');
        expect(enText, item.slug).not.toMatch(/[\u0980-\u09FF]/);
      }
    }
  });
});
