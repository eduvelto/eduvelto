// Mission Day 1 (19 Dec 2026): related-word internal links must
// never point at thin (noindex, out-of-sitemap) dictionary pages.
// Before this, every t-word's related list linked thin "the"
// (first entry in the frequency-ordered search index).
import { describe, expect, it } from 'vitest';
import {
  dictionaryRelatedWords,
  isThinDictionaryWord,
} from '../dictionary';
import SEARCH_INDEX from '../dictionary/search-index.json';

const INDEX = SEARCH_INDEX as unknown as readonly { w: string; bn: string }[];

describe('dictionary related-word internal links', () => {
  it('thin set lookup is case-insensitive and exact', () => {
    // 'the'/'these'/'those' were lifted out of thin 22 Dec 2026;
    // Sydney left thin 22 Dec 2026 via synonyms-160/collocations-98;
    // Sara left thin 23 Dec 2026 via collocations-99. Only Du
    // remains thin (no IPA — pronunciation varies by origin).
    expect(isThinDictionaryWord('sara')).toBe(false);
    expect(isThinDictionaryWord('du')).toBe(true);
    expect(isThinDictionaryWord('DU')).toBe(true);
    expect(isThinDictionaryWord('sydney')).toBe(false);
    expect(isThinDictionaryWord('the')).toBe(false);
    expect(isThinDictionaryWord('book')).toBe(false);
    expect(isThinDictionaryWord('not-a-real-word-xyz')).toBe(false);
  });

  it('related list for a t-word excludes thin "the"/"these"/"those"', () => {
    const related = dictionaryRelatedWords({ w: 'table' }, INDEX);
    const words = related.map((r) => r.w);
    expect(words).not.toContain('the');
    expect(words).not.toContain('these');
    expect(words).not.toContain('those');
    expect(words).not.toContain('table');
    // Indexable core is 0 since the 21 Dec 2026 depth cut, and
    // related links only point at core words, so the list is
    // currently empty (never a thin/noindex link).
    expect(related.length).toBe(0);
    expect(related.length).toBeLessThanOrEqual(8);
    for (const r of related) expect(isThinDictionaryWord(r.w)).toBe(false);
  });

  it('no sampled word page links a thin word as related', () => {
    for (const w of ['apple', 'book', 'cat', 'dog', 'water', 'school', 'whether', 'yo']) {
      for (const r of dictionaryRelatedWords({ w }, INDEX)) {
        expect(isThinDictionaryWord(r.w), `${w} -> ${r.w}`).toBe(false);
      }
    }
  });

  it('related entries are unique and carry a Bangla meaning', () => {
    const related = dictionaryRelatedWords({ w: 'water' }, INDEX);
    expect(new Set(related.map((r) => r.w)).size).toBe(related.length);
    for (const r of related) expect(r.bn.length).toBeGreaterThan(0);
  });
});
