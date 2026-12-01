// Verified Answers Hub data invariants (Day 4, 1 Dec 2026).
//
// Every answer must carry a real official source link + verification
// date, resolve through the Pages Function matcher, and link only to
// answers that exist. The matcher slug set in functions/[[path]].js
// must stay in parity with this data file — asserted here through
// isKnownRoute behaviour, not by importing the (unexported) set.
import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import {
  VERIFIED_ANSWERS,
  VERIFIED_ANSWERS_ROUTES,
  verifiedAnswerBySlug,
  verifiedAnswerPath,
} from '../verifiedAnswers';

describe('Verified Answers Hub data', () => {
  it('has unique slugs and resolves every route', () => {
    const slugs = VERIFIED_ANSWERS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(VERIFIED_ANSWERS_ROUTES).toContain('/verified-answers');
    for (const a of VERIFIED_ANSWERS) {
      expect(VERIFIED_ANSWERS_ROUTES).toContain(verifiedAnswerPath(a.slug));
      expect(verifiedAnswerBySlug(a.slug)).toBe(a);
    }
    expect(verifiedAnswerBySlug('no-such-answer')).toBeUndefined();
  });

  it('every answer has a direct answer, source link and verification date', () => {
    for (const a of VERIFIED_ANSWERS) {
      expect(a.questionBn.trim().length).toBeGreaterThan(0);
      expect(a.questionEn.trim().length).toBeGreaterThan(0);
      expect(a.answerBn.length).toBeGreaterThanOrEqual(1);
      expect(a.answerEn.length).toBeGreaterThanOrEqual(1);
      expect(a.answerBn[0].trim().length).toBeGreaterThan(0);
      expect(a.answerEn[0].trim().length).toBeGreaterThan(0);
      expect(a.sourceNameBn.trim().length).toBeGreaterThan(0);
      expect(a.sourceNameEn.trim().length).toBeGreaterThan(0);
      expect(a.sourceUrl).toMatch(/^https:\/\//);
      expect(a.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(a.verifiedDate))).toBe(false);
    }
  });

  it('every related slug resolves to a real answer', () => {
    for (const a of VERIFIED_ANSWERS) {
      for (const rel of a.relatedSlugs) {
        expect(verifiedAnswerBySlug(rel)).toBeDefined();
        expect(rel).not.toBe(a.slug);
      }
    }
  });

  it('every answer route is known to the Pages Function matcher (parity)', () => {
    expect(isKnownRoute('/bn/verified-answers')).toBe(true);
    for (const a of VERIFIED_ANSWERS) {
      expect(isKnownRoute(`/bn${verifiedAnswerPath(a.slug)}`)).toBe(true);
      expect(isKnownRoute(`/en${verifiedAnswerPath(a.slug)}`)).toBe(true);
    }
    expect(isKnownRoute('/bn/verified-answers/no-such-answer')).toBe(false);
  });

  it('details labels and values are present in both languages', () => {
    for (const a of VERIFIED_ANSWERS) {
      for (const d of a.details ?? []) {
        expect(d.labelBn.trim().length).toBeGreaterThan(0);
        expect(d.valueBn.trim().length).toBeGreaterThan(0);
        expect(d.labelEn.trim().length).toBeGreaterThan(0);
        expect(d.valueEn.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
