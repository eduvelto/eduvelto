// Dictionary tool lookup — wired to the real dictionary search index
// (runtime audit 16 Dec 2026: the tool previously searched only an
// 83-word list, so education/university/exam found nothing).
import { describe, expect, it } from 'vitest';
import SEARCH_INDEX from '../../dictionary/search-index.json';
import {
  lookupDictionary,
  normalizeLookupText,
  type SearchIndexEntry,
} from '../../tools/dictionaryLookup';

const INDEX = SEARCH_INDEX as SearchIndexEntry[];

describe('lookupDictionary over the real search index', () => {
  it('finds the audit words in English, exact first, with Bangla meaning', () => {
    for (const [word, bn] of [
      ['education', 'শিক্ষা'],
      ['exam', 'পরীক্ষা'],
      ['water', 'পানি'],
      ['teacher', 'শিক্ষক'],
    ] as const) {
      const results = lookupDictionary(word, INDEX);
      expect(results[0]?.entry.w, word).toBe(word);
      expect(results[0]?.kind, word).toBe('exact');
      expect(results[0]?.entry.bn, word).toContain(bn);
      expect(results[0]?.entry.slug, word).toBe(word);
    }
    const university = lookupDictionary('university', INDEX);
    expect(university[0]?.entry.w).toBe('university');
    expect(normalizeLookupText(university[0]?.entry.bn ?? '')).toBe(
      normalizeLookupText('বিশ্ববিদ্যালয়'),
    );
  });

  it('finds words from the Bangla side (BN→EN)', () => {
    expect(lookupDictionary('শিক্ষা', INDEX)[0]?.entry.w).toBe('education');
    expect(lookupDictionary('পরীক্ষা', INDEX)[0]?.entry.w).toBe('exam');
    expect(lookupDictionary('পানি', INDEX)[0]?.entry.w).toBe('water');
    // য় typed decomposed vs stored precomposed — NFC must bridge it.
    const uni = lookupDictionary('বিশ্ববিদ্যালয়', INDEX);
    expect(uni.map((r) => r.entry.w)).toContain('university');
    expect(uni.find((r) => r.entry.w === 'university')?.kind).toBe('bangla-exact');
  });

  it('prefix search works in both directions', () => {
    const en = lookupDictionary('educ', INDEX);
    expect(en.map((r) => r.entry.w)).toContain('education');
    expect(en.find((r) => r.entry.w === 'education')?.kind).toBe('prefix');
    const bn = lookupDictionary('শিক্ষ', INDEX);
    expect(bn.length).toBeGreaterThan(0);
    expect(bn.map((r) => r.entry.w)).toContain('education');
  });

  it('resolves inflected forms explicitly, never silently', () => {
    // "running" is itself an entry, so it is an exact hit, not a rewrite.
    expect(lookupDictionary('running', INDEX)[0]?.kind).toBe('exact');
    const teachers = lookupDictionary('teachers', INDEX);
    expect(teachers.find((r) => r.entry.w === 'teacher')?.kind).toBe('inflected');
    const went = lookupDictionary('went', INDEX);
    expect(went.find((r) => r.entry.w === 'go')?.kind).toBe('inflected');
  });

  it('offers labelled fuzzy suggestions for misspellings', () => {
    const results = lookupDictionary('bok', INDEX);
    const book = results.find((r) => r.entry.w === 'book');
    expect(book?.kind).toBe('fuzzy');
  });

  it('unknown and blank queries return no invented results', () => {
    expect(lookupDictionary('zzqxw', INDEX)).toEqual([]);
    expect(lookupDictionary('', INDEX)).toEqual([]);
    expect(lookupDictionary('   ', INDEX)).toEqual([]);
  });

  it('respects the limit and returns no duplicate slugs', () => {
    const results = lookupDictionary('a', INDEX, 10);
    expect(results).toHaveLength(10);
    expect(new Set(results.map((r) => r.entry.slug)).size).toBe(10);
  });

  it('works on a small synthetic index (pure function)', () => {
    const small: SearchIndexEntry[] = [
      { w: 'apple', slug: 'apple', pos: 'n', bn: 'আপেল' },
      { w: 'apply', slug: 'apply', pos: 'v', bn: 'আবেদন করা; প্রয়োগ করা' },
    ];
    expect(lookupDictionary('apple', small)[0]?.kind).toBe('exact');
    expect(lookupDictionary('আপেল', small)[0]?.entry.w).toBe('apple');
    expect(lookupDictionary('প্রয়োগ', small)[0]?.entry.w).toBe('apply');
    expect(lookupDictionary('banana', small)).toEqual([]);
  });
});
