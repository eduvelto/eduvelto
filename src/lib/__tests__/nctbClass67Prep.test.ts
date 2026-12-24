// Eduvelto — NCTB Class 6–7 activation prep (Lane5, 22 Dec 2026).
//
// Pins the audit outcome: Class 6/7 books are 0 live because the
// NCTB metadata import never ran (no manifest from nctb.gov.bd), and
// Classes 1–5 were removed by owner order (27 Nov 2026). The prep
// delivered is (a) taxonomy/cascade plumbing so the 12 live Class 8
// books — and future Class 6/7 rows — are selectable in Library and
// Directory, and (b) a manifest TEMPLATE derived only from existing
// secondary-bank subject structure, which the importer must reject
// until official-source fields are filled verbatim. No fake book,
// lesson, edition year or URL may enter through this path.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_CLASS_LEVELS,
  CASCADE_STREAMS,
  EDUCATION_TYPES,
  LIBRARY_CLASSES,
  cascadeClasses,
  cascadeGroups,
  libraryClassOptions,
  libraryDepartmentOptions,
} from '../taxonomy';
import { cascadeToDirectoryFilters } from '../content';
import { classLevelBySlug, levelMatchesRow } from '../classLevels';

const readJson = (p: string) =>
  JSON.parse(readFileSync(resolve(__dirname, p), 'utf8')) as Record<string, unknown>;

describe('NCTB Class 6–7 prep: taxonomy plumbing', () => {
  it('Library taxonomy lists the Class 8 type and Class 6/7/8 levels', () => {
    expect(EDUCATION_TYPES).toContain('Class 8');
    for (const cl of ['Class 6', 'Class 7', 'Class 8']) {
      expect(ALL_CLASS_LEVELS).toContain(cl);
    }
    expect(LIBRARY_CLASSES['Class 8']).toEqual(['Class 6', 'Class 7', 'Class 8']);
    expect(libraryClassOptions('Class 8')).toEqual(['Class 6', 'Class 7', 'Class 8']);
    // Departments are the live Class 8 subject names.
    expect(libraryDepartmentOptions('Class 8', 'Class 8')).toContain('বাংলা');
    expect(libraryDepartmentOptions('Class 8', 'Class 8')).toContain('English');
  });

  it('Classes 1–5 present as NCTB Primary (owner order 24 Dec 2026, NCTB credit)', () => {
    for (const cl of ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5']) {
      expect(ALL_CLASS_LEVELS).toContain(cl);
    }
    expect(classLevelBySlug('class-1-5')?.educationType).toBe('Primary');
    expect(EDUCATION_TYPES).toContain('Primary');
    expect(LIBRARY_CLASSES['Primary']).toEqual(['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5']);
  });

  it('Directory cascade offers Lower Secondary with Class 6/7/8 and no group step', () => {
    const general = CASCADE_STREAMS.find((s) => s.stream === 'general');
    expect(general?.levels.map((l) => l.value)).toEqual([
      'Primary',
      'Lower Secondary',
      'Secondary',
      'Higher Secondary',
    ]);
    expect(cascadeClasses('general', 'Primary').map((o) => o.value)).toEqual([
      'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    ]);
    expect(cascadeClasses('general', 'Lower Secondary').map((o) => o.value)).toEqual([
      'Class 6',
      'Class 7',
      'Class 8',
    ]);
    expect(cascadeGroups('general', 'Lower Secondary', 'Class 6')).toEqual([]);
  });

  it('cascade translation maps Lower Secondary to the Class 8 type', () => {
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: 'Lower Secondary', classLevel: '', group: '' }),
    ).toEqual({ type: 'Class 8' });
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: 'Lower Secondary', classLevel: 'Class 6', group: '' }),
    ).toEqual({ type: 'Class 8', classLevel: 'Class 6' });
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: 'Lower Secondary', classLevel: 'Class 7', group: '' }),
    ).toEqual({ type: 'Class 8', classLevel: 'Class 7' });
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: 'Primary', classLevel: 'Class 3', group: '' }),
    ).toEqual({ type: 'Primary', classLevel: 'Class 3' });
    // General "All" now includes Primary + Class 8 alongside SSC/HSC.
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: '', classLevel: '', group: '' }),
    ).toEqual({ types: ['Primary', 'Class 8', 'SSC', 'HSC'] });
    // Existing mappings unchanged.
    expect(
      cascadeToDirectoryFilters({ stream: 'general', level: 'Secondary', classLevel: 'SSC', group: 'Science' }),
    ).toEqual({ type: 'SSC', classLevel: 'SSC', program: 'Science' });
  });

  it('future Class 6/7 NCTB rows match the class-6-8 level', () => {
    const def = classLevelBySlug('class-6-8');
    expect(def).toBeDefined();
    if (!def) return;
    expect(levelMatchesRow(def, { educationType: 'Class 8', classLevel: 'Class 6' })).toBe(true);
    expect(levelMatchesRow(def, { educationType: 'Class 8', classLevel: 'Class 7' })).toBe(true);
  });
});

describe('NCTB Class 6–7 prep: manifest template honesty', () => {
  const template = readJson('../../../scripts/fixtures/nctb-class6-7-manifest.template.json');
  const books = template.books as Array<Record<string, unknown>>;

  it('covers exactly the 7 existing secondary-bank subjects for Class 6 and 7', () => {
    expect(books).toHaveLength(14);
    const ids = books.map((b) => b.id).sort();
    const subjects = ['bangla', 'bgs', 'english', 'ict', 'islam', 'math', 'science'];
    const expected = [6, 7].flatMap((c) => subjects.map((s) => `nctb-class-${c}-${s}`)).sort();
    expect(ids).toEqual(expected);
    for (const b of books) {
      expect(b.educationType).toBe('Class 8');
      expect(['Class 6', 'Class 7']).toContain(b.classLevel);
    }
  });

  it('asserts no edition year, URL or verified title — official source still needed', () => {
    for (const b of books) {
      expect(b.status).toBe('awaiting-official-source');
      expect(b.titleProvisional).toBe(true);
      expect(b.editionYear).toBeNull();
      expect(b.sourceUrl).toBeNull();
      expect(b.sourcePageUrl).toBeNull();
      expect(String(b.provenance)).toContain('banks/secondary-questions/');
      expect(Array.isArray(b.neededFromOfficialSource)).toBe(true);
    }
    // No fabricated nctb.gov.bd URL anywhere in the template.
    expect(JSON.stringify(template)).not.toMatch(/https?:\/\/[^\s"]*nctb\.gov\.bd/);
  });

  it('fixture holds NCTB Class 1-7 (77) plus 12 Class 8 books', () => {
    const fixture = readJson('../../../scripts/fixtures/books.json') as {
      data: { books: Array<{ classLevel: string }> };
    };
    const byClass = new Map<string, number>();
    for (const b of fixture.data.books) {
      byClass.set(b.classLevel, (byClass.get(b.classLevel) ?? 0) + 1);
    }
    expect(byClass.get('Class 6')).toBe(22);
    expect(byClass.get('Class 7')).toBe(22);
    expect(byClass.get('Class 1')).toBe(3);
    expect(byClass.get('Class 5')).toBe(9);
    expect(byClass.get('Class 8')).toBe(12);
  });
});
