import { describe, expect, it } from 'vitest';
import { STORE_LANDING } from '../storeLandingMeta';
import type { StoreProductId } from '../storePrices';
import {
  relatedStoreProductIds,
  storeInstitutionKey,
  storeRelatedScore,
} from '../storeRelated';

const ALL = Object.keys(STORE_LANDING) as StoreProductId[];

describe('store related recommendations', () => {
  it('DU Science MCQ recommends DU Ka written first', () => {
    const related = relatedStoreProductIds('p17', ALL);
    expect(related[0]).toBe('p29');
    expect(related).not.toContain('p17');
    expect(related.length).toBeLessThanOrEqual(6);
  });

  it('DU written recommends DU Science MCQ first', () => {
    expect(relatedStoreProductIds('p29', ALL)[0]).toBe('p17');
  });

  it('CU units recommend other CU units first', () => {
    const cu = ['p19', 'p53', 'p54', 'p55', 'p56', 'p57', 'p58'];
    for (const id of cu) {
      const related = relatedStoreProductIds(id as StoreProductId, ALL);
      expect(related.slice(0, 6).every((r) => cu.includes(r))).toBe(true);
      expect(storeInstitutionKey(id as StoreProductId)).toBe('chittagong-university');
    }
  });

  it('medical note recommends medical bank before unrelated notes', () => {
    const related = relatedStoreProductIds('p46', ALL);
    expect(related[0]).toBe('p23');
  });

  it('same institution outranks same family', () => {
    expect(storeRelatedScore('p17', 'p29')).toBeGreaterThan(
      storeRelatedScore('p17', 'p18'),
    );
    expect(storeInstitutionKey('p17')).toBe('dhaka-university');
    expect(storeInstitutionKey('p29')).toBe('dhaka-university');
  });

  it('every product gets related picks and never itself', () => {
    for (const id of ALL) {
      const related = relatedStoreProductIds(id, ALL);
      expect(related).not.toContain(id);
      expect(new Set(related).size).toBe(related.length);
    }
  });
});
