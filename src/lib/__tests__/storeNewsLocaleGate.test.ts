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
  newsByEdition,
  newsEdition,
} from '../news';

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
