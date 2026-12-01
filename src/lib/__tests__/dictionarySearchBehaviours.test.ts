// Eduvelto — dictionary search behaviours, verified for real against
// the 5,858-word index (owner brief §4 + §18, 30 Nov 2026; Batch 02 +
// Batch 03 + Batch 04, 1 Dec 2026).
//
// Each behaviour the brief lists is asserted here against the real
// search-index.json — exact, partial/prefix, Bangla, inflected forms
// (singular/plural, verb forms), fuzzy/spelling suggestions, and
// no-result guidance. Two honest gaps are pinned, not hidden:
// - Phrase search is NOT supported: the search is word-level, so a
//   multi-word phrase returns no results.
// - Idiom search is NOT part of word search: the 12 starter idioms
//   live on /dictionary/idioms, not in the word index.

import { describe, expect, it } from 'vitest';
import SEARCH_INDEX from '../dictionary/search-index.json';
import {
  isBanglaQuery,
  noResultGuidance,
  searchDictionaryIndex,
  spellingSuggestions,
  type SearchIndexEntry,
} from '../dictionarySearch';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];
const words = (rs: { entry: SearchIndexEntry }[]) => rs.map((r) => r.entry.w);

describe('dictionary search behaviours (real 5,858-word index)', () => {
  it('exact match comes first', () => {
    const rs = searchDictionaryIndex('time', INDEX);
    expect(rs.length).toBeGreaterThan(0);
    expect(rs[0].entry.w).toBe('time');
    expect(rs[0].kind).toBe('exact');
  });

  it('partial / prefix match finds longer words', () => {
    const rs = searchDictionaryIndex('know', INDEX);
    expect(words(rs)).toContain('know');
    expect(words(rs)).toContain('knowledge');
    expect(rs.find((r) => r.entry.w === 'knowledge')?.kind).toBe('prefix');
  });

  it('Bangla (native script) search finds the English word', () => {
    expect(isBanglaQuery('সময়')).toBe(true);
    const rs = searchDictionaryIndex('সময়', INDEX);
    expect(words(rs)).toContain('time');
    expect(rs.find((r) => r.entry.w === 'time')?.kind).toBe('bangla');
  });

  it('inflected verb form resolves to its base word', () => {
    // 'runs' (3rd person) is not a headword, so it resolves to 'run'.
    // ('running' IS a headword since batch 02, so it matches exactly
    // instead of resolving as an inflected form.)
    const rs = searchDictionaryIndex('runs', INDEX);
    const hit = rs.find((r) => r.entry.w === 'run');
    expect(hit).toBeDefined();
    expect(hit?.kind).toBe('inflected');
    expect(hit?.detail).toBe('run');
  });

  it('irregular verb form resolves to its base word', () => {
    const rs = searchDictionaryIndex('went', INDEX);
    expect(words(rs)).toContain('go');
    expect(rs.find((r) => r.entry.w === 'go')?.kind).toBe('inflected');
  });

  it('plural resolves to the singular base word', () => {
    const rs = searchDictionaryIndex('books', INDEX);
    const hit = rs.find((r) => r.entry.w === 'book');
    expect(hit).toBeDefined();
    expect(hit?.kind).toBe('inflected');
  });

  it('irregular plural resolves to the singular base word', () => {
    const rs = searchDictionaryIndex('children', INDEX);
    const hit = rs.find((r) => r.entry.w === 'child');
    expect(hit).toBeDefined();
    expect(hit?.kind).toBe('inflected');
  });

  it('misspelling offers a fuzzy suggestion, never a silent rewrite', () => {
    // 'knwledge' is a pure misspelling (not an inflected form), so the
    // fuzzy bucket suggests 'knowledge' — labelled, never a rewrite.
    const rs = searchDictionaryIndex('knwledge', INDEX);
    const hit = rs.find((r) => r.entry.w === 'knowledge');
    expect(hit).toBeDefined();
    expect(hit?.kind).toBe('fuzzy');
    expect(spellingSuggestions('knwledge', INDEX).map((s) => s.entry.w)).toContain('knowledge');
  });

  it('suffix and contains matches work', () => {
    const rs = searchDictionaryIndex('tion', INDEX);
    expect(rs.length).toBeGreaterThan(0);
    expect(rs.some((r) => r.kind === 'suffix' || r.kind === 'contains')).toBe(true);
  });

  it('no-result query gives honest guidance, never a guessed word', () => {
    const rs = searchDictionaryIndex('zzzzqq', INDEX);
    expect(rs).toEqual([]);
    const g = noResultGuidance('zzzzqq', INDEX);
    expect(g).not.toBeNull();
    expect(Array.isArray(g!.related)).toBe(true);
  });

  it('phrase search is not supported (pinned honest gap)', () => {
    // The search is word-level: a multi-word phrase matches no entry.
    const rs = searchDictionaryIndex('a piece of cake', INDEX);
    expect(rs).toEqual([]);
  });

  it('idioms are not in the word index (they live on /dictionary/idioms)', () => {
    const rs = searchDictionaryIndex('a piece of cake', INDEX);
    expect(words(rs)).not.toContain('a piece of cake');
  });

  it('empty query returns nothing', () => {
    expect(searchDictionaryIndex('', INDEX)).toEqual([]);
    expect(searchDictionaryIndex('   ', INDEX)).toEqual([]);
  });
});
