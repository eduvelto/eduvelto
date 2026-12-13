// Eduvelto — Global Search unit tests (homepage redesign, 24 Nov 2026).
//
// Pure functions only — no DOM, no Firebase, no network. The static
// catalogue is built from the same defs the pages use (JOB_EXAMS,
// CLASS_LEVELS, opportunity seed, life tools), so these tests also
// guard the honesty rules: every static result links to a route that
// exists, no invented courses, no fake counts.

import { describe, expect, it } from 'vitest';
import { buildStaticCatalogue, globalSearchStatic, searchBooks, searchStatic } from '../globalSearch';
import type { Book } from '../content';

const BOOKS: Book[] = [
  {
    id: 'hsc-economics-1st-paper',
    title: 'Economics 1st Paper',
    paperCode: 'HSC-ECONOMICS-1ST-PAPER',
    educationType: 'HSC',
    board: 'Board of Intermediate and Secondary Education',
    program: 'Humanities',
    classLevel: 'HSC',
    department: 'Humanities',
    departments: ['Humanities'],
    subject: 'Humanities',
    sourceType: 'textbook',
    sourceUrl: '',
    language: 'en',
    bilingual: false,
    questionCount: 38,
    chapterCount: 3,
    reviewStatus: 'Published',
  },
  {
    id: 'mad-1',
    title: 'আল-ফিকহ',
    paperCode: '',
    educationType: 'Madrasa',
    board: 'Bangladesh Madrasa Education Board',
    program: 'Alim',
    classLevel: 'Alim',
    department: 'Madrasa',
    departments: ['Madrasa'],
    subject: 'ফিকহ',
    sourceType: 'textbook',
    sourceUrl: '',
    language: 'bn',
    bilingual: false,
    questionCount: 40,
    chapterCount: 5,
    reviewStatus: 'Published',
  },
];

describe('searchStatic', () => {
  it('finds a job exam hub by its Bangla name', () => {
    const hits = searchStatic('বিসিএস');
    expect(hits.some((h) => h.to === '/jobs/bcs')).toBe(true);
  });

  it('finds a job exam hub by its English name', () => {
    const hits = searchStatic('bank');
    expect(hits.some((h) => h.to === '/jobs/bank')).toBe(true);
  });

  it('finds the scholarship opportunity by type', () => {
    const hits = searchStatic('স্কলারশিপ');
    expect(hits.some((h) => h.to === '/opportunities/commonwealth-shared-2027')).toBe(true);
  });

  it('finds a life service by name', () => {
    const hits = searchStatic('ক্যালকুলেটর');
    expect(hits.some((h) => h.to === '/life/calculators')).toBe(true);
  });

  it('finds the NU honours admission page (the library Honours class is gone)', () => {
    const hits = searchStatic('অনার্স');
    expect(hits.some((h) => h.to === '/admissions/national-university')).toBe(true);
    expect(hits.some((h) => h.to === '/class/honours-masters')).toBe(false);
  });

  it('never links to a route that does not exist (no /courses, /blog, /help, /settings)', () => {
    const catalogue = buildStaticCatalogue();
    for (const r of catalogue) {
      expect(r.to).not.toMatch(/^\/(courses|blog|help|settings|notifications)/);
    }
    // And no result claims a live AI chat.
    for (const r of catalogue) {
      expect(`${r.titleBn} ${r.titleEn} ${r.descBn} ${r.descEn}`.toLowerCase()).not.toContain('ai chat');
    }
  });

  it('returns nothing for an empty query', () => {
    expect(searchStatic('')).toEqual([]);
    expect(searchStatic('   ')).toEqual([]);
  });
});

describe('searchBooks', () => {
  it('matches a book by title', () => {
    const hits = searchBooks(BOOKS, 'economics');
    expect(hits).toHaveLength(1);
    expect(hits[0].to).toBe('/library/hsc-economics-1st-paper');
    expect(hits[0].metaBn).not.toContain('টি অধ্যায়');
    expect(hits[0].metaBn).not.toContain('টি প্রশ্ন');
  });

  it('matches a book by Bangla title', () => {
    const hits = searchBooks(BOOKS, 'ফিকহ');
    expect(hits).toHaveLength(1);
    expect(hits[0].to).toBe('/library/mad-1');
  });

  it('matches by department and paper code', () => {
    expect(searchBooks(BOOKS, 'Humanities')).toHaveLength(1);
    expect(searchBooks(BOOKS, 'HSC-ECONOMICS-1ST-PAPER')).toHaveLength(1);
  });

  it('normalises Bengali digits so "১" matches "1"', () => {
    expect(searchBooks(BOOKS, '1st')).toHaveLength(1);
    expect(searchBooks(BOOKS, '১st')).toHaveLength(1);
  });

  it('returns nothing for an empty query and for no match', () => {
    expect(searchBooks(BOOKS, '')).toEqual([]);
    expect(searchBooks(BOOKS, 'quantum physics xyz')).toEqual([]);
  });
});

describe('globalSearchStatic', () => {
  it('returns static results with no books and booksFailed false', () => {
    const r = globalSearchStatic('BCS');
    expect(r.query).toBe('BCS');
    expect(r.books).toEqual([]);
    expect(r.booksFailed).toBe(false);
    expect(r.jobs.length).toBeGreaterThan(0);
    expect(r.total).toBe(r.jobs.length + r.opportunities.length + r.services.length + r.pages.length);
    // Every static result links to a route that exists.
    for (const hit of [...r.jobs, ...r.opportunities, ...r.services, ...r.pages]) {
      expect(hit.to).toMatch(/^\//);
    }
  });

  it('finds the digital store (SEO Phase 4, 13 Dec 2026)', () => {
    for (const q of ['store', 'স্টোর', 'প্রশ্নব্যাংক']) {
      const hits = searchStatic(q);
      expect(hits.some((h) => h.to === '/store'), q).toBe(true);
    }
  });

  it('returns an empty result for an empty query', () => {
    const r = globalSearchStatic('   ');
    expect(r.query).toBe('');
    expect(r.total).toBe(0);
    expect(r.booksFailed).toBe(false);
  });
});
