// Eduvelto — English Course content-integrity tests (Worker C, 30 Nov 2026;
// Day 3, 1 Dec 2026).
//
// Guards what matters most: every Level 1 and Level 2 lesson exists
// with a non-empty body and a real dialogue + speaking mission (no
// stubs), all routes resolve to real data, the exams are valid
// 20-question MCQ sets with one correct answer each, and Levels
// 3–5 carry TITLES ONLY — no lesson bodies are faked for them.

import { describe, expect, it } from 'vitest';
import {
  COURSE_LEVELS,
  ENGLISH_COURSE_ROUTES,
  LEVEL1_CHALLENGES,
  LEVEL1_EXAM,
  LEVEL1_EXAM_PASS_MARK,
  LEVEL1_LESSONS,
  LEVEL2_EXAM,
  LEVEL2_EXAM_PASS_MARK,
  LEVEL2_LESSONS,
  PICTURE_SCENES,
  SPEAKING_SELF_ASSESSMENT,
  SPEAKING_SELF_ASSESSMENT_L2,
  courseLevelBySlug,
  level1LessonBySlug,
  level2LessonBySlug,
} from '../englishCourse';
import { LEVEL1_LESSON_BODIES } from '../englishCourseLevel1Bodies';
import { LEVEL1_LESSON_SPOKEN } from '../englishCourseLevel1Spoken';
import {
  LEVEL2_LESSON_BODIES,
  LEVEL2_LESSON_SPOKEN,
} from '../englishCourseLevel2Bodies';

const wordCount = (texts: string[]) =>
  texts.join(' ').split(/\s+/).filter(Boolean).length;

describe('english course — structure', () => {
  it('has 5 levels, Levels 1–2 complete', () => {
    expect(COURSE_LEVELS).toHaveLength(5);
    expect(COURSE_LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5]);
    expect(COURSE_LEVELS[0].status).toBe('complete');
    expect(COURSE_LEVELS[1].status).toBe('complete');
    for (const level of COURSE_LEVELS.slice(2)) {
      expect(level.status).toBe('coming-soon');
    }
  });

  it('Level 1 has 12 lessons with unique slugs, paths and order 1–12', () => {
    expect(LEVEL1_LESSONS).toHaveLength(12);
    expect(new Set(LEVEL1_LESSONS.map((l) => l.slug)).size).toBe(12);
    expect(new Set(LEVEL1_LESSONS.map((l) => l.path)).size).toBe(12);
    expect(LEVEL1_LESSONS.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const lesson of LEVEL1_LESSONS) {
      expect(lesson.path).toBe(`/english-course/level-1/lesson/${lesson.slug}`);
      expect(lesson.titleBn.trim().length).toBeGreaterThan(0);
      expect(lesson.titleEn.trim().length).toBeGreaterThan(0);
      expect(lesson.summaryBn.trim().length).toBeGreaterThan(0);
      expect(lesson.summaryEn.trim().length).toBeGreaterThan(0);
      expect(lesson.minutes).toBeGreaterThanOrEqual(10);
    }
  });

  it('Level 2 has 12 lessons with unique slugs, paths and order 1–12', () => {
    expect(LEVEL2_LESSONS).toHaveLength(12);
    expect(new Set(LEVEL2_LESSONS.map((l) => l.slug)).size).toBe(12);
    expect(new Set(LEVEL2_LESSONS.map((l) => l.path)).size).toBe(12);
    expect(LEVEL2_LESSONS.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const lesson of LEVEL2_LESSONS) {
      expect(lesson.path).toBe(`/english-course/level-2/lesson/${lesson.slug}`);
      expect(lesson.titleBn.trim().length).toBeGreaterThan(0);
      expect(lesson.titleEn.trim().length).toBeGreaterThan(0);
      expect(lesson.summaryBn.trim().length).toBeGreaterThan(0);
      expect(lesson.summaryEn.trim().length).toBeGreaterThan(0);
      expect(lesson.minutes).toBeGreaterThanOrEqual(10);
    }
  });

  it('Levels 3–5 have 12 lesson titles each and no bodies', () => {
    for (const level of COURSE_LEVELS.slice(2)) {
      expect(level.lessonTitlesBn).toHaveLength(12);
      expect(level.lessonTitlesEn).toHaveLength(12);
      for (const title of [...level.lessonTitlesBn, ...level.lessonTitlesEn]) {
        expect(title.trim().length).toBeGreaterThan(0);
        // Titles only — no body text is stored for these levels.
        expect(LEVEL1_LESSON_BODIES[title]).toBeUndefined();
        expect(LEVEL2_LESSON_BODIES[title]).toBeUndefined();
      }
      expect(courseLevelBySlug(level.slug)).toBe(level);
    }
  });

  it('route list covers hub, 5 levels, 24 lessons, grammar, certificate, exams', () => {
    // 1 hub + 5 levels + 2 extra pages (grammar, certificate) +
    // 3 Level 1 extras + 1 Level 2 exam + 12 Level 1 lessons +
    // 12 Level 2 lessons = 36 routes.
    expect(ENGLISH_COURSE_ROUTES).toHaveLength(36);
    expect(new Set(ENGLISH_COURSE_ROUTES).size).toBe(36);
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/grammar');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/certificate');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/level-1/exam');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/level-2/exam');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/level-1/picture-description');
    expect(ENGLISH_COURSE_ROUTES).toContain('/english-course/level-1/challenges');
    for (const lesson of LEVEL1_LESSONS) {
      expect(ENGLISH_COURSE_ROUTES).toContain(lesson.path);
    }
    for (const lesson of LEVEL2_LESSONS) {
      expect(ENGLISH_COURSE_ROUTES).toContain(lesson.path);
    }
    // Every route is under the course hub and has no raw-slug param.
    for (const route of ENGLISH_COURSE_ROUTES) {
      expect(route.startsWith('/english-course')).toBe(true);
      expect(route).not.toContain(':');
    }
  });
});

