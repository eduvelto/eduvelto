// Eduvelto app — Word-of-the-Day light entries (v0.2.2, 10 Dec 2026).
//
// The generated module (scripts/generate-word-of-day-entries.ts)
// must cover EVERY verified pool word with a real entry (word,
// Bangla meaning, English definition, example) — the Home screen
// renders the Word of the Day from this module alone, without the
// whole 6,795-word dictionary. A missing entry would render an
// empty Word-of-the-Day card, so the count is pinned here.
import { describe, expect, it } from 'vitest';
import { VERIFIED_WORDS } from '../../../lib/dictionaryWorld';
import { WORD_OF_DAY_ENTRIES, wordOfDayEntryFor } from '../../../lib/wordOfDayEntries';
import { verifiedWordOfDayForDate } from '../../../lib/dictionaryWordOfDay';

describe('wordOfDayEntries (generated, light Home data)', () => {
  it('covers every verified pool word', () => {
    expect(Object.keys(WORD_OF_DAY_ENTRIES).length).toBe(VERIFIED_WORDS.length);
    for (const word of VERIFIED_WORDS) {
      expect(WORD_OF_DAY_ENTRIES[word]).toBeDefined();
    }
  });

  it("today's word resolves with meaning, definition and example", () => {
    const word = verifiedWordOfDayForDate(new Date());
    const entry = wordOfDayEntryFor(word);
    expect(entry).toBeDefined();
    expect(entry!.w).toBe(word);
    expect(entry!.bn.trim().length).toBeGreaterThan(0);
    expect(entry!.def.trim().length).toBeGreaterThan(0);
    expect(entry!.ex.trim().length).toBeGreaterThan(0);
  });

  it('returns undefined for an unknown word', () => {
    expect(wordOfDayEntryFor('notawordzzzz')).toBeUndefined();
  });
});
