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
      'aalto-excellence-scholarship-2027',
      'aspire-leaders-program-2027',
      'au-emerging-global-leader-2027',
      'bpsc-non-cadre-2026',
      'chinese-government-scholarship-2027',
      'commonwealth-shared-2027',
      'eiffel-excellence-scholarship-2027',
      'gates-cambridge-2027',
      'global-ugrad-2027',
      'google-skillshop',
      'isdb-icf-undergraduate-scholarship-2027',
      'itm-antwerp-dgd-scholarship-2027',
      'kaggle-learn',
      'kaust-fellowship-fall-2027',
      'kth-scholarship-2027',
      'ku-leuven-inspiring-outstanding-2027',
      'minnesota-global-excellence-2027',
      'paris-cite-smarts-up-2027',
      'queen-elizabeth-commonwealth-2027',
      'stipendium-hungaricum-2027',
      'tue-scholarship-for-excellence-2027',
      'undrr-intern-pm-2026',
      'unesco-internship-pool-2026',
      'unfccc-remote-internship-2027',
      'unicef-writer-editor-2026',
      'upwork',
      'waseda-gsaps-mext-2027',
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
    expect(ALL_LANE3_REMAINING_GUIDES).toHaveLength(37);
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
    // Opportunity guides restate their own seed record's dates and
    // conditions (23 Dec 2026 nearest-deadline batches), so digits
    // are banned only in the non-opportunity guides, where no new
    // dates, fees, seats or counts may be introduced.
    const nonOpportunity = ALL_LANE3_REMAINING_GUIDES.filter(
      ([slug]) => !slug.startsWith('opportunities/'),
    )
      .flatMap(([, g]) => [g.headingBn, g.headingEn, ...g.paragraphsBn, ...g.paragraphsEn, ...g.bulletsBn, ...g.bulletsEn])
      .join(' ');
    expect(nonOpportunity).not.toMatch(/[0-9০-৯]/);
  });
});