describe('english course — Level 1 lesson bodies (no stubs)', () => {
  it('every Level 1 lesson has a body, keyed by slug', () => {
    expect(Object.keys(LEVEL1_LESSON_BODIES).sort()).toEqual(
      LEVEL1_LESSONS.map((l) => l.slug).sort(),
    );
  });

  it('every lesson body is substantial in both languages', () => {
    for (const lesson of LEVEL1_LESSONS) {
      const body = LEVEL1_LESSON_BODIES[lesson.slug];
      expect(wordCount(body.explanationBn)).toBeGreaterThanOrEqual(100);
      expect(wordCount(body.explanationEn)).toBeGreaterThanOrEqual(100);
      expect(body.examples.length).toBeGreaterThanOrEqual(6);
      expect(body.vocabulary.length).toBeGreaterThanOrEqual(6);
      expect(body.practice.length).toBeGreaterThanOrEqual(4);
      for (const ex of body.examples) {
        expect(ex.en.trim().length).toBeGreaterThan(0);
        expect(ex.bn.trim().length).toBeGreaterThan(0);
      }
      for (const item of body.practice) {
        expect(item.questionEn.trim().length).toBeGreaterThan(0);
        expect(item.questionBn.trim().length).toBeGreaterThan(0);
        expect(item.answerEn.trim().length).toBeGreaterThan(0);
        expect(item.answerBn.trim().length).toBeGreaterThan(0);
      }
      expect(level1LessonBySlug(lesson.slug)).toBe(lesson);
    }
  });

  it('lesson 12 is the picture-description lesson, matching the picture page', () => {
    const last = LEVEL1_LESSONS[LEVEL1_LESSONS.length - 1];
    expect(last.slug).toBe('picture-description-basics');
    expect(PICTURE_SCENES.length).toBeGreaterThanOrEqual(4);
  });
});

