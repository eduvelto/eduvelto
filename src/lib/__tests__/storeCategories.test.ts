import { describe, expect, it } from 'vitest';
import { STORE_CATEGORIES } from '../storeCategories';
import { STORE_PRODUCTS } from '../store';

describe('store categories (owner final list 21 Dec 2026)', () => {
  it('starts with the owner order: MBBS, BDS, DU, RU, CU, JU, JnU, GST, Agri, BUET, CKRUET, other eng, BUP, NU', () => {
    expect(STORE_CATEGORIES.slice(0, 14).map((c) => c.id)).toEqual([
      'medical-mbbs', 'dental-bds', 'du', 'ru', 'cu', 'ju', 'jnu', 'gst',
      'agriculture-cluster', 'buet', 'ckruet', 'other-engineering', 'bup', 'nu',
    ]);
  });
  it('GST is one combined A/B/C and agriculture cluster is one book', () => {
    // p114 = GST B previous-year book added with the RU/CU/CoU/GST
    // B batch; GST stays one combined category, never split by unit.
    expect(STORE_CATEGORIES.find((c) => c.id === 'gst')?.productIds).toEqual(['p91', 'p21', 'p92', 'p114']);
    expect(STORE_CATEGORIES.find((c) => c.id === 'agriculture-cluster')?.productIds).toEqual(['p78']);
  });
  it('every store product appears exactly once across categories', () => {
    const ids = STORE_CATEGORIES.flatMap((c) => c.productIds);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(STORE_PRODUCTS.map((p) => p.id).sort());
  });
});
