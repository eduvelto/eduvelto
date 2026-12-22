// Thin-page lane 4 regression (22 Dec 2026): every guide is
// page-specific, bilingual and substantial; no banned public claims.
import { describe, expect, it } from 'vitest';
import {
  ALL_THIN_LANE4_GUIDES,
  CLASS_GUIDES,
  JOB_SUBJECT_GUIDES,
  LIFE_GUIDES,
  SYLLABUS_MOCK_GUIDES,
  thinGuideWordCount,
} from '../thinLane4Guides';

describe('thin lane4 guides', () => {
  it('covers jobs, class, life and singleton shells', () => {
    expect(Object.keys(JOB_SUBJECT_GUIDES).sort()).toEqual(['bank', 'bcs', 'ntrca', 'primary-teacher']);
    expect(Object.keys(SYLLABUS_MOCK_GUIDES).sort()).toEqual(['bank', 'bcs', 'ntrca', 'primary-teacher']);
    expect(Object.keys(CLASS_GUIDES).sort()).toEqual(['class-6-8', 'class-9-10', 'hsc', 'madrasa', 'technical']);
    expect(Object.keys(LIFE_GUIDES).sort()).toEqual(['budget', 'calculators', 'pdf-tools', 'planner']);
    expect(ALL_THIN_LANE4_GUIDES).toHaveLength(20);
  });

  it('each guide adds substantial bn+en text', () => {
    for (const [name, g] of ALL_THIN_LANE4_GUIDES) {
      const bn = thinGuideWordCount([g.headingBn, ...g.paragraphsBn, ...g.bulletsBn].join(' '));
      const en = thinGuideWordCount([g.headingEn, ...g.paragraphsEn, ...g.bulletsEn].join(' '));
      expect(bn, `${name} bn`).toBeGreaterThanOrEqual(95);
      expect(en, `${name} en`).toBeGreaterThanOrEqual(110);
      expect(g.paragraphsBn.length, name).toBe(g.paragraphsEn.length);
      expect(g.bulletsBn.length, name).toBe(g.bulletsEn.length);
    }
  });

  it('guides are unique, not templated copies', () => {
    const bnFirst = ALL_THIN_LANE4_GUIDES.map(([, g]) => g.paragraphsBn[0]);
    const enFirst = ALL_THIN_LANE4_GUIDES.map(([, g]) => g.paragraphsEn[0]);
    expect(new Set(bnFirst).size).toBe(bnFirst.length);
    expect(new Set(enFirst).size).toBe(enFirst.length);
  });

  it('no banned public claims in guide text', () => {
    const all = ALL_THIN_LANE4_GUIDES.flatMap(([, g]) => [
      g.headingBn, g.headingEn, ...g.paragraphsBn, ...g.paragraphsEn, ...g.bulletsBn, ...g.bulletsEn,
    ]).join(' ');
    expect(all).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW|no upload|browser-processing|আপলোড হয় না|সংরক্ষণ হয় না/i);
  });
});
