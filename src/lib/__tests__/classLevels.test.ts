// Eduvelto — classLevels regression (19 Dec 2026).
//
// Pins the Dec 2026 NCTB Class 6–8 fix: Classes 6/7 NCTB rows and
// Class 8 question-bank rows carry mixed educationType values, so the
// class-6-8 level matches on classLevel alone — while every other
// level still requires its educationType, so an SSC-vocational row
// never leaks into the SSC level. Also pins the class-filter option
// list (every level offered, uncovered live values kept as extras)
// and ?class= deep-link normalisation.
import { describe, expect, it } from 'vitest';
import {
  CLASS_LEVELS,
  classFilterFromParam,
  classFilterOptions,
  classLevelBySlug,
  levelMatchesRow,
  matchesClassFilter,
} from '../classLevels';

describe('classLevels (19 Dec 2026)', () => {
  it('level slugs are unique and resolvable', () => {
    const slugs = CLASS_LEVELS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(classLevelBySlug(slug)?.slug).toBe(slug);
    expect(classLevelBySlug('class-1-5')?.educationType).toBe('Primary'); // NCTB Class 1-5, owner 24 Dec 2026
  });

  it('Class 6–8 matches NCTB rows on classLevel alone, whatever the educationType', () => {
    const def = classLevelBySlug('class-6-8');
    expect(def).toBeDefined();
    if (!def) return;
    expect(levelMatchesRow(def, { educationType: 'NCTB', classLevel: 'Class 6' })).toBe(true);
    expect(levelMatchesRow(def, { educationType: 'NCTB', classLevel: 'Class 7' })).toBe(true);
    expect(levelMatchesRow(def, { educationType: 'Class 8', classLevel: 'Class 8' })).toBe(true);
    expect(levelMatchesRow(def, { classLevel: 'Class 6' })).toBe(true);
    expect(levelMatchesRow(def, { educationType: 'SSC', classLevel: 'SSC' })).toBe(false);
  });

  it('other levels require their educationType (vocational rows do not leak into SSC)', () => {
    const ssc = classLevelBySlug('class-9-10');
    const technical = classLevelBySlug('technical');
    expect(ssc).toBeDefined();
    expect(technical).toBeDefined();
    if (!ssc || !technical) return;
    expect(levelMatchesRow(ssc, { educationType: 'SSC', classLevel: 'SSC' })).toBe(true);
    expect(levelMatchesRow(ssc, { educationType: 'Technical', classLevel: 'SSC' })).toBe(false);
    expect(
      levelMatchesRow(technical, { educationType: 'Technical', classLevel: 'Ssc Vocational' }),
    ).toBe(true);
    expect(levelMatchesRow(technical, { educationType: 'SSC', classLevel: 'Ssc Vocational' })).toBe(
      false,
    );
  });

  it('filter options list every level first, then uncovered live values as extras', () => {
    const options = classFilterOptions(['Class 6', 'SSC', 'Honours', 'Honours']);
    expect(options.slice(0, CLASS_LEVELS.length).map((o) => o.value)).toEqual(
      CLASS_LEVELS.map((c) => `level:${c.slug}`),
    );
    expect(options[options.length - 1]?.value).toBe('Honours');
    expect(options.filter((o) => o.value === 'Honours')).toHaveLength(1);
  });

  it('matchesClassFilter honours level values, raw values and the empty filter', () => {
    const row = { educationType: 'NCTB', classLevel: 'Class 7' };
    expect(matchesClassFilter(row, '')).toBe(true);
    expect(matchesClassFilter(row, 'level:class-6-8')).toBe(true);
    expect(matchesClassFilter(row, 'level:class-9-10')).toBe(false);
    expect(matchesClassFilter(row, 'Class 7')).toBe(true);
    expect(matchesClassFilter(row, 'Class 6')).toBe(false);
    expect(matchesClassFilter(row, 'level:no-such-level')).toBe(false);
  });

  it('?class= deep links normalise slug and level forms', () => {
    expect(classFilterFromParam(null)).toBe('');
    expect(classFilterFromParam('class-6-8')).toBe('level:class-6-8');
    expect(classFilterFromParam('level:hsc')).toBe('level:hsc');
  });
});
