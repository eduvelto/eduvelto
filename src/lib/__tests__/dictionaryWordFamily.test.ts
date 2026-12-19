// Eduvelto — Word Family tests (Dictionary Gaps Step 4, 1 Dec 2026).
//
// Pins the word-family overlay: 26 of the 100 verified words carry
// verified derivational forms (34 pairs total), each form a
// single-word a-z/hyphen string, never the word itself, at most 10
// per word, with the two-source attribution. Every other word —
// verified words without a family (be, can, the, ...) and unverified
// words (elephant, happy, ...) — has NO record: the page must show
// the honest not-recorded note, never an invented form.

import { describe, expect, it } from 'vitest';
import WORD_FAMILY_BATCH_01 from '../dictionary/word-family-batch-01.json';
import WORD_FAMILY_BATCH_02 from '../dictionary/word-family-batch-02.json';
import WORD_FAMILY_BATCH_03 from '../dictionary/word-family-batch-03.json';
import WORD_FAMILY_BATCH_04 from '../dictionary/word-family-batch-04.json';
import {
  VERIFIED_WORD_FAMILY_COUNT,
  wordFamilyRecordFor,
  type WordFamilyRecord,
} from '../dictionaryWordFamily';

const RECORDS = WORD_FAMILY_BATCH_01 as unknown as WordFamilyRecord[];
const SINGLE = /^[a-z][a-z\-]*$/;

describe('dictionaryWordFamily (Step 4, 1 Dec 2026)', () => {
  it('covers 26 verified words with 34 verified forms', () => {
    // Merged count (batch 01 + batch 02 + batch 03 + batch 04):
    // 26 + 2,087 + 4 + 8 = 2,125 records (batch 04, 19 Dec 2026).
    expect(VERIFIED_WORD_FAMILY_COUNT).toBe(2125);
    expect(RECORDS).toHaveLength(26);
    const words = RECORDS.map((r) => r.w.toLowerCase());
    expect(new Set(words).size).toBe(26);
    const pairs = RECORDS.reduce((n, r) => n + r.forms.length, 0);
    expect(pairs).toBe(34);
  });

  it('every form is a genuine single-word derivation, never the word itself', () => {
    for (const r of RECORDS) {
      expect(r.forms.length).toBeGreaterThan(0);
      expect(r.forms.length).toBeLessThanOrEqual(10);
      expect(new Set(r.forms).size).toBe(r.forms.length);
      for (const f of r.forms) {
        expect(SINGLE.test(f)).toBe(true);
        expect(f).not.toBe(r.w.toLowerCase());
      }
    }
  });

  it('every record carries the two-source attribution', () => {
    for (const r of RECORDS) {
      expect(r.source).toContain('Open English WordNet');
      expect(r.source).toContain('Wiktionary');
      expect(r.checkedAt).toBe('2026-12-01');
    }
  });

  it('spot-checks known families', () => {
    expect(wordFamilyRecordFor('time')?.forms).toEqual(['timely']);
    expect(wordFamilyRecordFor('know')?.forms).toEqual(['knowable', 'knower', 'knowing']);
    expect(wordFamilyRecordFor('use')?.forms).toEqual(['usable', 'user', 'usage']);
    expect(wordFamilyRecordFor('day')?.forms).toEqual(['daily']);
    expect(wordFamilyRecordFor('year')?.forms).toEqual(['yearly']);
  });

  it('inflections and sense-mismatches are excluded', () => {
    // going/thinking/longer are inflections, not derivations.
    expect(wordFamilyRecordFor('go')?.forms).not.toContain('going');
    expect(wordFamilyRecordFor('think')?.forms).not.toContain('thinking');
    expect(wordFamilyRecordFor('think')?.forms).not.toContain('thought');
    expect(wordFamilyRecordFor('long')?.forms).not.toContain('longer');
    // Variant spelling 'useable' is not the verified form; 'usable' is.
    expect(wordFamilyRecordFor('use')?.forms).not.toContain('useable');
    // Modal 'must' -> 'musty' and container 'can' -> 'cannery' are
    // sense-mismatched: no record for either word at all.
    expect(wordFamilyRecordFor('must')).toBeUndefined();
    expect(wordFamilyRecordFor('can')).toBeUndefined();
  });

  it('returns undefined for words without a verified family', () => {
    expect(wordFamilyRecordFor('be')).toBeUndefined();
    expect(wordFamilyRecordFor('the')).toBeUndefined();
    expect(wordFamilyRecordFor('great')).toBeUndefined();
    expect(wordFamilyRecordFor('elephant')).toBeUndefined();
    expect(wordFamilyRecordFor('happy')).toBeUndefined();
    expect(wordFamilyRecordFor('')).toBeUndefined();
  });

  it('looks up case-insensitively', () => {
    expect(wordFamilyRecordFor('TIME')?.forms).toEqual(['timely']);
    expect(wordFamilyRecordFor(' Time ')?.w).toBe('time');
  });
});

