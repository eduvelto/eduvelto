// Verified Answers slim lookup (6 Dec 2026, performance split).
//
// Guards the generated src/lib/verifiedAnswersSlim.ts against drift
// from the full data in src/lib/verifiedAnswers.ts (+ batch01): seo.ts
// resolves VA slugs from the slim copy on first paint, so a stale
// slim file would serve wrong titles/descriptions for VA pages.
// If this fails after editing an answer, re-run:
//   node scripts/generate-va-slim.mjs
import { describe, expect, it } from 'vitest';
import { VERIFIED_ANSWERS } from '../verifiedAnswers';
import { VERIFIED_ANSWERS_SLIM } from '../verifiedAnswersSlim';

describe('verifiedAnswersSlim', () => {
  it('covers every full answer, in the same order', () => {
    expect(VERIFIED_ANSWERS_SLIM.length).toBe(VERIFIED_ANSWERS.length);
    expect(VERIFIED_ANSWERS_SLIM.length).toBeGreaterThan(0);
    for (let i = 0; i < VERIFIED_ANSWERS.length; i++) {
      expect(VERIFIED_ANSWERS_SLIM[i].slug).toBe(VERIFIED_ANSWERS[i].slug);
    }
  });

  it('matches every slim field and the first answer paragraph', () => {
    for (let i = 0; i < VERIFIED_ANSWERS.length; i++) {
      const full = VERIFIED_ANSWERS[i];
      const slim = VERIFIED_ANSWERS_SLIM[i];
      expect(slim.categoryBn).toBe(full.categoryBn);
      expect(slim.categoryEn).toBe(full.categoryEn);
      expect(slim.questionBn).toBe(full.questionBn);
      expect(slim.questionEn).toBe(full.questionEn);
      expect(slim.sourceNameBn).toBe(full.sourceNameBn);
      expect(slim.sourceNameEn).toBe(full.sourceNameEn);
      expect(slim.sourceUrl).toBe(full.sourceUrl);
      expect(slim.verifiedDate).toBe(full.verifiedDate);
      expect(slim.relatedSlugs).toEqual(full.relatedSlugs);
      // First paragraph only — the direct answer seo.ts uses.
      expect(slim.answerBn).toEqual([full.answerBn[0]]);
      expect(slim.answerEn).toEqual([full.answerEn[0]]);
    }
  });

  it('carries no full-body fields', () => {
    for (const slim of VERIFIED_ANSWERS_SLIM) {
      expect(slim).not.toHaveProperty('details');
      expect(slim).not.toHaveProperty('warningBn');
      expect(slim).not.toHaveProperty('warningEn');
      expect(slim).not.toHaveProperty('uncertaintyBn');
      expect(slim).not.toHaveProperty('uncertaintyEn');
      expect(slim.answerBn.length).toBe(1);
      expect(slim.answerEn.length).toBe(1);
    }
  });
});