describe('english course — picture description', () => {
  it('has 4 text-described scenes with prompts and model sentences', () => {
    expect(PICTURE_SCENES).toHaveLength(4);
    expect(new Set(PICTURE_SCENES.map((s) => s.slug)).size).toBe(4);
    for (const scene of PICTURE_SCENES) {
      expect(wordCount(scene.sceneBn)).toBeGreaterThanOrEqual(30);
      expect(wordCount(scene.sceneEn)).toBeGreaterThanOrEqual(30);
      expect(scene.promptsBn.length).toBeGreaterThanOrEqual(4);
      expect(scene.promptsEn.length).toBe(scene.promptsBn.length);
      expect(scene.modelSentences.length).toBeGreaterThanOrEqual(5);
      expect(scene.usefulWords.length).toBeGreaterThanOrEqual(6);
      // No external image: scenes are text only.
      expect(JSON.stringify(scene)).not.toMatch(/https?:\/\//);
    }
  });
});

describe('english course — challenges', () => {
  it('has 14 daily challenges, days 1–14, each doable in ≤5 minutes', () => {
    expect(LEVEL1_CHALLENGES).toHaveLength(14);
    expect(LEVEL1_CHALLENGES.map((c) => c.day)).toEqual(
      Array.from({ length: 14 }, (_, i) => i + 1),
    );
    for (const c of LEVEL1_CHALLENGES) {
      expect(c.titleBn.trim().length).toBeGreaterThan(0);
      expect(c.titleEn.trim().length).toBeGreaterThan(0);
      expect(c.taskBn.trim().length).toBeGreaterThan(0);
      expect(c.taskEn.trim().length).toBeGreaterThan(0);
      expect(c.tipBn.trim().length).toBeGreaterThan(0);
      expect(c.tipEn.trim().length).toBeGreaterThan(0);
      expect(c.minutes).toBeGreaterThan(0);
      expect(c.minutes).toBeLessThanOrEqual(5);
    }
  });
});

describe('english course — Level 1 exam (MCQ only)', () => {
  it('has 20 MCQs with 4 options, one valid answer and explanations', () => {
    expect(LEVEL1_EXAM).toHaveLength(20);
    expect(new Set(LEVEL1_EXAM.map((q) => q.id)).size).toBe(20);
    expect(LEVEL1_EXAM_PASS_MARK).toBe(12);
    for (const q of LEVEL1_EXAM) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(4);
      expect(q.questionEn.trim().length).toBeGreaterThan(0);
      expect(q.questionBn.trim().length).toBeGreaterThan(0);
      expect(q.explanationBn.trim().length).toBeGreaterThan(0);
      expect(q.explanationEn.trim().length).toBeGreaterThan(0);
      // Every question maps to a real Level 1 lesson.
      expect(level1LessonBySlug(q.lessonSlug)).toBeDefined();
    }
  });

  it('exam covers at least 10 different lessons', () => {
    expect(new Set(LEVEL1_EXAM.map((q) => q.lessonSlug)).size).toBeGreaterThanOrEqual(10);
  });

  it('speaking part is a self-assessment checklist, not a scored test', () => {
    expect(SPEAKING_SELF_ASSESSMENT).toHaveLength(8);
    for (const item of SPEAKING_SELF_ASSESSMENT) {
      expect(item.bn.trim().length).toBeGreaterThan(0);
      expect(item.en.trim().length).toBeGreaterThan(0);
    }
    // No speaking score exists anywhere in the exam data.
    expect(JSON.stringify(LEVEL1_EXAM)).not.toMatch(/speaking.?score/i);
  });
});

describe('english course — Level 2 lesson bodies (no stubs)', () => {
  it('every Level 2 lesson has a body, keyed by slug', () => {
    expect(Object.keys(LEVEL2_LESSON_BODIES).sort()).toEqual(
      LEVEL2_LESSONS.map((l) => l.slug).sort(),
    );
  });

  it('every Level 2 lesson body is substantial in both languages', () => {
    for (const lesson of LEVEL2_LESSONS) {
      const body = LEVEL2_LESSON_BODIES[lesson.slug];
      expect(wordCount(body.explanationBn)).toBeGreaterThanOrEqual(100);
      expect(wordCount(body.explanationEn)).toBeGreaterThanOrEqual(100);
      expect(body.examples.length).toBeGreaterThanOrEqual(6);
      expect(body.vocabulary.length).toBeGreaterThanOrEqual(6);
      expect(body.practice.length).toBeGreaterThanOrEqual(4);
      for (const ex of body.examples) {
        expect(ex.en.trim().length).toBeGreaterThan(0);
        expect(ex.bn.trim().length).toBeGreaterThan(0);
      }
      for (const item of body.practice) {
        expect(item.questionEn.trim().length).toBeGreaterThan(0);
        expect(item.questionBn.trim().length).toBeGreaterThan(0);
        expect(item.answerEn.trim().length).toBeGreaterThan(0);
        expect(item.answerBn.trim().length).toBeGreaterThan(0);
      }
      expect(level2LessonBySlug(lesson.slug)).toBe(lesson);
    }
  });
});

