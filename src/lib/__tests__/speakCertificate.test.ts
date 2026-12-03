// Eduvelto Speak — final test + certificate tests (2 Dec 2026).
//
// Guards the Spoken certificate criteria: the final test is 20
// FRESH MCQs per unit, testing the unit's own patterns and
// vocabulary with new sentences (never the lesson questions
// themselves — 3 Dec 2026 fresh-exam change), spread evenly
// across lessons; the certificate needs all lessons done
// and a best attempt >= 70%; the display ID is EV-SPK-XXXXXX and
// deterministic per learner + unit.

import { describe, expect, it } from 'vitest';
import {
  SPEAK_FINAL_TOTAL,
  buildSpeakFinalQuestions,
  speakExamDerived,
  speakExerciseToFinalQuestion,
} from '../speakExam';
import {
  buildSpeakCertificateId,
  computeSpeakCertificateEligibility,
  speakUnitLessonIds,
} from '../speakCertificate';
import { SPEAK_UNITS, joinTiles, normaliseSpoken } from '../speakCourse';
import type { SpeakExamAttempt } from '../speakExam';

function attempt(percentage: number): SpeakExamAttempt {
  const score = Math.round((percentage / 100) * 20);
  return {
    id: `att-${percentage}`,
    userId: 'u1',
    courseId: 'speak',
    levelId: 'greetings',
    score,
    totalQuestions: 20,
    percentage,
    passed: percentage >= 60,
    certificateEligible: percentage >= 70,
    attemptedAt: null,
    attemptNumber: 1,
  };
}

