// Remaining thin-page lane 3 guard (22 Dec 2026): news had no page
// under 300 main words in the audit; opportunities, NU groups, the
// CKRUET signpost, the nursing mock, BCS English and the Bangla job
// subject lists were still under 300. Baselines below are the exact
// prerendered <main> word counts measured from dist on 22 Dec 2026
// (sitemap URLs, both locales). Each guide must lift its page to at
// least 305 main words so the margin survives small shell changes.

import { describe, expect, it } from 'vitest';
import {
  ALL_LANE3_REMAINING_GUIDES,
  BCS_ENGLISH_EXTRA_GUIDE,
  CKRUET_EXTRA_GUIDE,
  JOB_SUBJECT_EXTRA_GUIDES,
  NU_GROUP_GUIDES,
  NURSING_MOCK_EXTRA_GUIDE,
  OPPORTUNITY_GUIDES,
  lane3GuideWords,
} from '../thinRemainingLane3Guides';
import type { ThinGuide } from '../thinLane4Guides';

// [guide, baseline bn, baseline en] for every audited thin page.
const PROJECTED: Array<[string, ThinGuide, number, number]> = [
  ['opportunities/google-skillshop', OPPORTUNITY_GUIDES['google-skillshop'], 148, 159],
  ['opportunities/upwork', OPPORTUNITY_GUIDES['upwork'], 156, 163],
  ['opportunities/kaggle-learn', OPPORTUNITY_GUIDES['kaggle-learn'], 163, 176],
  ['opportunities/unicef-writer-editor-2026', OPPORTUNITY_GUIDES['unicef-writer-editor-2026'], 178, 197],
  ['opportunities/commonwealth-shared-2027', OPPORTUNITY_GUIDES['commonwealth-shared-2027'], 209, 241],
  ['opportunities/undrr-intern-pm-2026', OPPORTUNITY_GUIDES['undrr-intern-pm-2026'], 222, 253],
  ['opportunities/bpsc-non-cadre-2026', OPPORTUNITY_GUIDES['bpsc-non-cadre-2026'], 267, 283],
  ['admissions/engineering/ckruet', CKRUET_EXTRA_GUIDE, 157, 165],
  ['admissions/national-university/science', NU_GROUP_GUIDES['science'], 186, 206],
  ['admissions/national-university/business', NU_GROUP_GUIDES['business'], 190, 210],
  ['admissions/national-university/humanities', NU_GROUP_GUIDES['humanities'], 191, 211],
  ['admissions/nursing/mock', NURSING_MOCK_EXTRA_GUIDE, 273, 297],
  ['jobs/bcs/subjects/english', BCS_ENGLISH_EXTRA_GUIDE, 216, 248],
  ['jobs/ntrca/subjects', JOB_SUBJECT_EXTRA_GUIDES['ntrca'], 274, 300],
  ['jobs/bank/subjects', JOB_SUBJECT_EXTRA_GUIDES['bank'], 278, 311],
  ['jobs/primary-teacher/subjects', JOB_SUBJECT_EXTRA_GUIDES['primary-teacher'], 284, 313],
  // BCS subject list was already over 300 in both locales; the extra
  // guide renders there too and must not shrink it.
  ['jobs/bcs/subjects', JOB_SUBJECT_EXTRA_GUIDES['bcs'], 321, 349],
];

describe('thinRemainingLane3Guides', () => {
  it('covers exactly the audited thin pages', () => {
    expect(Object.keys(OPPORTUNITY_GUIDES).sort()).toEqual([
      'bpsc-non-cadre-2026',
      'commonwealth-shared-2027',
      'google-skillshop',
      'kaggle-learn',
      'undrr-intern-pm-2026',
      'unicef-writer-editor-2026',
      'upwork',
    ]);
    expect(Object.keys(NU_GROUP_GUIDES).sort()).toEqual([
      'business',
      'humanities',
      'science',
    ]);
    expect(Object.keys(JOB_SUBJECT_EXTRA_GUIDES).sort()).toEqual([
      'bank',
      'bcs',
      'ntrca',
      'primary-teacher',
    ]);
    expect(ALL_LANE3_REMAINING_GUIDES).toHaveLength(17);
  });

  it('lifts every audited thin page to >=305 main words per locale', () => {
    for (const [slug, guide, baseBn, baseEn] of PROJECTED) {
      expect(guide, slug).toBeDefined();
      expect(baseBn + lane3GuideWords(guide, 'bn'), `${slug} bn`).toBeGreaterThanOrEqual(305);
      expect(baseEn + lane3GuideWords(guide, 'en'), `${slug} en`).toBeGreaterThanOrEqual(305);
    }
  });

  it('each guide is substantive and balanced across locales', () => {
    for (const [slug, guide] of ALL_LANE3_REMAINING_GUIDES) {
      expect(guide.paragraphsBn.length, slug).toBe(guide.paragraphsEn.length);
      expect(guide.bulletsBn.length, slug).toBe(guide.bulletsEn.length);
      expect(guide.bulletsBn.length, slug).toBeGreaterThanOrEqual(2);
      expect(lane3GuideWords(guide, 'bn'), `${slug} bn words`).toBeGreaterThanOrEqual(45);
      expect(lane3GuideWords(guide, 'en'), `${slug} en words`).toBeGreaterThanOrEqual(45);
    }
  });

  it('guides are not duplicated across pages', () => {
    const paragraphs = ALL_LANE3_REMAINING_GUIDES.flatMap(([, g]) => [
      ...g.paragraphsBn,
      ...g.paragraphsEn,
    ]);
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
    const bullets = ALL_LANE3_REMAINING_GUIDES.flatMap(([, g]) => [
      ...g.bulletsBn,
      ...g.bulletsEn,
    ]);
    expect(new Set(bullets).size).toBe(bullets.length);
  });

  it('carries no banned public claims, labels or invented dates', () => {
    const text = ALL_LANE3_REMAINING_GUIDES.flatMap(([, g]) => [
      g.headingBn,
      g.headingEn,
      ...g.paragraphsBn,
      ...g.paragraphsEn,
      ...g.bulletsBn,
      ...g.bulletsEn,
    ]).join(' ');
    expect(text).not.toMatch(/no-upload|never leaves|browser-processing/i);
    expect(text).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW|verified/i);
    // No digits at all: no new dates, fees, seats or counts.
    expect(text).not.toMatch(/[0-9০-৯]/);
  });
});