describe('dictionaryWordFamily — batch 02 (7 Dec 2026, item H)', () => {
  const RECORDS_02 = WORD_FAMILY_BATCH_02 as unknown as WordFamilyRecord[];

  it('covers 2,087 batches 02–06 words with 2,967 verified forms', () => {
    expect(RECORDS_02).toHaveLength(2087);
    const words = RECORDS_02.map((r) => r.w.toLowerCase());
    expect(new Set(words).size).toBe(2087);
    const pairs = RECORDS_02.reduce((n, r) => n + r.forms.length, 0);
    expect(pairs).toBe(2967);
  });

  it('every form is a genuine single-word derivation, never the word itself', () => {
    for (const r of RECORDS_02) {
      expect(r.forms.length).toBeGreaterThan(0);
      expect(r.forms.length).toBeLessThanOrEqual(10);
      expect(new Set(r.forms).size).toBe(r.forms.length);
      for (const f of r.forms) {
        expect(SINGLE.test(f)).toBe(true);
        expect(f).not.toBe(r.w.toLowerCase());
      }
    }
  });

  it('every record carries the two-source attribution', () => {
    for (const r of RECORDS_02) {
      expect(r.source).toContain('Open English WordNet');
      expect(r.source).toContain('Wiktionary');
      expect(r.checkedAt).toBe('2026-12-07');
    }
  });

  it('spot-checks known families', () => {
    expect(wordFamilyRecordFor('abandon')?.forms).toEqual(['abandonment']);
  });

  it('eyeball drops stay dropped (sense-mismatch + variant spellings)', () => {
    // Sense-mismatched homographs dropped in the batch-02 eyeball pass
    // ('bat' and 'hawk' lost their only candidate form, so they have
    // no record at all — the drop is the absence itself).
    expect(wordFamilyRecordFor('bat')).toBeUndefined();
    expect(wordFamilyRecordFor('hawk')).toBeUndefined();
    expect(wordFamilyRecordFor('rock')?.forms ?? []).not.toContain('rocker');
    // Variant spellings dropped in favour of the kept form.
    expect(wordFamilyRecordFor('agony')?.forms ?? []).not.toContain('agonise');
    expect(wordFamilyRecordFor('agony')?.forms).toContain('agonize');
  });
});

describe('dictionaryWordFamily — batch 03 (19 Dec 2026)', () => {
  const RECORDS_03 = WORD_FAMILY_BATCH_03 as unknown as WordFamilyRecord[];

  it('covers the 4 enriched thin words with 6 verified forms', () => {
    expect(RECORDS_03).toHaveLength(4);
    expect(RECORDS_03.map((r) => r.w).sort()).toEqual([
      'atlantic',
      'olympics',
      'protestant',
      'trillion',
    ]);
    const pairs = RECORDS_03.reduce((n, r) => n + r.forms.length, 0);
    expect(pairs).toBe(6);
    for (const r of RECORDS_03) {
      expect(r.source).toContain('Wiktionary');
      expect(r.checkedAt).toBe('2026-12-19');
      for (const f of r.forms) {
        expect(SINGLE.test(f)).toBe(true);
        expect(f).not.toBe(r.w.toLowerCase());
      }
    }
  });

  it('spot-checks the verified families', () => {
    expect(wordFamilyRecordFor('atlantic')?.forms).toEqual(['transatlantic']);
    expect(wordFamilyRecordFor('olympics')?.forms).toEqual(['olympic', 'olympian']);
    expect(wordFamilyRecordFor('protestant')?.forms).toEqual(['protestantism']);
    expect(wordFamilyRecordFor('trillion')?.forms).toEqual(['trillionth', 'trillionaire']);
  });
});

describe('dictionaryWordFamily — batch 04 (19 Dec 2026)', () => {
  const RECORDS_04 = WORD_FAMILY_BATCH_04 as unknown as WordFamilyRecord[];

  it('covers 8 thin words with 16 verified related forms', () => {
    expect(RECORDS_04).toHaveLength(8);
    expect(RECORDS_04.map((r) => r.w).sort()).toEqual([
      'I',
      'a',
      'its',
      'these',
      'those',
      'thou',
      'whichever',
      'would',
    ]);
    const pairs = RECORDS_04.reduce((n, r) => n + r.forms.length, 0);
    expect(pairs).toBe(16);
    for (const r of RECORDS_04) {
      expect(r.source.length).toBeGreaterThan(0);
      expect(r.checkedAt).toBe('2026-12-19');
      for (const f of r.forms) {
        expect(SINGLE.test(f)).toBe(true);
        expect(f).not.toBe(r.w.toLowerCase());
      }
    }
  });

  it('spot-checks the verified related forms', () => {
    expect(wordFamilyRecordFor('a')?.forms).toEqual(['an']);
    expect(wordFamilyRecordFor('I')?.forms).toEqual(['me', 'my', 'mine', 'myself']);
    expect(wordFamilyRecordFor('its')?.forms).toEqual(['itself']);
    expect(wordFamilyRecordFor('would')?.forms).toEqual(['will']);
  });
});
