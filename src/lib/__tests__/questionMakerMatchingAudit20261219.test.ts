// Eduvelto — Question Maker teacher-review / matching audit
// (19 Dec 2026, Mission-100 Day 1 item D).
// Audit result: matching pairs parse honestly (incomplete lines
// skipped, never guessed), the right column is a rotated
// permutation minimising already-matched rows, and the correct
// pairs live only in `explanation` (answer key), never in the
// student-facing question text. One bug found + fixed: right-
// column labels ran out at 20 pairs and fell back to the row
// number ("21. বাম — 21. ডান"); the label list now carries the
// full Bangla consonant order. This pins that behaviour.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { QPG_SECTION_TYPES } from '../questionPaper';
import {
  buildTeacherCustomQuestion,
  parseQpgMatchingPairs,
} from '../qpgWorkspace';

describe('parseQpgMatchingPairs audit (19 Dec 2026)', () => {
  it('parses pipe and tab separated pairs, trimmed', () => {
    expect(parseQpgMatchingPairs('ঢাকা | বাংলাদেশ\nদিল্লি\tভারত')).toEqual([
      { left: 'ঢাকা', right: 'বাংলাদেশ' },
      { left: 'দিল্লি', right: 'ভারত' },
    ]);
  });

  it('skips blank and incomplete lines, never guesses', () => {
    expect(parseQpgMatchingPairs('\nশুধু বাম\n| ডান\nবাম |\nক | খ')).toEqual([
      { left: 'ক', right: 'খ' },
    ]);
    expect(parseQpgMatchingPairs('')).toEqual([]);
  });

  it('keeps a pipe inside the right side intact', () => {
    expect(parseQpgMatchingPairs('সূত্র | a | b')).toEqual([
      { left: 'সূত্র', right: 'a | b' },
    ]);
  });
});

describe('teacher matching question audit (19 Dec 2026)', () => {
  it('needs at least two complete pairs', () => {
    expect(buildTeacherCustomQuestion({ kind: 'matching', text: '', matchingPairs: 'ক | খ', id: 'm0' })).toBeNull();
    expect(buildTeacherCustomQuestion({ kind: 'matching', text: 'মেলাও', matchingPairs: '', id: 'm0b' })).toBeNull();
  });

  it('swaps a two-pair right column and keys the true pairs', () => {
    const q = buildTeacherCustomQuestion({
      kind: 'matching', text: '', id: 'm1',
      matchingPairs: 'ঢাকা | বাংলাদেশ\nদিল্লি | ভারত',
    });
    expect(q?.type).toBe('short');
    expect(q?.marks).toBe(2);
    expect(q?.questionText).toContain('বাম পাশের সঙ্গে ডান পাশ মেলাও।');
    expect(q?.questionText).toContain('1. ঢাকা — ক. ভারত');
    expect(q?.questionText).toContain('2. দিল্লি — খ. বাংলাদেশ');
    expect(q?.explanation).toBe('ঢাকা = বাংলাদেশ\nদিল্লি = ভারত');
    // The answer key never leaks into the student-facing text.
    expect(q?.questionText).not.toContain('=');
  });

  it('right column is a permutation minimising pre-matched rows', () => {
    const q = buildTeacherCustomQuestion({
      kind: 'matching', text: 'মেলাও', id: 'm2',
      matchingPairs: 'এক | আ\nদুই | আ\nতিন | ই',
    });
    const rows = (q?.questionText ?? '').split('\n').slice(1);
    const rights = rows.map((r) => r.split('— ')[1].replace(/^[ক-য়]+\. /, ''));
    expect([...rights].sort()).toEqual(['আ', 'আ', 'ই']);
    // Duplicate right texts make 0 pre-matched impossible; 1 is min.
    const preMatched = rights.filter((r, i) => r === ['আ', 'আ', 'ই'][i]).length;
    expect(preMatched).toBe(1);
    expect(q?.explanation).toBe('এক = আ\nদুই = আ\nতিন = ই');
  });

  it('labels stay unique Bangla letters past twenty pairs', () => {
    const pairs = Array.from({ length: 25 }, (_, i) => `বাম${i + 1} | ডান${i + 1}`).join('\n');
    const q = buildTeacherCustomQuestion({ kind: 'matching', text: 'মেলাও', matchingPairs: pairs, id: 'm3' });
    const rows = (q?.questionText ?? '').split('\n').slice(1);
    expect(rows).toHaveLength(25);
    const labels = rows.map((r) => r.split('— ')[1].split('.')[0]);
    expect(new Set(labels).size).toBe(25);
    expect(labels[20]).toBe('প');
    expect(labels.every((l) => Number.isNaN(Number(l)))).toBe(true);
    expect(q?.marks).toBe(25);
  });

  it('teacher note rides after the answer key, not before it', () => {
    const q = buildTeacherCustomQuestion({
      kind: 'matching', text: 'মেলাও', id: 'm4', explanation: 'নোট',
      matchingPairs: 'ক | খ\nগ | ঘ',
    });
    expect(q?.explanation).toBe('ক = খ\nগ = ঘ\nনোট');
  });
});

describe('teacher-custom kinds + section labels (19 Dec 2026)', () => {
  it('true-false carries সত্য/মিথ্যা options and the chosen key', () => {
    const q = buildTeacherCustomQuestion({ kind: 'true-false', text: 'পৃথিবী গোল', trueFalseAnswer: 'B', id: 't1' });
    expect(q?.options).toEqual([
      { letter: 'A', text: 'সত্য' },
      { letter: 'B', text: 'মিথ্যা' },
    ]);
    expect(q?.correctLetter).toBe('B');
    expect(q?.marks).toBe(1);
  });

  it('every section type has unique id and bn+en labels', () => {
    const ids = QPG_SECTION_TYPES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of QPG_SECTION_TYPES) {
      expect(s.nameBn.trim()).not.toBe('');
      expect(s.nameEn.trim()).not.toBe('');
    }
    const matching = QPG_SECTION_TYPES.find((s) => s.id === 'matching');
    expect(matching).toMatchObject({ nameBn: 'মিলকরণ', nameEn: 'Matching', questionType: 'short' });
  });

  it('QM public copy carries no NEEDS-REVIEW or no-upload claim', () => {
    for (const page of ['QuestionPaperGeneratorPage.tsx', 'QuestionMakerLandingPage.tsx']) {
      const src = readFileSync(resolve(__dirname, '../../pages', page), 'utf8');
      expect(src).not.toContain('NEEDS-REVIEW');
      expect(src).not.toContain('আপলোড হয় না');
      expect(src.toLowerCase()).not.toContain('no upload');
      expect(src).not.toContain('তথ্য সংরক্ষণ হয় না');
    }
  });
});
