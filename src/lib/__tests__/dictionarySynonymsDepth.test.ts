// Dictionary depth batch 156 (21 Dec 2026, AdSense lane): the 337
// indexable-core words whose synonyms array was empty now carry
// genuine sense-matched synonyms (56) or curated related words
// (281 — months, weekdays, concrete nouns with no true synonym;
// never an invented synonym). Pins: zero empty core records, core
// stays 1,811, antonyms preserved, every item a real seed word.
import { describe, expect, it } from 'vitest';
import { synonymRecordFor, VERIFIED_SYNONYM_COUNT } from '../dictionarySynonyms';
import { INDEXABLE_DICTIONARY_WORDS } from '../dictionaryThinWords';
import { dictionaryWordBySlug } from '../dictionary';
import BATCH_156 from '../dictionary/synonyms-batch-156.json';
import { buildDictionaryEnrichment, buildDictionaryWordsData } from '../../../scripts/prerender.mjs';
import { buildDictionaryWordPage } from '../../../functions/[[path]].js';

type Row = {
  w: string;
  synonyms: string[];
  antonyms: string[];
  related?: string[];
  source: string;
  checkedAt: string;
  status?: string;
};
const rows = BATCH_156 as unknown as Row[];

describe('dictionary synonyms depth batch 156', () => {
  it('covers exactly the 337 formerly-empty core words', () => {
    expect(rows).toHaveLength(337);
    expect(new Set(rows.map((r) => r.w.toLowerCase())).size).toBe(337);
    for (const r of rows) {
      expect(INDEXABLE_DICTIONARY_WORDS.has(r.w.toLowerCase()), r.w).toBe(true);
      // The overlay is the effective record (last-wins).
      expect(synonymRecordFor(r.w)?.synonyms, r.w).toEqual(r.synonyms);
      expect(synonymRecordFor(r.w)?.related, r.w).toEqual(r.related);
    }
    expect(INDEXABLE_DICTIONARY_WORDS.size).toBe(1811);
  });

  it('56 genuine synonyms + 281 related-only; no core word left empty', () => {
    expect(rows.filter((r) => r.synonyms.length > 0)).toHaveLength(56);
    expect(rows.filter((r) => r.synonyms.length === 0 && (r.related?.length ?? 0) > 0)).toHaveLength(281);
    for (const w of INDEXABLE_DICTIONARY_WORDS) {
      const rec = synonymRecordFor(w);
      expect(rec, w).toBeDefined();
      expect(
        (rec!.synonyms.length > 0 || (rec!.related?.length ?? 0) > 0),
        `${w} still has empty synonyms/related`,
      ).toBe(true);
    }
  });

  it('every item is a real seed word, honest labelling, antonyms kept', () => {
    // 59 of the 337 carried antonyms before the overlay.
    expect(rows.filter((r) => r.antonyms.length > 0)).toHaveLength(59);
    expect(synonymRecordFor('ability')?.antonyms).toContain('inability');
    expect(synonymRecordFor('east')?.antonyms).toContain('west');
    for (const r of rows) {
      expect(r.status, r.w).toBe('ai-generated');
      expect(r.checkedAt, r.w).toBe('2026-12-21');
      expect(r.source.length, r.w).toBeGreaterThan(0);
      const items = [...r.synonyms, ...(r.related ?? [])];
      expect(items.length, r.w).toBeGreaterThanOrEqual(2);
      expect(new Set(items).size, r.w).toBe(items.length);
      for (const x of items) {
        expect(x, r.w).toMatch(/^[a-z][a-z -]*$/);
        expect(x, r.w).not.toBe(r.w);
        expect(dictionaryWordBySlug(x), `${r.w} -> ${x} not a seed word`).toBeDefined();
        expect(r.antonyms, r.w).not.toContain(x);
      }
    }
    // AI depth records are never counted as verified.
    expect(VERIFIED_SYNONYM_COUNT).toBe(2180);
  });

  it('static HTML carries synonyms and curated related words', () => {
    const words = ['ability', 'january', 'frog'].map((w) => dictionaryWordBySlug(w)!);
    const enrichment = buildDictionaryEnrichment(process.cwd(), words);
    const data = buildDictionaryWordsData(words, new Set<string>(), enrichment);
    // ability: genuine synonyms in tuple[1] (overlay, not the empty shell).
    expect(data['ability'][7]![1].map(([w]) => w)).toEqual(['capability', 'capacity', 'skill']);
    // january/frog: no invented synonym; curated related in tuple[9].
    expect(data['january'][7]![1]).toEqual([]);
    expect(data['january'][7]![9]!.map(([w]) => w)).toEqual(['month', 'year', 'calendar', 'winter']);
    expect(data['frog'][7]![9]!.map(([w]) => w)).toContain('pond');
    const shell = '<html><head><!--DICT_HEAD--></head><body><!--DICT_BODY--></body></html>';
    const jan = buildDictionaryWordPage(shell, 'bn', 'january', data['january']);
    expect(jan).toContain('সম্পর্কিত শব্দ');
    expect(jan).toContain('/bn/dictionary/month');
    expect(jan).not.toContain('সমার্থক শব্দ</h2>');
    const ability = buildDictionaryWordPage(shell, 'bn', 'ability', data['ability']);
    expect(ability).toContain('সমার্থক শব্দ');
    expect(ability).toContain('/bn/dictionary/capability');
  });

  it('prerender enrichment carries depth for ALL 337 (numeric batch order)', () => {
    // Regression pin (21 Dec 2026 lane1): prerender load() sorted
    // batch files lexicographically, so batch-156 loaded before
    // batches 16-99 and last-wins let 114 old empty records
    // overwrite the overlay in static HTML (live: secret/firework
    // had no synonyms/related section) while client data was fine.
    const words = rows.map((r) => dictionaryWordBySlug(r.w)!);
    const enrichment = buildDictionaryEnrichment(process.cwd(), words);
    for (const r of rows) {
      const tuple = enrichment.get(r.w.toLowerCase());
      expect(tuple, r.w).toBeDefined();
      expect(
        tuple![1].length > 0 || (tuple![9]?.length ?? 0) > 0,
        `${r.w} empty in prerender enrichment`,
      ).toBe(true);
      expect(tuple![1].map(([w]) => w), r.w).toEqual(r.synonyms);
      expect((tuple![9] ?? []).map(([w]) => w), r.w).toEqual(r.related ?? []);
    }
  });
});
