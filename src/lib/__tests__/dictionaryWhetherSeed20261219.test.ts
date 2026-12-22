// P10 thin-word seed fix (19 Dec 2026): `whether` carried a truncated
// archaic-pronoun seed ("Which of two", pos pron, a quoted verse example
// that did not match the Bangla gloss). Pin the corrected conjunction
// entry so the seed cannot silently regress. The word stays thin/noindex
// by policy — this guard claims no enrichment fields.
import { describe, expect, it } from 'vitest';
import { dictionaryWordBySlug } from '../dictionary';
import { THIN_DICTIONARY_WORDS } from '../dictionaryThinWords';

describe('whether seed entry', () => {
  it('is the conjunction sense with a matching example', () => {
    const entry = dictionaryWordBySlug('whether');
    expect(entry).toBeDefined();
    expect(entry?.pos).toBe('conj');
    expect(entry?.def).toContain('choice or doubt between two possibilities');
    expect(entry?.bn).toContain('কিনা');
    expect(entry?.ex).toBe('I do not know whether he will come or not.');
    expect(entry?.ipa).toBe('/ˈwɛðə(ɹ)/');
  });

  it('stays on the thin/noindex list (no invented enrichment)', () => {
    // Lifted out of thin 22 Dec 2026 (lane2: synonym 'if' +
    // enrichment second example/usage; IPA/Bangla example/
    // collocations already present).
    expect(THIN_DICTIONARY_WORDS.has('whether')).toBe(false);
  });
});
