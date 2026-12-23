// Eduvelto — hub lesson content tests (job prep audit, 22 Dec 2026).
//
// Pins the audit fix:
// - Exactly the 8 hubs that had no own prep content carry lessons;
//   the 7 hubs with existing jobUnitData prep content get none here
//   (no duplicated preparation material).
// - Every hub has real depth: an intro, an honest basis line and
//   5 lessons (4 + fast3 lane2 deepening, 22 Dec 2026), each with teaching paragraphs, key points
//   and a study task, in both Bangla and English with parity.
// - No invented pattern: lesson text states no marks, no question
//   counts and no bank counts (owner no-public-counts rule), and
//   every basis line says the circular governs.

import { describe, expect, it } from 'vitest';
import {
  JOB_HUB_LESSONS,
  JOB_HUB_LESSON_SLUGS,
  jobHubLessons,
} from '../jobHubLessons';
import { JOB_UNIT_PROFILES } from '../jobUnitData';

const MISSING_HUBS = [
  'autonomous',
  'bfsa',
  'bpsc-non-cadre',
  'cag',
  'defence',
  'it-professional',
  'others',
  'private-ngo',
];

const HUBS_WITH_OWN_PREP = [
  'bcs',
  'bank',
  'primary-teacher',
  'ntrca',
  'ministries',
  'dgfood',
  'grade-11-20',
];

describe('jobHubLessons coverage', () => {
  it('covers exactly the 8 hubs that had no own prep content', () => {
    expect([...JOB_HUB_LESSON_SLUGS].sort()).toEqual(MISSING_HUBS);
  });

  it('matches the audit: those 8 carry lessons, the other 7 do not', () => {
    // Speed lane 3 (23 Dec 2026): bpsc-non-cadre, cag and defence
    // gained sourced pattern/prep content in jobUnitData; their
    // lessons stay as complementary teaching material.
    // Lane 3 next batch (23 Dec 2026): bfsa, autonomous and
    // private-ngo gained sourced general-guidance prep (no marks
    // split — none is stated in their circulars/portals).
    // Lane 3 final batch (24 Dec 2026): others (catch-all routing +
    // Act No. 2 of 2026) and it-professional (scope still pending;
    // foundational prep + BCC 2026 example, no syllabus claimed)
    // gained prep too — all 15 hubs now carry prep content.
    const NOW_WITH_PREP = [
      'bpsc-non-cadre', 'cag', 'defence',
      'bfsa', 'autonomous', 'private-ngo',
      'others', 'it-professional',
    ];
    for (const slug of MISSING_HUBS) {
      expect(NOW_WITH_PREP, slug).toContain(slug);
      expect(JOB_UNIT_PROFILES[slug]?.prep, slug).toBeDefined();
      expect(jobHubLessons(slug), slug).not.toBeNull();
    }
    for (const slug of HUBS_WITH_OWN_PREP) {
      expect(JOB_UNIT_PROFILES[slug]?.prep, slug).toBeDefined();
      expect(jobHubLessons(slug), slug).toBeNull();
    }
    expect(jobHubLessons('nope')).toBeNull();
  });
});

describe('jobHubLessons depth and parity', () => {
  it('every hub has intro, basis and 5 full lessons in bn+en', () => {
    for (const [slug, hub] of Object.entries(JOB_HUB_LESSONS)) {
      expect(hub.hubSlug).toBe(slug);
      expect(hub.introBn.length, `${slug} introBn`).toBeGreaterThan(80);
      expect(hub.introEn.length, `${slug} introEn`).toBeGreaterThan(80);
      expect(hub.lessons.length, `${slug} lessons`).toBe(5);
      const seen = new Set<string>();
      for (const lesson of hub.lessons) {
        expect(seen.has(lesson.slug), `${slug}/${lesson.slug} dup`).toBe(false);
        seen.add(lesson.slug);
        expect(lesson.titleBn.length).toBeGreaterThan(5);
        expect(lesson.titleEn.length).toBeGreaterThan(5);
        expect(lesson.bodyBn.length, `${slug}/${lesson.slug} bodyBn`).toBeGreaterThanOrEqual(2);
        expect(lesson.bodyEn.length).toBe(lesson.bodyBn.length);
        for (const para of [...lesson.bodyBn, ...lesson.bodyEn]) {
          expect(para.length, `${slug}/${lesson.slug} para`).toBeGreaterThan(120);
        }
        expect(lesson.pointsBn.length).toBeGreaterThanOrEqual(3);
        expect(lesson.pointsEn.length).toBe(lesson.pointsBn.length);
        expect(lesson.taskBn.length).toBeGreaterThan(20);
        expect(lesson.taskEn.length).toBeGreaterThan(20);
      }
    }
  });

  it('every basis line says the circular governs', () => {
    for (const hub of Object.values(JOB_HUB_LESSONS)) {
      expect(hub.basisBn).toContain('বিজ্ঞপ্তি');
      expect(hub.basisEn.toLowerCase()).toContain('circular');
    }
  });
});

describe('jobHubLessons honesty rules', () => {
  it('states no marks, question counts or bank counts', () => {
    // Digits next to marks/questions would be an invented pattern or
    // a public count leak. Years (e.g. Food Safety Act, 2013) are
    // factual and allowed — they never sit next to these words.
    const banned =
      /[0-9০-৯]+\s*(নম্বর|marks|MCQ|প্রশ্ন)|প্রশ্নব্যাংকে|question bank has|verified questions/i;
    for (const hub of Object.values(JOB_HUB_LESSONS)) {
      const all = [
        hub.introBn,
        hub.introEn,
        hub.basisBn,
        hub.basisEn,
        ...hub.lessons.flatMap((l) => [
          l.titleBn,
          l.titleEn,
          ...l.bodyBn,
          ...l.bodyEn,
          ...l.pointsBn,
          ...l.pointsEn,
          l.taskBn,
          l.taskEn,
        ]),
      ].join('\n');
      expect(all, hub.hubSlug).not.toMatch(banned);
    }
  });

  it('it-professional lessons are labelled foundational, not a syllabus', () => {
    const hub = jobHubLessons('it-professional');
    expect(hub?.basisBn).toContain('সিলেবাস');
    expect(hub?.introEn.toLowerCase()).toContain('foundational');
  });
});
