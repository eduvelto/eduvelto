import { describe, expect, it } from 'vitest';
import type { DirectoryRow } from '../content';
import {
  compareLibraryRows,
  librarySearchText,
  librarySectionOf,
  splitLibrarySections,
} from '../librarySections';

function row(partial: Partial<DirectoryRow>): DirectoryRow {
  return {
    id: 'x', type: '', board: '', program: '', classLevel: '',
    department: '', subject: '', paperCode: '', paperTitle: '',
    bookId: 'x', title: 'x', reviewStatus: 'Published',
    ...partial,
  };
}

describe('library sections: NCTB first, Guide Book below (26 Dec 2026)', () => {
  it('classifies NCTB, guide and other books', () => {
    expect(librarySectionOf(row({ sourceType: 'nctb-official', classLevel: 'Class 1' }))).toBe('nctb');
    expect(librarySectionOf(row({ classLevel: 'Class 8' }))).toBe('guide');
    expect(librarySectionOf(row({ classLevel: 'SSC' }))).toBe('guide');
    expect(librarySectionOf(row({ classLevel: 'HSC' }))).toBe('guide');
    expect(librarySectionOf(row({ classLevel: 'Alim' }))).toBe('other');
    expect(librarySectionOf(row({ classLevel: 'Ssc Vocational' }))).toBe('other');
  });

  it('orders NCTB before guide before other, class 1 to HSC inside', () => {
    const rows = [
      row({ id: 'guide-hsc', bookId: 'guide-hsc', classLevel: 'HSC', title: 'Physics' }),
      row({ id: 'other', bookId: 'other', classLevel: 'Alim', title: 'Fiqh' }),
      row({ id: 'nctb-8', bookId: 'nctb-8', sourceType: 'nctb-official', classLevel: 'Class 8', title: 'গণিত' }),
      row({ id: 'nctb-1', bookId: 'nctb-1', sourceType: 'nctb-official', classLevel: 'Class 1', title: 'আমার বাংলা বই' }),
      row({ id: 'guide-8', bookId: 'guide-8', classLevel: 'Class 8', title: 'গণিত' }),
    ];
    expect([...rows].sort(compareLibraryRows).map((r) => r.id)).toEqual([
      'nctb-1', 'nctb-8', 'guide-8', 'guide-hsc', 'other',
    ]);
    const sections = splitLibrarySections(rows);
    expect(sections.nctb.map((r) => r.id)).toEqual(['nctb-1', 'nctb-8']);
    expect(sections.guide.map((r) => r.id)).toEqual(['guide-8', 'guide-hsc']);
    expect(sections.other.map((r) => r.id)).toEqual(['other']);
  });

  it('search text carries section keywords', () => {
    expect(librarySearchText(row({ sourceType: 'nctb-official' }))).toContain('nctb');
    expect(librarySearchText(row({ classLevel: 'SSC' }))).toContain('guide');
    expect(librarySearchText(row({ classLevel: 'SSC' }))).toContain('গাইড');
  });
});