describe('buildSpeakFinalQuestions', () => {
  it('builds exactly 20 questions for Greetings', () => {
    const qs = buildSpeakFinalQuestions('greetings');
    expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
  });

  // Speak Batch 2 (2 Dec 2026): Units 3–5 each build a 20-question
  // fresh final on their own lessons' patterns (7 + 7 + 6).
  it.each(['numbers-time-days', 'my-family-my-home', 'daily-routine'] as const)(
    'builds exactly 20 questions for %s (7 + 7 + 6)',
    (unitId) => {
      const qs = buildSpeakFinalQuestions(unitId);
      expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
      const perLesson = new Map<string, number>();
      for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
      expect(perLesson.get(`${unitId}-1`)).toBe(7);
      expect(perLesson.get(`${unitId}-2`)).toBe(7);
      expect(perLesson.get(`${unitId}-3`)).toBe(6);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    },
  );

  // Speak Batch 3 (3 Dec 2026): Units 6–8 each build a 20-question
  // fresh final on their own lessons' patterns (7 + 7 + 6).
  it.each(['simple-present', 'simple-past', 'asking-questions'] as const)(
    'builds exactly 20 questions for %s (7 + 7 + 6)',
    (unitId) => {
      const qs = buildSpeakFinalQuestions(unitId);
      expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
      const perLesson = new Map<string, number>();
      for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
      expect(perLesson.get(`${unitId}-1`)).toBe(7);
      expect(perLesson.get(`${unitId}-2`)).toBe(7);
      expect(perLesson.get(`${unitId}-3`)).toBe(6);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    },
  );

  // Speak Batch 4 (3 Dec 2026): Units 9–11 each build a 20-question
  // fresh final on their own lessons' patterns (7 + 7 + 6).
  it.each(['shopping-market', 'directions-places', 'picture-description-basics'] as const)(
    'builds exactly 20 questions for %s (7 + 7 + 6)',
    (unitId) => {
      const qs = buildSpeakFinalQuestions(unitId);
      expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
      const perLesson = new Map<string, number>();
      for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
      expect(perLesson.get(`${unitId}-1`)).toBe(7);
      expect(perLesson.get(`${unitId}-2`)).toBe(7);
      expect(perLesson.get(`${unitId}-3`)).toBe(6);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    },
  );

  // Speak Batch 5 (3 Dec 2026): Units 12–14 each build a 20-question
  // fresh final on their own lessons' patterns (7 + 7 + 6).
  it.each(['plans-and-future', 'polite-requests-opinions', 'small-talk-conversations'] as const)(
    'builds exactly 20 questions for %s (7 + 7 + 6)',
    (unitId) => {
      const qs = buildSpeakFinalQuestions(unitId);
      expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
      const perLesson = new Map<string, number>();
      for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
      expect(perLesson.get(`${unitId}-1`)).toBe(7);
      expect(perLesson.get(`${unitId}-2`)).toBe(7);
      expect(perLesson.get(`${unitId}-3`)).toBe(6);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    },
  );

  // Speak Batch 6 (3 Dec 2026): the 11 new units each build a
  // 20-question fresh final on their own lessons' patterns (7 + 7 + 6).
  it.each([
    'alphabet-sounds',
    'present-continuous',
    'making-comparisons',
    'ordering-food',
    'talking-about-travel',
    'talking-about-weather',
    'everyday-problems',
    'articles',
    'prepositions',
    'past-experiences',
    'short-story',
  ] as const)(
    'builds exactly 20 questions for %s (7 + 7 + 6)',
    (unitId) => {
      const qs = buildSpeakFinalQuestions(unitId);
      expect(qs).toHaveLength(SPEAK_FINAL_TOTAL);
      const perLesson = new Map<string, number>();
      for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
      expect(perLesson.get(`${unitId}-1`)).toBe(7);
      expect(perLesson.get(`${unitId}-2`)).toBe(7);
      expect(perLesson.get(`${unitId}-3`)).toBe(6);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    },
  );

  it('covers all three lessons (7 + 7 + 6)', () => {
    const qs = buildSpeakFinalQuestions('greetings');
    const perLesson = new Map<string, number>();
    for (const q of qs) perLesson.set(q.lessonId, (perLesson.get(q.lessonId) ?? 0) + 1);
    expect(perLesson.get('greetings-1')).toBe(7);
    expect(perLesson.get('greetings-2')).toBe(7);
    expect(perLesson.get('greetings-3')).toBe(6);
  });

  it('is deterministic — same unit, same questions in the same order', () => {
    const a = buildSpeakFinalQuestions('greetings').map((q) => q.id);
    const b = buildSpeakFinalQuestions('greetings').map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('has no duplicate questions and every question has a valid answer', () => {
    const qs = buildSpeakFinalQuestions('greetings');
    const ids = new Set(qs.map((q) => q.id));
    expect(ids.size).toBe(qs.length);
    for (const q of qs) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
      expect(q.options[q.answerIndex]).toBeTruthy();
      expect(q.explanationBn).toBeTruthy();
      expect(q.explanationEn).toBeTruthy();
    }
  });

  // Fresh finals (3 Dec 2026): no final question may repeat a lesson
  // exercise's own text — the final tests understanding, not memory
  // of the lesson questions. Compared normalised (case, spaces and
  // punctuation ignored) against every exercise text in the unit.
  it('asks fresh questions — none repeats a lesson exercise text', () => {
    for (const unit of SPEAK_UNITS) {
      const lessonTexts = new Set<string>();
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (ex.kind === 'mcq') lessonTexts.add(normaliseSpoken(ex.question));
          if (ex.kind === 'fill') lessonTexts.add(normaliseSpoken(ex.sentence));
          if (ex.kind === 'listen') lessonTexts.add(normaliseSpoken(ex.text));
          if (ex.kind === 'speak') lessonTexts.add(normaliseSpoken(ex.modelEn));
          if (ex.kind === 'order')
            lessonTexts.add(normaliseSpoken(joinTiles(ex.answerTiles)));
          if (ex.kind === 'match')
            for (const p of ex.pairs) lessonTexts.add(normaliseSpoken(p.en));
        }
      }
      const qs = buildSpeakFinalQuestions(unit.id);
      expect(qs.length).toBe(SPEAK_FINAL_TOTAL);
      for (const q of qs) {
        expect(lessonTexts.has(normaliseSpoken(q.question))).toBe(false);
      }
    }
  });

  it('has unique questions, unique options, and varied answer positions', () => {
    for (const unit of SPEAK_UNITS) {
      const qs = buildSpeakFinalQuestions(unit.id);
      const seen = new Set(qs.map((q) => normaliseSpoken(q.question)));
      expect(seen.size).toBe(qs.length);
      for (const q of qs) {
        const opts = new Set(q.options.map((o) => normaliseSpoken(o)));
        expect(opts.size).toBe(q.options.length);
      }
      // The old converter put most correct answers first; fresh
      // finals must spread them across positions.
      const positions = new Set(qs.map((q) => q.answerIndex));
      expect(positions.size).toBeGreaterThanOrEqual(3);
    }
  });

  it('returns [] for an unknown unit', () => {
    expect(buildSpeakFinalQuestions('no-such-unit')).toEqual([]);
  });

  it('never scores speaking exercises', () => {
    const unit = SPEAK_UNITS.find((u) => u.id === 'greetings');
    expect(unit).toBeDefined();
    const speakEx = unit!.lessons
      .flatMap((l) => l.exercises)
      .filter((e) => e.kind === 'speak');
    expect(speakEx.length).toBeGreaterThan(0);
    for (const ex of speakEx) {
      expect(speakExerciseToFinalQuestion(ex, 'greetings-1')).toBeNull();
    }
  });
});

