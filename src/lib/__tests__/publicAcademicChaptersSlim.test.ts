// Academic chapters slim lookup (6 Dec 2026, performance split).
//
// Guards the generated src/lib/publicAcademicChaptersSlim.ts against
// drift from the derived chapter list in src/lib/publicAcademic.ts:
// seo.ts resolves /learn/practice SEO from the slim copy on first
// paint, so a stale slim file would serve wrong chapter titles or
// hide indexable chapters. If this fails after a verified Academic
// batch lands, re-run:
//   node scripts/generate-academic-chapters-slim.mjs
import { describe, expect, it } from 'vitest';
import {
  PUBLIC_ACADEMIC_CHAPTERS,
  publicAcademicChaptersFor as chaptersForFull,
} from '../publicAcademic';
import {
  PUBLIC_ACADEMIC_CHAPTERS_SLIM,
  publicAcademicChaptersFor as chaptersForSlim,
} from '../publicAcademicChaptersSlim';

describe('publicAcademicChaptersSlim', () => {
  it('matches the derived chapter list exactly', () => {
    expect(PUBLIC_ACADEMIC_CHAPTERS_SLIM).toEqual(PUBLIC_ACADEMIC_CHAPTERS);
  });

  it('resolves chapters identically to the full pool lookup', () => {
    const pairs = new Set<string>();
    for (const c of PUBLIC_ACADEMIC_CHAPTERS) {
      pairs.add(`${c.classId}|${c.subjectId}`);
    }
    // Include the mapped classes (10 -> 9, 12 -> 11) and unknowns.
    for (const [classId, subjectId] of [...pairs].map((p) => p.split('|'))) {
      expect(chaptersForSlim(classId, subjectId)).toEqual(
        chaptersForFull(classId, subjectId),
      );
      if (classId === 'class-9') {
        expect(chaptersForSlim('class-10', subjectId)).toEqual(
          chaptersForFull('class-10', subjectId),
        );
      }
      if (classId === 'class-11') {
        expect(chaptersForSlim('class-12', subjectId)).toEqual(
          chaptersForFull('class-12', subjectId),
        );
      }
    }
    expect(chaptersForSlim('class-6', 'no-such-subject')).toEqual([]);
    expect(chaptersForSlim('no-such-class', 'math')).toEqual([]);
  });
});