describe('english course — conversation-first spoken data (Day 3)', () => {
  it('every Level 1 lesson has a dialogue (8 lines, 2 speakers) and a mission', () => {
    expect(Object.keys(LEVEL1_LESSON_SPOKEN).sort()).toEqual(
      LEVEL1_LESSONS.map((l) => l.slug).sort(),
    );
    for (const lesson of LEVEL1_LESSONS) {
      const spoken = LEVEL1_LESSON_SPOKEN[lesson.slug];
      expect(spoken.dialogue.lines).toHaveLength(8);
      expect(spoken.dialogue.personAEn.trim().length).toBeGreaterThan(0);
      expect(spoken.dialogue.personBEn.trim().length).toBeGreaterThan(0);
      for (const line of spoken.dialogue.lines) {
        expect(['A', 'B']).toContain(line.who);
        expect(line.en.trim().length).toBeGreaterThan(0);
        expect(line.bn.trim().length).toBeGreaterThan(0);
      }
      expect(spoken.mission.seconds).toBeGreaterThanOrEqual(30);
      expect(spoken.mission.seconds).toBeLessThanOrEqual(60);
      expect(spoken.mission.taskEn.trim().length).toBeGreaterThan(0);
      expect(spoken.mission.taskBn.trim().length).toBeGreaterThan(0);
    }
  });

  it('every Level 2 lesson has a dialogue (8 lines, 2 speakers) and a mission', () => {
    expect(Object.keys(LEVEL2_LESSON_SPOKEN).sort()).toEqual(
      LEVEL2_LESSONS.map((l) => l.slug).sort(),
    );
    for (const lesson of LEVEL2_LESSONS) {
      const spoken = LEVEL2_LESSON_SPOKEN[lesson.slug];
      expect(spoken.dialogue.lines).toHaveLength(8);
      for (const line of spoken.dialogue.lines) {
        expect(line.en.trim().length).toBeGreaterThan(0);
        expect(line.bn.trim().length).toBeGreaterThan(0);
      }
      expect(spoken.mission.seconds).toBeGreaterThanOrEqual(30);
      expect(spoken.mission.seconds).toBeLessThanOrEqual(60);
    }
  });
});

describe('english course — Level 2 exam (MCQ only)', () => {
  it('has 20 MCQs with 4 options, one valid answer and explanations', () => {
    expect(LEVEL2_EXAM).toHaveLength(20);
    expect(new Set(LEVEL2_EXAM.map((q) => q.id)).size).toBe(20);
    expect(LEVEL2_EXAM_PASS_MARK).toBe(12);
    for (const q of LEVEL2_EXAM) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(4);
      expect(q.questionEn.trim().length).toBeGreaterThan(0);
      expect(q.questionBn.trim().length).toBeGreaterThan(0);
      expect(q.explanationBn.trim().length).toBeGreaterThan(0);
      expect(q.explanationEn.trim().length).toBeGreaterThan(0);
      // Every question maps to a real Level 2 lesson.
      expect(level2LessonBySlug(q.lessonSlug)).toBeDefined();
    }
  });

  it('exam covers all 12 Level 2 lessons', () => {
    expect(new Set(LEVEL2_EXAM.map((q) => q.lessonSlug)).size).toBe(12);
  });

  it('Level 2 speaking part is a self-assessment checklist, not a scored test', () => {
    expect(SPEAKING_SELF_ASSESSMENT_L2).toHaveLength(8);
    for (const item of SPEAKING_SELF_ASSESSMENT_L2) {
      expect(item.bn.trim().length).toBeGreaterThan(0);
      expect(item.en.trim().length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(LEVEL2_EXAM)).not.toMatch(/speaking.?score/i);
  });
});
