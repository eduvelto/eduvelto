// Question Maker content batch 4 (11 Dec 2026): secondary CQ depth —
// Classes 6–7 CQ, SSC/HSC CQ depth + per-chapter MCQ top-up, plus the
// 45 reviewed written-type/Arabic draft MCQ. Original practice from
// NCTB syllabus themes, lazy static chunks. Practice only — never
// board, never verified; counts hidden in UI.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { QPG_SECONDARY_MANIFEST } from '../qpgSecondaryManifest';
import { isQpgSecondaryChapterId, qpgSecondaryChaptersFor } from '../qpgSecondary';
import {
  qpgChaptersFor,
  qpgQuestionMarks,
  selectQpgQuestions,
  type QpgQuestion,
} from '../questionPaper';

const PUBLIC_DIR = join(process.cwd(), 'public', 'qpg-secondary');

function loadChunkQuestions(chunk: string): QpgQuestion[] {
  const data = JSON.parse(readFileSync(join(PUBLIC_DIR, `${chunk}.json`), 'utf8')) as {
    questions: QpgQuestion[];
  };
  return data.questions;
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

function cqCount(stream: string, classId: string, subjectId?: string): number {
  return QPG_SECONDARY_MANIFEST
    .filter((c) => c.stream === stream && c.classId === classId
      && (subjectId === undefined || c.subjectId === subjectId))
    .reduce((s, c) => s + c.chapters.reduce((a, ch) => a + ch.counts.cq, 0), 0);
}

describe('qpg secondary manifest (batch 4)', () => {
  it('Classes 6–7 core subjects each hold CQ; SSC/HSC depth present', () => {
    for (const classId of ['class-6', 'class-7']) {
      for (const subjectId of ['bangla', 'english', 'math', 'science', 'bgs', 'ict', 'islam']) {
        expect(cqCount('general', classId, subjectId), `${classId}/${subjectId}`)
          .toBeGreaterThanOrEqual(5);
      }
    }
    for (const subjectId of ['bangla-1st', 'english-1st', 'math', 'physics', 'chemistry',
      'biology', 'bgs', 'ict', 'accounting', 'finance']) {
      expect(cqCount('general', 'class-9', subjectId), `ssc/${subjectId}`)
        .toBeGreaterThanOrEqual(5);
    }
    for (const subjectId of ['bangla', 'english', 'ict', 'higher-math', 'physics',
      'chemistry', 'biology', 'accounting', 'finance']) {
      expect(cqCount('general', 'class-11', subjectId), `hsc/${subjectId}`)
        .toBeGreaterThanOrEqual(5);
    }
    expect(cqCount('general', 'class-6') + cqCount('general', 'class-7')).toBeGreaterThanOrEqual(80);
  });

  it('reviewed drafts wired: Class 9 written types + Dakhil Arabic MCQ', () => {
    const mcq = (stream: string, classId: string, subjectId: string) =>
      QPG_SECONDARY_MANIFEST
        .filter((c) => c.stream === stream && c.classId === classId && c.subjectId === subjectId)
        .reduce((s, c) => s + c.chapters.reduce((a, ch) => a + ch.counts.mcq, 0), 0);
    expect(mcq('general', 'class-9', 'bangla-2nd')).toBe(16);
    expect(mcq('general', 'class-9', 'english-2nd')).toBe(17);
    // 6 reviewed, 1 dropped as duplicate of an existing pool text.
    expect(mcq('madrasah', 'dakhil', 'arabic-1st-paper')).toBe(5);
    expect(mcq('madrasah', 'dakhil', 'arabic-2nd-paper')).toBe(6);
  });

  it('every chunk exists, counts match, CQ structure + MCQ keys valid', () => {
    for (const c of QPG_SECONDARY_MANIFEST) {
      const path = join(PUBLIC_DIR, `${c.chunk}.json`);
      expect(existsSync(path), c.chunk).toBe(true);
      const questions = loadChunkQuestions(c.chunk);
      const declared = c.chapters.reduce((a, ch) => a + ch.count, 0);
      expect(questions.length, c.chunk).toBe(declared);
      for (const q of questions) {
        expect(q.source).toBe('secondary-practice');
        expect(isQpgSecondaryChapterId(q.chapterId)).toBe(true);
        expect(q.questionText.length).toBeGreaterThan(0);
        if (q.type === 'cq') {
          expect(q.stimulus).toBe(q.questionText);
          expect(q.parts).toHaveLength(4);
          expect(q.parts!.map((p) => p.label)).toEqual(['ক', 'খ', 'গ', 'ঘ']);
          expect(q.parts!.map((p) => p.marks)).toEqual([1, 2, 3, 4]);
          for (const p of q.parts!) {
            expect(p.question.length).toBeGreaterThan(0);
            expect(p.answerOutline.length).toBeGreaterThan(0);
          }
          expect(q.options).toBeUndefined();
          expect(qpgQuestionMarks(q)).toBe(10);
        } else {
          expect(q.type).toBe('mcq');
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options!.map((o) => norm(o.text))).size).toBe(4);
          expect(['A', 'B', 'C', 'D']).toContain(q.correctLetter);
          expect(q.explanation.length).toBeGreaterThan(0);
          expect(qpgQuestionMarks(q)).toBe(1);
        }
      }
    }
  });

  it('no duplicate question texts inside the secondary export', () => {
    const seen = new Set<string>();
    for (const c of QPG_SECONDARY_MANIFEST) {
      for (const q of loadChunkQuestions(c.chunk)) {
        const key = norm(q.questionText);
        expect(seen.has(key), q.questionText.slice(0, 60)).toBe(false);
        seen.add(key);
      }
    }
  });

  it('picker wiring: Class 7 / SSC / HSC / Dakhil chapters, hidden counts', () => {
    const c7 = qpgChaptersFor('general', 'class-7', 'science')
      .filter((ch) => isQpgSecondaryChapterId(ch.id));
    expect(c7.length).toBeGreaterThanOrEqual(5);
    expect(c7.every((ch) => ch.hideCount)).toBe(true);
    expect(c7.reduce((s, ch) => s + (ch.cqVerifiedCount ?? 0), 0)).toBeGreaterThanOrEqual(5);
    // Class 10 shares SSC pool, Class 12 shares HSC pool.
    expect(qpgSecondaryChaptersFor('general', 'class-10', 'physics').length)
      .toBe(qpgSecondaryChaptersFor('general', 'class-9', 'physics').length);
    expect(qpgSecondaryChaptersFor('general', 'class-12', 'physics').length)
      .toBe(qpgSecondaryChaptersFor('general', 'class-11', 'physics').length);
    const dakhil = qpgChaptersFor('madrasah', 'dakhil', 'arabic-1st-paper')
      .filter((ch) => isQpgSecondaryChapterId(ch.id));
    expect(dakhil.length).toBeGreaterThan(0);
  });

  it('selection: CQ selects by type and source', () => {
    const chunk = QPG_SECONDARY_MANIFEST.find(
      (c) => c.stream === 'general' && c.classId === 'class-7' && c.subjectId === 'math',
    )!;
    const pool = loadChunkQuestions(chunk.chunk);
    const chapterIds = chunk.chapters.map((ch) => ch.id);
    const cq = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'cq', difficulty: 'all', count: 6, source: 'secondary-practice' },
      pool,
    );
    expect(cq.questions.length).toBe(6);
    expect(cq.questions.every((q) => q.type === 'cq')).toBe(true);
  });
});
