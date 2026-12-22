// 300+ buffer lane 4 guard (22 Dec 2026): audit of all 510 sitemap
// locale pages in news/admissions/jobs/opportunities/convert against
// prerendered <main> text (dist after 459f4af4) found none under 300
// words; the 12 pages below sat at 301-351 in at least one locale.
// Baselines are the exact measured counts; each buffer guide must
// lift its page to at least 400 main words in both locales.

import { describe, expect, it } from 'vitest';
import {
  ADMISSION_BUFFER_GUIDES,
  BCS_READING_BUFFER_GUIDE,
  JOBS_COMMON_BUFFER_GUIDE,
  OPPORTUNITY_HUB_BUFFER_GUIDE,
  RECENT_REPEATED_BUFFER_GUIDE,
  SYLLABUS_MOCK_BUFFER_GUIDES,
} from '../thin300Lane4Guides';
import type { ThinGuide } from '../thinLane4Guides';

const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
const guideWords = (g: ThinGuide, lang: 'bn' | 'en') =>
  lang === 'bn'
    ? words([g.headingBn, ...g.paragraphsBn, ...g.bulletsBn])
    : words([g.headingEn, ...g.paragraphsEn, ...g.bulletsEn]);

// [page, guide, baseline bn, baseline en]
const PROJECTED: Array<[string, ThinGuide, number, number]> = [
  ['admissions/engineering/buet', ADMISSION_BUFFER_GUIDES['engineering/buet'], 301, 328],
  ['admissions/gst/b', ADMISSION_BUFFER_GUIDES['gst/b'], 314, 336],
  ['admissions/gst/c', ADMISSION_BUFFER_GUIDES['gst/c'], 329, 351],
  ['admissions/du/kha', ADMISSION_BUFFER_GUIDES['du/kha'], 337, 385],
  ['admissions/agriculture/agriculture', ADMISSION_BUFFER_GUIDES['agriculture/agriculture'], 342, 383],
  ['jobs/syllabus-mock/primary-teacher', SYLLABUS_MOCK_BUFFER_GUIDES['primary-teacher'], 313, 359],
  ['jobs/syllabus-mock/ntrca', SYLLABUS_MOCK_BUFFER_GUIDES['ntrca'], 318, 377],
  ['jobs/syllabus-mock/bank', SYLLABUS_MOCK_BUFFER_GUIDES['bank'], 329, 369],
  ['opportunities', OPPORTUNITY_HUB_BUFFER_GUIDE, 318, 317],
  ['jobs/common', JOBS_COMMON_BUFFER_GUIDE, 330, 363],
  ['jobs/recent-repeated', RECENT_REPEATED_BUFFER_GUIDE, 335, 351],
  ['jobs/bcs/practice/english/reading', BCS_READING_BUFFER_GUIDE, 335, 325],
];

describe('thin300Lane4Guides', () => {
  it('lifts every borderline page to at least 400 main words per locale', () => {
    for (const [page, guide, bn, en] of PROJECTED) {
      expect(guide, page).toBeTruthy();
      expect(bn + guideWords(guide, 'bn'), `${page} bn`).toBeGreaterThanOrEqual(400);
      expect(en + guideWords(guide, 'en'), `${page} en`).toBeGreaterThanOrEqual(400);
    }
  });

  it('guides are original, digit-free and label-free', () => {
    const seen = new Set<string>();
    for (const [, guide] of PROJECTED) {
      const all = [
        guide.headingBn, guide.headingEn,
        ...guide.paragraphsBn, ...guide.paragraphsEn,
        ...guide.bulletsBn, ...guide.bulletsEn,
      ].join(' ');
      expect(all).not.toMatch(/[0-9০-৯]/);
      expect(all).not.toMatch(/যাচাইকৃত|verified|NEEDS-REVIEW/i);
      expect(seen.has(guide.paragraphsBn[0])).toBe(false);
      seen.add(guide.paragraphsBn[0]);
    }
  });
});
