// Question Maker content batch 2 (11 Dec 2026): practice-bank
// wiring — Job/Admission MCQ pools reachable as exam-track pools
// (Job & Admission stream) plus genuine subject placements in the
// general picker (BCS subjects, admission HSC subjects), as lazy
// static chunks. Practice-labelled, deduped, counts hidden in UI.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { QPG_PRACTICE_MANIFEST } from '../qpgPracticeManifest';
import {
  isQpgPracticeChapterId,
  qpgPracticeChaptersFor,
  qpgPracticeTracks,
} from '../qpgPractice';
import { QPG_LIBRARY_MANIFEST } from '../qpgLibraryManifest';
import {
  QPG_SOURCE_OPTIONS,
  QPG_VERIFIED_POOL,
  qpgChaptersFor,
  selectQpgQuestions,
  type QpgQuestion,
} from '../questionPaper';
import { qpgSubjectsFor } from '../qpgTaxonomy';

const PRACTICE_DIR = join(process.cwd(), 'public', 'qpg-practice');
const LIBRARY_DIR = join(process.cwd(), 'public', 'qpg-library');

// Audit 22 Dec 2026: collapse + trim AFTER punctuation removal and
// strip blank underscores/subscripts — the old key let punctuation
// variants of one question survive as duplicates (156 copies, 5 with
// a wrong answer key). Dedupe identity is stem + option set: a
// generic stem ('Choose the correct spelling') with different
// options is a different question, not a duplicate.
const normText = (s: string) =>
  s
    // NFKC (24 Dec 2026): য়/ড়/ঢ় composition variants hid
    // 128 further duplicate copies from this key.
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)])
    .replace(/[।.,;:!?'\"‘’“”()\-–—_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const dedupeKey = (q: QpgQuestion) =>
  normText(q.questionText) +
  '|' +
  (q.options ?? []).map((o) => normText(o.text)).sort().join('|');

function loadPoolQuestions(chunks: string[]): QpgQuestion[] {
  return chunks.flatMap((chunk) => {
    const data = JSON.parse(
      readFileSync(join(PRACTICE_DIR, `${chunk}.json`), 'utf8'),
    ) as { questions: QpgQuestion[] };
    return data.questions;
  });
}

const allPractice = QPG_PRACTICE_MANIFEST.flatMap((pool) =>
  loadPoolQuestions(pool.chunks).map((q) => ({ pool, q })),
);

describe('qpg practice manifest', () => {
  it('covers job + admission tracks with real pools', () => {
    const tracks = qpgPracticeTracks();
    expect(tracks.map((t) => t.id)).toEqual([
      'bcs', 'bank', 'primary-teacher', 'ntrca', 'grade11-20',
      'ministries', 'shared-pool', 'du-admission', 'cu-admission',
      'ju-admission', 'ru-admission', 'gst-admission', 'nu-admission',
      'medical-admission', 'nursing-admission', 'engineering-admission',
    ]);
    const total = QPG_PRACTICE_MANIFEST.reduce((a, p) => a + p.count, 0);
    // 22,903 after the 22 Dec 2026 dedupe audit removed 156 copies;
    // 22,775 after the 24 Dec 2026 NFKC audit removed 128 more.
    expect(total).toBeGreaterThan(22700);
    expect(QPG_PRACTICE_MANIFEST.length).toBeGreaterThan(110);
    const job = QPG_PRACTICE_MANIFEST.filter((p) => p.bank === 'job')
      .reduce((a, p) => a + p.count, 0);
    const admission = QPG_PRACTICE_MANIFEST.filter((p) => p.bank === 'admission')
      .reduce((a, p) => a + p.count, 0);
    expect(job).toBeGreaterThan(11000);
    expect(admission).toBeGreaterThan(10900); // 10,957 after 24 Dec dedupe
  });

  it('every chunk file exists, is reasonably sized, and matches its count', () => {
    for (const pool of QPG_PRACTICE_MANIFEST) {
      let loaded = 0;
      for (const chunk of pool.chunks) {
        const path = join(PRACTICE_DIR, `${chunk}.json`);
        expect(existsSync(path), chunk).toBe(true);
        expect(statSync(path).size, chunk).toBeLessThan(300 * 1024);
        loaded += loadPoolQuestions([chunk]).length;
      }
      expect(loaded, pool.id).toBe(pool.count);
    }
  });

  it('every record is a valid practice-bank MCQ with a difficulty tag', () => {
    const ids = new Set<string>();
    for (const { pool, q } of allPractice) {
      expect(q.source).toBe('practice-bank');
      expect(q.type).toBe('mcq');
      expect(q.chapterId).toBe(pool.chapterId);
      expect(isQpgPracticeChapterId(q.chapterId)).toBe(true);
      expect(q.options).toHaveLength(4);
      expect(q.options?.some((o) => o.letter === q.correctLetter)).toBe(true);
      expect(q.explanation.length).toBeGreaterThan(0);
      expect(['easy', 'medium', 'hard']).toContain(q.difficulty);
      expect(q.sourceNote).toContain('অনুশীলন ব্যাংক');
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
    }
  });

  it('no duplicate texts within the export, vs the picker pool, or vs library chunks', () => {
    const practiceTexts = new Set<string>();
    for (const { q } of allPractice) {
      const key = dedupeKey(q);
      expect(practiceTexts.has(key), q.questionText.slice(0, 60)).toBe(false);
      practiceTexts.add(key);
    }
    for (const q of QPG_VERIFIED_POOL) {
      expect(practiceTexts.has(dedupeKey(q))).toBe(false);
    }
    for (const c of QPG_LIBRARY_MANIFEST) {
      const data = JSON.parse(
        readFileSync(join(LIBRARY_DIR, `${c.chunk}.json`), 'utf8'),
      ) as { questions: QpgQuestion[] };
      for (const q of data.questions) {
        expect(practiceTexts.has(dedupeKey(q))).toBe(false);
      }
    }
  });
});

describe('qpg practice mapping', () => {
  it('subject labels are normalised into one pool per track subject', () => {
    const ids = QPG_PRACTICE_MANIFEST.map((p) => p.id);
    // ict/computer-ict/ICT and Computer merged; math/Mathematics merged.
    expect(ids.filter((id) => id.startsWith('practice-bank-ict'))).toHaveLength(1);
    expect(ids.filter((id) => id.startsWith('practice-bcs-math'))).toHaveLength(1);
    expect(ids.filter((id) => id.startsWith('practice-ntrca-math'))).toHaveLength(1);
    // Primary pattern subject গণিত ও দৈনন্দিন বিজ্ঞান is one pool.
    const primary = QPG_PRACTICE_MANIFEST.find(
      (p) => p.id === 'practice-primary-teacher-math-daily-science',
    );
    expect(primary?.subjectNameBn).toBe('গণিত ও দৈনন্দিন বিজ্ঞান');
    expect(ids).not.toContain('practice-primary-teacher-math');
  });

  it('placements are genuine subject matches only', () => {
    const class11Subjects = new Set(qpgSubjectsFor('general', 'class-11').map((s) => s.id));
    const bcsSubjects = new Set(qpgSubjectsFor('general', 'bcs-english').map((s) => s.id));
    for (const pool of QPG_PRACTICE_MANIFEST) {
      for (const pl of pool.placements) {
        expect(pl.stream).toBe('general');
        if (pl.classId === 'bcs-english') {
          expect(pool.trackId).toBe('bcs');
          expect(bcsSubjects.has(pl.subjectId), pool.id).toBe(true);
        } else {
          // Admission HSC subjects only — never school classes.
          expect(pl.classId).toBe('class-11');
          expect(pool.bank).toBe('admission');
          expect(class11Subjects.has(pl.subjectId), pool.id).toBe(true);
        }
      }
    }
    // Non-pattern / non-HSC pools stay track-only.
    for (const id of [
      'practice-bcs-medical-science',
      'practice-bcs-constitution-administration',
      'practice-bcs-general-knowledge',
      'practice-du-admission-general-knowledge',
      'practice-ju-admission-analytical-ability',
      'practice-bank-bangla',
      'practice-primary-teacher-bangla',
    ]) {
      expect(
        QPG_PRACTICE_MANIFEST.find((p) => p.id === id)?.placements,
        id,
      ).toEqual([]);
    }
  });

  it('picker chapters: BCS + Class 11/12 units, counts hidden, nothing forced into school cells', () => {
    const bcsEnglish = qpgChaptersFor('general', 'bcs-english', 'english');
    const practiceUnit = bcsEnglish.find((c) => c.id === 'practice-bcs-english');
    expect(practiceUnit).toBeDefined();
    expect(practiceUnit?.hideCount).toBe(true);
    expect(practiceUnit?.nameBn).toContain('অনুশীলন');

    const physics11 = qpgPracticeChaptersFor('general', 'class-11', 'physics');
    expect(physics11.length).toBeGreaterThan(5);
    expect(physics11.every((c) => c.hideCount)).toBe(true);
    // Class 12 shares the Class 11 admission pools.
    expect(qpgPracticeChaptersFor('general', 'class-12', 'physics')).toHaveLength(
      physics11.length,
    );
    // No practice units in school classes or other streams.
    expect(qpgPracticeChaptersFor('general', 'class-9', 'physics')).toEqual([]);
    expect(qpgPracticeChaptersFor('general', 'class-6', 'bangla')).toEqual([]);
    expect(qpgPracticeChaptersFor('madrasah', 'dakhil', 'bangla')).toEqual([]);
    expect(qpgPracticeChaptersFor('job_admission', 'bcs', 'bangla')).toEqual([]);
  });

  it('difficulty filter selects real tagged practice questions', () => {
    const pool = QPG_PRACTICE_MANIFEST.find((p) => p.id === 'practice-bcs-bangla');
    expect(pool).toBeDefined();
    const questions = loadPoolQuestions(pool!.chunks);
    const easy = selectQpgQuestions(
      {
        chapterIds: [pool!.chapterId],
        topicIds: [],
        type: 'mcq',
        difficulty: 'easy',
        count: questions.length,
        source: 'practice-bank',
      },
      questions,
    );
    expect(easy.questions.length).toBeGreaterThan(0);
    expect(easy.questions.every((q) => q.difficulty === 'easy')).toBe(true);
    expect(
      QPG_SOURCE_OPTIONS.find((o) => o.id === 'practice-bank')?.disabled,
    ).toBe(false);
  });
});
