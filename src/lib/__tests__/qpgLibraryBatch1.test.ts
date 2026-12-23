// Question Maker content batch 1 (11 Dec 2026): library export +
// wiring — Madrasah / Technical / SSC-HSC short+broad / Class 8
// chapters reachable from the picker as lazy static chunks.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { QPG_LIBRARY_MANIFEST } from '../qpgLibraryManifest';
import { isQpgLibraryChapterId, qpgLibraryChaptersFor } from '../qpgLibrary';
import {
  qpgChaptersFor,
  qpgQuestionMarks,
  qpgSectionsForQuestions,
  qpgTypeForQKind,
  selectQpgQuestions,
  type QpgQuestion,
} from '../questionPaper';
import { qpgClassesFor, qpgSubjectsFor } from '../qpgTaxonomy';

const PUBLIC_DIR = join(process.cwd(), 'public', 'qpg-library');

function loadChunkQuestions(chunk: string): QpgQuestion[] {
  const data = JSON.parse(readFileSync(join(PUBLIC_DIR, `${chunk}.json`), 'utf8')) as {
    questions: QpgQuestion[];
  };
  return data.questions;
}

describe('qpg library manifest', () => {
  it('covers madrasah, technical, SSC/HSC and Class 8 with real counts', () => {
    const streams = new Set(QPG_LIBRARY_MANIFEST.map((c) => c.stream));
    expect(streams).toEqual(new Set(['general', 'madrasah', 'technical']));
    const total = QPG_LIBRARY_MANIFEST.reduce(
      (s, c) => s + c.chapters.reduce((a, ch) => a + ch.count, 0),
      0,
    );
    expect(total).toBeGreaterThan(8000);
    const byType = { mcq: 0, cq: 0, short: 0, written: 0 };
    for (const c of QPG_LIBRARY_MANIFEST) {
      for (const ch of c.chapters) {
        byType.mcq += ch.counts.mcq;
        byType.cq += ch.counts.cq;
        byType.short += ch.counts.short;
        byType.written += ch.counts.written;
      }
    }
    expect(byType.short).toBeGreaterThan(2000);
    expect(byType.written).toBeGreaterThan(1000);
    expect(byType.cq).toBeGreaterThan(100); // Class 8 CQ
  });

  it('every manifest chunk file exists and matches its counts', () => {
    for (const c of QPG_LIBRARY_MANIFEST) {
      const path = join(PUBLIC_DIR, `${c.chunk}.json`);
      expect(existsSync(path), c.chunk).toBe(true);
      const questions = loadChunkQuestions(c.chunk);
      const declared = c.chapters.reduce((a, ch) => a + ch.count, 0);
      expect(questions.length, c.chunk).toBe(declared);
      for (const q of questions) {
        expect(q.source).toBe('library-practice');
        expect(isQpgLibraryChapterId(q.chapterId)).toBe(true);
        if (q.type === 'mcq') {
          expect(q.options).toHaveLength(4);
          expect(q.correctLetter).toBeDefined();
        }
        if (q.type === 'cq') {
          expect(q.parts).toHaveLength(4);
          expect(q.stimulus).toBeTruthy();
        }
        if (q.type === 'short' || q.type === 'written') {
          expect(q.explanation.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('no duplicate question texts of the same type inside the library export', () => {
    const seen = new Set<string>();
    for (const c of QPG_LIBRARY_MANIFEST) {
      for (const q of loadChunkQuestions(c.chunk)) {
        const key = `${q.type}:${q.questionText}`;
        expect(seen.has(key), key.slice(0, 80)).toBe(false);
        seen.add(key);
      }
    }
  });
});

describe('qpg library picker wiring', () => {
  it('madrasah Dakhil/Alim/Fazil/Kamil subjects have chapters', () => {
    for (const level of ['dakhil', 'alim', 'fazil', 'kamil']) {
      const subjects = qpgSubjectsFor('madrasah', level);
      expect(subjects.length, level).toBeGreaterThan(0);
      for (const s of subjects) {
        expect(qpgChaptersFor('madrasah', level, s.id).length, `${level}/${s.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('technical stream levels and trade subjects have chapters', () => {
    expect(qpgClassesFor('technical').map((c) => c.id)).toEqual([
      'ssc-vocational',
      'hsc-vocational',
      'bmt',
    ]);
    const trades = qpgSubjectsFor('technical', 'ssc-vocational');
    expect(trades.length).toBeGreaterThan(40);
    expect(qpgChaptersFor('technical', 'ssc-vocational', trades[0].id).length).toBeGreaterThan(0);
  });

  it('SSC/HSC subjects gain short + written library units; Class 10/12 share', () => {
    const ssc = qpgLibraryChaptersFor('general', 'class-9', 'physics');
    expect(ssc.some((c) => c.libraryType === 'short')).toBe(true);
    expect(ssc.some((c) => c.libraryType === 'written')).toBe(true);
    expect(qpgLibraryChaptersFor('general', 'class-10', 'physics').length).toBe(ssc.length);
    const hsc = qpgLibraryChaptersFor('general', 'class-11', 'physics');
    expect(hsc.some((c) => c.libraryType === 'short')).toBe(true);
    expect(qpgLibraryChaptersFor('general', 'class-12', 'physics').length).toBe(hsc.length);
  });

  it('Class 8 real chapters carry MCQ + short + CQ topics', () => {
    const chapters = qpgLibraryChaptersFor('general', 'class-8', 'bangla');
    expect(chapters.length).toBeGreaterThan(20);
    const withCq = chapters.filter((c) => (c.cqPracticeCount ?? 0) > 0);
    expect(withCq.length).toBeGreaterThan(20);
    expect(chapters[0].topics.map((t) => t.id)).toContain('mcq');
    // Religion books fill the previously empty religion subjects.
    expect(qpgLibraryChaptersFor('general', 'class-8', 'religion-hindu').length).toBeGreaterThan(0);
  });

  it('selection draws short/written from a library pool; sections + marks follow', () => {
    const chunk = QPG_LIBRARY_MANIFEST.find(
      (c) => c.stream === 'madrasah' && c.classId === 'dakhil' && c.subjectId === 'bangla',
    )!;
    const pool = loadChunkQuestions(chunk.chunk);
    const shortChapter = chunk.chapters.find((ch) => ch.type === 'short')!;
    const result = selectQpgQuestions(
      {
        chapterIds: [shortChapter.id],
        topicIds: [],
        type: qpgTypeForQKind('short'),
        difficulty: 'all',
        count: 5,
        source: 'library-practice',
      },
      pool,
    );
    expect(result.questions).toHaveLength(5);
    expect(result.questions.every((q) => q.type === 'short')).toBe(true);
    expect(qpgQuestionMarks(result.questions[0])).toBe(2);
    const sections = qpgSectionsForQuestions(result.questions);
    expect(sections).toHaveLength(1);
    expect(sections[0].type).toBe('short');
    expect(sections[0].marksPerQuestion).toBe(2);
  });

  it('selection never offers one stem under two types (302-pair audit)', () => {
    // Class 9 physics chunk: 38 MCQ + 10 short + 8 written, and all
    // 10 short stems duplicate an MCQ stem in the same file.
    const chunk = QPG_LIBRARY_MANIFEST.find(
      (c) => c.stream === 'general' && c.classId === 'class-9' && c.subjectId === 'physics',
    )!;
    const pool = loadChunkQuestions(chunk.chunk);
    expect(pool).toHaveLength(56);
    const chapterIds = chunk.chapters.map((ch) => ch.id);
    const all = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'all', difficulty: 'all', count: 1000 },
      pool,
    );
    expect(all.available).toBe(46);
    const stems = all.questions.map((q) => q.questionText);
    expect(new Set(stems).size).toBe(stems.length);
    // Type-only selections still see their own variant: nothing is
    // deleted from the pool, only deduped within one selection.
    const shortOnly = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'short', difficulty: 'all', count: 1000 },
      pool,
    );
    expect(shortOnly.available).toBe(10);
    const mcqOnly = selectQpgQuestions(
      { chapterIds, topicIds: [], type: 'mcq', difficulty: 'all', count: 1000 },
      pool,
    );
    expect(mcqOnly.available).toBe(38);
  });

  it('selection offers an exact stem+options duplicate once (Day-2 audit)', () => {
    // Real qpg-practice shape: same stem + same options twice in one
    // chunk (47 groups, 22 Dec 2026), plus a generic stem whose
    // different options make it a distinct question that must stay.
    const base = loadChunkQuestions(
      QPG_LIBRARY_MANIFEST.find(
        (c) => c.stream === 'general' && c.classId === 'class-9' && c.subjectId === 'physics',
      )!.chunk,
    ).find((q) => q.type === 'mcq')!;
    const mk = (id: string, stem: string, opts: string[]): QpgQuestion => ({
      ...base,
      id,
      questionText: stem,
      options: opts.map((text, i) => ({
        letter: (['A', 'B', 'C', 'D'] as const)[i],
        text,
      })),
      correctLetter: 'A',
    });
    const pool = [
      mk('dup-1', 'বিশ্বের বৃহত্তম বইমেলা কোথায়?', ['ঢাকা', 'ফ্রাঙ্কফুর্ট', 'লন্ডন', 'দিল্লি']),
      // exact copy, options reordered — still one question
      mk('dup-2', 'বিশ্বের বৃহত্তম বইমেলা কোথায়?', ['ফ্রাঙ্কফুর্ট', 'ঢাকা', 'দিল্লি', 'লন্ডন']),
      // generic stem, different options — distinct, must be kept
      mk('gen-1', 'নিচের কোনটি সঠিক?', ['ক', 'খ', 'গ', 'ঘ']),
      mk('gen-2', 'নিচের কোনটি সঠিক?', ['ঙ', 'চ', 'ছ', 'জ']),
    ];
    const result = selectQpgQuestions(
      {
        chapterIds: [base.chapterId],
        topicIds: [],
        type: 'mcq',
        difficulty: 'all',
        count: 1000,
      },
      pool,
    );
    expect(result.available).toBe(3);
    expect(result.questions.map((q) => q.id)).toEqual(['dup-1', 'gen-1', 'gen-2']);
  });
});