describe('speakExamDerived', () => {
  it('14/20 is 70% and certificate-eligible; 12/20 passes without the certificate', () => {
    expect(speakExamDerived(14, 20)).toEqual({
      percentage: 70,
      passed: true,
      certificateEligible: true,
    });
    expect(speakExamDerived(12, 20)).toEqual({
      percentage: 60,
      passed: true,
      certificateEligible: false,
    });
    expect(speakExamDerived(11, 20)).toEqual({
      percentage: 55,
      passed: false,
      certificateEligible: false,
    });
  });
});

describe('speakUnitLessonIds', () => {
  it('Greetings needs its 3 lessons', () => {
    expect(speakUnitLessonIds('greetings')).toEqual([
      'greetings-1',
      'greetings-2',
      'greetings-3',
    ]);
  });
});

describe('buildSpeakCertificateId', () => {
  it('is EV-SPK-XXXXXX and deterministic per learner + unit', () => {
    const a = buildSpeakCertificateId('uid-abc', 'greetings');
    expect(a).toMatch(/^EV-SPK-[A-Z0-9]{6}$/);
    expect(buildSpeakCertificateId('uid-abc', 'greetings')).toBe(a);
    expect(buildSpeakCertificateId('uid-other', 'greetings')).not.toBe(a);
  });
});

describe('computeSpeakCertificateEligibility', () => {
  const allLessons = ['greetings-1', 'greetings-2', 'greetings-3'];

  it('eligible only with all lessons + best attempt >= 70%', () => {
    const el = computeSpeakCertificateEligibility(allLessons, [attempt(70)], 'greetings');
    expect(el.eligible).toBe(true);
    expect(el.lessonsDone).toBe(3);
    expect(el.bestPercentage).toBe(70);
    expect(el.missing).toEqual([]);
  });

  it('not eligible with a lesson missing, even at 100%', () => {
    const el = computeSpeakCertificateEligibility(
      ['greetings-1', 'greetings-2'],
      [attempt(100)],
      'greetings',
    );
    expect(el.eligible).toBe(false);
    expect(el.lessonsDone).toBe(2);
    expect(el.missing.length).toBe(1);
  });

  it('not eligible below 70% even with all lessons', () => {
    const el = computeSpeakCertificateEligibility(allLessons, [attempt(65)], 'greetings');
    expect(el.eligible).toBe(false);
    expect(el.bestPercentage).toBe(65);
  });

  it('not eligible with no attempt', () => {
    const el = computeSpeakCertificateEligibility(allLessons, [], 'greetings');
    expect(el.eligible).toBe(false);
    expect(el.bestPercentage).toBeNull();
  });

  it('best attempt wins across retakes', () => {
    const el = computeSpeakCertificateEligibility(
      allLessons,
      [attempt(55), attempt(80)],
      'greetings',
    );
    expect(el.eligible).toBe(true);
    expect(el.bestPercentage).toBe(80);
  });
});
