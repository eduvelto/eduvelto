// Eduvelto — English Course Day 3 helpers tests (1 Dec 2026).
//
// Guards the grammar hub data, the exam-result derivation and the
// Learning Completion Certificate eligibility + ID format. The
// Firestore write paths are covered by the emulator rules tests
// (emulator-tests/rules-english-course.test.ts), not here.

import { describe, expect, it } from 'vitest';
import {
  buildEnglishCertificateId,
  computeEnglishCertificateEligibility,
} from '../englishCertificate';
import {
  bestEnglishAttempt,
  englishExamDerived,
  type EnglishExamAttempt,
} from '../englishExamAttempts';
import { GRAMMAR_TOPICS } from '../englishGrammar';

const attempt = (percentage: number): EnglishExamAttempt => ({
  id: `a-${percentage}`,
  userId: 'u1',
  courseId: 'english',
  levelId: 'level-1',
  score: Math.round((percentage * 20) / 100),
  totalQuestions: 20,
  percentage,
  passed: percentage >= 60,
  certificateEligible: percentage >= 70,
  attemptedAt: { seconds: 1700000000, nanoseconds: 0 },
  attemptNumber: 1,
});

describe('english grammar hub', () => {
  it('has 8 topics with unique ids, summaries and real links', () => {
    expect(GRAMMAR_TOPICS).toHaveLength(8);
    expect(new Set(GRAMMAR_TOPICS.map((t) => t.id)).size).toBe(8);
    for (const topic of GRAMMAR_TOPICS) {
      expect(topic.titleBn.trim().length).toBeGreaterThan(0);
      expect(topic.titleEn.trim().length).toBeGreaterThan(0);
      expect(topic.summaryBn.trim().length).toBeGreaterThan(0);
      expect(topic.summaryEn.trim().length).toBeGreaterThan(0);
      expect(topic.links.length).toBeGreaterThanOrEqual(1);
      for (const link of topic.links) {
        expect(
          link.to.startsWith('/english-course/') || link.to.startsWith('/learn/'),
        ).toBe(true);
      }
    }
  });

  it('every topic has 6 practice MCQs with 4 options and explanations', () => {
    for (const topic of GRAMMAR_TOPICS) {
      expect(topic.practice).toHaveLength(6);
      for (const q of topic.practice) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.answerIndex).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex).toBeLessThan(4);
        expect(q.explanationBn.trim().length).toBeGreaterThan(0);
        expect(q.explanationEn.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('english exam derivation', () => {
  it('12/20 is 60% passed, not certificate-eligible', () => {
    expect(englishExamDerived(12, 20)).toEqual({
      percentage: 60,
      passed: true,
      certificateEligible: false,
    });
  });

  it('14/20 is 70% passed and certificate-eligible', () => {
    expect(englishExamDerived(14, 20)).toEqual({
      percentage: 70,
      passed: true,
      certificateEligible: true,
    });
  });

  it('11/20 is 55% not passed', () => {
    const d = englishExamDerived(11, 20);
    expect(d.percentage).toBe(55);
    expect(d.passed).toBe(false);
    expect(d.certificateEligible).toBe(false);
  });

  it('best attempt picks the highest percentage', () => {
    expect(bestEnglishAttempt([attempt(60), attempt(80), attempt(70)])?.percentage).toBe(80);
    expect(bestEnglishAttempt([])).toBeNull();
  });
});

describe('english certificate', () => {
  it('IDs are EV-ENG1/EV-ENG2 + 6 chars, deterministic per learner+level', () => {
    const a = buildEnglishCertificateId('uid-abc', 'level-1');
    const b = buildEnglishCertificateId('uid-abc', 'level-1');
    expect(a).toBe(b);
    expect(a).toMatch(/^EV-ENG1-[A-Z0-9]{6}$/);
    expect(buildEnglishCertificateId('uid-abc', 'level-2')).toMatch(
      /^EV-ENG2-[A-Z0-9]{6}$/,
    );
    expect(buildEnglishCertificateId('uid-other', 'level-1')).not.toBe(a);
  });

  it('needs 12 lessons and a 70% best attempt', () => {
    const allLessons = Array.from({ length: 12 }, (_, i) => `lesson-${i + 1}`);
    expect(
      computeEnglishCertificateEligibility([], []).eligible,
    ).toBe(false);
    expect(
      computeEnglishCertificateEligibility(allLessons, [attempt(60)]).eligible,
    ).toBe(false);
    expect(
      computeEnglishCertificateEligibility(allLessons.slice(0, 11), [attempt(80)])
        .eligible,
    ).toBe(false);
    const ok = computeEnglishCertificateEligibility(allLessons, [
      attempt(60),
      attempt(75),
    ]);
    expect(ok.eligible).toBe(true);
    expect(ok.bestPercentage).toBe(75);
    expect(ok.lessonsDone).toBe(12);
  });
});
