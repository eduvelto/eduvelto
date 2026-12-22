// Thin-page lane 4 residual regression (22 Dec 2026): NU group,
// class-extra, nursing-extra and syllabus-mock-hub guides are
// page-specific, bilingual and substantial; no banned public claims.
import { describe, expect, it } from 'vitest';
import {
  ALL_THIN_LANE4B_GUIDES,
  CLASS_EXTRA_GUIDES,
  NU_GROUP_GUIDES,
} from '../thinLane4bGuides';
import { thinGuideWordCount } from '../thinLane4Guides';

describe('thin lane4 residual guides', () => {
  it('covers NU groups and class dashboards', () => {
    expect(Object.keys(NU_GROUP_GUIDES).sort()).toEqual(['business', 'humanities', 'science']);
    expect(Object.keys(CLASS_EXTRA_GUIDES).sort()).toEqual([
      'class-6-8',
      'class-9-10',
      'hsc',
      'madrasa',
      'technical',
    ]);
    expect(ALL_THIN_LANE4B_GUIDES).toHaveLength(10);
  });

  it('each guide adds substantial bn+en text', () => {
    for (const [name, g] of ALL_THIN_LANE4B_GUIDES) {
      const bn = thinGuideWordCount([g.headingBn, ...g.paragraphsBn, ...g.bulletsBn].join(' '));
      const en = thinGuideWordCount([g.headingEn, ...g.paragraphsEn, ...g.bulletsEn].join(' '));
      // NU/hub guides carry a full card; class/nursing extras are a
      // second card on pages that already have a guide.
      const floor = name.startsWith('nu/') || name === 'syllabus-mock-hub' ? 95 : 55;
      expect(bn, `${name} bn`).toBeGreaterThanOrEqual(floor);
      expect(en, `${name} en`).toBeGreaterThanOrEqual(floor + 10);
      expect(g.paragraphsBn.length, name).toBe(g.paragraphsEn.length);
      expect(g.bulletsBn.length, name).toBe(g.bulletsEn.length);
    }
  });

  it('guides are unique, not templated copies', () => {
    const bnFirst = ALL_THIN_LANE4B_GUIDES.map(([, g]) => g.paragraphsBn[0]);
    const enFirst = ALL_THIN_LANE4B_GUIDES.map(([, g]) => g.paragraphsEn[0]);
    expect(new Set(bnFirst).size).toBe(bnFirst.length);
    expect(new Set(enFirst).size).toBe(enFirst.length);
  });

  it('no banned public claims in guide text', () => {
    const all = ALL_THIN_LANE4B_GUIDES.flatMap(([, g]) => [
      g.headingBn, g.headingEn, ...g.paragraphsBn, ...g.paragraphsEn, ...g.bulletsBn, ...g.bulletsEn,
    ]).join(' ');
    expect(all).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW|no upload|browser-processing|আপলোড হয় না|সংরক্ষণ হয় না/i);
  });
});
