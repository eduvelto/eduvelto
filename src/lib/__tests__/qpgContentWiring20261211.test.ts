// Content wiring slice (owner 11 Dec 2026): difficulty tags pass
// through + 173 verified 46th BCS PYQs reachable from Question Maker.
import { describe, expect, it } from 'vitest';
import {
  QPG_VERIFIED_POOL,
  qpgChaptersFor,
  qpgModelSectionQuestions,
  qpgModelTests,
  qpgSubjectsFor,
  selectQpgQuestions,
} from '../questionPaper';

describe('difficulty tags wired', () => {
  it('academic questions carry real tags; BCS batch/PYQ unspecified', () => {
    const tagged = QPG_VERIFIED_POOL.filter((q) => q.difficulty !== 'unspecified');
    expect(tagged.length).toBeGreaterThan(2000);
    expect(tagged.every((q) => q.source === 'practice-batch')).toBe(true);
    for (const d of ['easy', 'medium', 'hard'] as const) {
      expect(QPG_VERIFIED_POOL.some((q) => q.difficulty === d)).toBe(true);
    }
  });
  it('difficulty filter returns only matching tagged questions', () => {
    const chapter = qpgChaptersFor('general', 'class-9', 'bangla-1st')[0];
    const res = selectQpgQuestions({
      chapterIds: [chapter.id], topicIds: [], type: 'all',
      difficulty: 'easy', count: 999,
    });
    expect(res.questions.every((q) => q.difficulty === 'easy')).toBe(true);
  });
});

describe('46th BCS PYQ wired', () => {
  it('pool holds 173 PYQs across 10 subjects', () => {
    const pyq = QPG_VERIFIED_POOL.filter((q) => q.source === 'pyq');
    expect(pyq.length).toBe(173);
    expect(new Set(pyq.map((q) => q.chapterId)).size).toBe(10);
  });
  it('BCS track offers 10 subjects, each with a PYQ chapter', () => {
    const subjects = qpgSubjectsFor('general', 'bcs-english');
    expect(subjects.length).toBe(10);
    for (const s of subjects) {
      const chapters = qpgChaptersFor('general', 'bcs-english', s.id);
      expect(chapters.length).toBeGreaterThan(0);
      expect(chapters.some((c) => c.id.startsWith('bcs46-'))).toBe(true);
      // Verified chapters carry verifiedCount; the practice-bank
      // chapter carries practiceCount only (never verified).
      expect(chapters.filter((c) => c.countKind !== 'practice').every((c) => c.verifiedCount > 0)).toBe(true);
      expect(chapters.filter((c) => c.countKind === 'practice').every((c) => c.verifiedCount === 0 && (c.practiceCount ?? 0) > 0)).toBe(true);
    }
    // English keeps Batch-1 chapter too
    expect(qpgChaptersFor('general', 'bcs-english', 'english').length).toBe(3); // Batch-1 + PYQ + practice-bank (batch 2)
  });
  it('BCS model test sections draw PYQ + batch questions', () => {
    const bcs = qpgModelTests().find((t) => t.examSlug === 'bcs')!;
    expect(bcs.totalVerifiedAvailable).toBe(35 + 173);
    expect(qpgModelSectionQuestions('bcs', 'Bangla Language & Literature').length).toBe(31);
    expect(qpgModelSectionQuestions('bcs', 'English Language & Literature').length).toBe(35 + 31);
    expect(qpgModelSectionQuestions('bank', 'English Language & Literature').length).toBe(0);
  });
});
