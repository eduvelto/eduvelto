import { describe, expect, it } from 'vitest';
import { NEWS_ITEMS } from './news';
import { newsPrepLinks } from './newsPrepLinks';

describe('newsPrepLinks', () => {
  it('every admission story carries preparation links', () => {
    const admission = NEWS_ITEMS.filter((n) => n.categoryEn === 'Admissions');
    expect(admission.length).toBeGreaterThan(0);
    for (const n of admission) {
      expect(newsPrepLinks(n.slug, n.categoryEn).length, n.slug).toBeGreaterThan(0);
    }
  });

  it('non-admission stories carry none', () => {
    for (const n of NEWS_ITEMS.filter((x) => x.categoryEn !== 'Admissions')) {
      expect(newsPrepLinks(n.slug, n.categoryEn)).toEqual([]);
    }
  });

  it('CUET news links the CUET question bank', () => {
    const links = newsPrepLinks('cuet-admission-test-23-january-2027', 'Admissions');
    expect(links[0].to).toBe('/store/cuet-admission-question-bank');
  });
});
