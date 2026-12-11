// Question Maker content batch 3 (11 Dec 2026): Class 1–5 +
// Ebtedayi 1–5 original practice pools, authored from NCTB primary
// syllabus themes, reachable from the picker as lazy static chunks.
// Practice only — never board, never verified; counts hidden in UI.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { QPG_PRIMARY_MANIFEST } from '../qpgPrimaryManifest';
import { isQpgPrimaryChapterId, qpgPrimaryChaptersFor } from '../qpgPrimary';
import {
  qpgChaptersFor,
  qpgQuestionMarks,
  selectQpgQuestions,
  type QpgQuestion,
} from '../questionPaper';
import { qpgClassesFor, qpgLevelFor, qpgSubjectsFor } from '../qpgTaxonomy';

const PUBLIC_DIR = join(process.cwd(), 'public', 'qpg-primary');

function loadChunkQuestions(chunk: string): QpgQuestion[] {
  const data = JSON.parse(readFileSync(join(PUBLIC_DIR, `${chunk}.json`), 'utf8')) as {
    questions: QpgQuestion[];
  };
  return data.questions;
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

describe('qpg primary manifest', () => {
  it('covers general Classes 1–5 and Ebtedayi 1–5', () => {
    const general = new Set(
      QPG_PRIMARY_MANIFEST.filter((c) => c.stream === 'general').map((c) => c.classId),
    );
    expect(general).toEqual(new Set(['class-1', 'class-2', 'class-3', 'class-4', 'class-5']));
    const ebtedayi = new Set(
      QPG_PRIMARY_MANIFEST.filter((c) => c.stream === 'madrasah').map((c) => c.classId),
    );
    expect(ebtedayi).toEqual(
      new Set(['ebtedayi-1', 'ebtedayi-2', 'ebtedayi-3', 'ebtedayi-4', 'ebtedayi-5']),
    );
    const total = QPG_PRIMARY_MANIFEST.reduce(
      (s, c) => s + c.chapters.reduce((a, ch) => a + ch.count, 0),
      0,
    );
    expect(total).toBeGreaterThan(1500);
  });

  it('Class 5 core subjects hold a real paper depth of MCQ', () => {
    for (const subjectId of ['bangla', 'english', 'math', 'science']) {
      const chunk = QPG_PRIMARY_MANIFEST.find(
        (c) => c.stream === 'general' && c.classId === 'class-5' && c.subjectId === subjectId,
      );
      expect(chunk, subjectId).toBeDefined();
      const mcq = chunk!.chapters.reduce((a, ch) => a + ch.counts.mcq, 0);
      expect(mcq, subjectId).toBeGreaterThanOrEqual(30);
    }
  });

  it('every chunk exists, counts match, every MCQ key is valid', () => {
    for (const c of QPG_PRIMARY_MANIFEST) {
      const path = join(PUBLIC_DIR, `${c.chunk}.json`);
      expect(existsSync(path), c.chunk).toBe(true);
      const questions = loadChunkQuestions(c.chunk);
      const declared = c.chapters.reduce((a, ch) => a + ch.count, 0);
      expect(questions.length, c.chunk).toBe(declared);
      for (const q of questions) {
        expect(q.source).toBe('primary-practice');
        expect(isQpgPrimaryChapterId(q.chapterId)).toBe(true);
        expect(q.questionText.length).toBeGreaterThan(0);
        expect(q.explanation.length).toBeGreaterThan(0);
        if (q.type === 'mcq') {
          expect(q.options).toHaveLength(4);
          const texts = q.options!.map((o) => norm(o.text));
          expect(new Set(texts).size).toBe(4);
          expect(['A', 'B', 'C', 'D']).toContain(q.correctLetter);
          expect(qpgQuestionMarks(q)).toBe(1);
        }
        if (q.type === 'short') expect(qpgQuestionMarks(q)).toBe(2);
        if (q.type === 'written') expect(qpgQuestionMarks(q)).toBe(5);
      }
    }
  });

  it('no duplicate question texts inside the primary export', () => {
    const seen = new Set<string>();
    for (const c of QPG_PRIMARY_MANIFEST) {
      for (const q of loadChunkQuestions(c.chunk)) {
        const key = norm(q.questionText);
        expect(seen.has(key), q.questionText).toBe(false);
        seen.add(key);
      }
    }
  });

  it('chapter registry: every offered primary subject has chapters', () => {
    for (const classId of ['class-1', 'class-2', 'class-3', 'class-4', 'class-5']) {
      for (const s of qpgSubjectsFor('general', classId)) {
        expect(
          qpgPrimaryChaptersFor('general', classId, s.id).length,
          `${classId}/${s.id}`,
        ).toBeGreaterThan(0);
      }
    }
    for (const classId of ['ebtedayi-1', 'ebtedayi-2', 'ebtedayi-3', 'ebtedayi-4', 'ebtedayi-5']) {
      for (const s of qpgSubjectsFor('madrasah', classId)) {
        expect(
          qpgPrimaryChaptersFor('madrasah', classId, s.id).length,
          `${classId}/${s.id}`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('taxonomy + picker wiring: classes, levels, hidden counts', () => {
    expect(qpgClassesFor('general').map((c) => c.id)).toContain('class-1');
    expect(qpgClassesFor('madrasah').map((c) => c.id)).toContain('ebtedayi-5');
    expect(qpgLevelFor('general', 'class-5')).toBe('primary');
    expect(qpgLevelFor('madrasah', 'ebtedayi-2')).toBe('primary');
    const chapters = qpgChaptersFor('general', 'class-5', 'bangla');
    expect(chapters.length).toBeGreaterThan(0);
    expect(chapters.every((ch) => ch.hideCount)).toBe(true);
    const ebt = qpgChaptersFor('madrasah', 'ebtedayi-5', 'quran');
    expect(ebt.length).toBeGreaterThan(0);
  });

  it('selection: primary MCQ and short pools select by type', () => {
    const chunk = QPG_PRIMARY_MANIFEST.find(
      (c) => c.stream === 'general' && c.classId === 'class-5' && c.subjectId === 'math',
    )!;
    const pool = loadChunkQuestions(chunk.chunk);
    const chapterIds = chunk.chapters.map((ch) => ch.id);
    const mcq = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'mcq', difficulty: 'all', count: 30, source: 'primary-practice' },
      pool,
    );
    expect(mcq.questions.length).toBe(30);
    expect(mcq.questions.every((q) => q.type === 'mcq')).toBe(true);
    const short = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'short', difficulty: 'all', count: 5, source: 'primary-practice' },
      pool,
    );
    expect(short.questions.length).toBe(5);
    expect(short.questions.every((q) => q.type === 'short')).toBe(true);
  });
});
