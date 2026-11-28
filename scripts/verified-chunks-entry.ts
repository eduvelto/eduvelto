// Verified-question chunk entry (NOT imported by the app).
// Bundled by scripts/generate-verified-question-chunks.mjs (esbuild)
// and executed once to produce public/verified-questions/*.json.
// The canonical pool stays the TS files; these chunks are the
// lazy-loaded runtime delivery — one file per BCS subject.
import { PUBLIC_BCS_ENGLISH_QUESTIONS } from '../src/lib/publicBcsEnglish';
import {
  PUBLIC_BCS_PYQ_QUESTIONS,
  PUBLIC_BCS_PYQ_SUBJECTS,
  type PublicBcsPyqSubject,
} from '../src/lib/publicBcsPyq';

export interface ChunkQuestionOut {
  id: string;
  questionText: string;
  options: Array<{ letter: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctLetter: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  /** 'batch1' = owner-verified BCS English Batch 1; 'pyq' = verified
   *  46th BCS Preliminary PYQ. */
  kind: 'batch1' | 'pyq';
  /** Batch-1 topic slug, or the PYQ's own free-text topic. */
  topic: string;
  /** Paper question number (PYQs only). */
  paperQno?: number;
}

export interface ChunkOut {
  subject: string;
  subjectBn: string;
  subjectEn: string;
  source: string;
  questions: ChunkQuestionOut[];
}

const BATCH1_SOURCE = 'BCS English Batch 1 — owner-verified (published 22 Nov 2026)';
const PYQ_SOURCE = '46th BCS Preliminary PYQs — verified (exam 26 Apr 2024, Set-02)';

export const CHUNKS: ChunkOut[] = PUBLIC_BCS_PYQ_SUBJECTS.map((s) => {
  const pyqs = PUBLIC_BCS_PYQ_QUESTIONS.filter((q) => q.subject === s.subject).map(
    (q): ChunkQuestionOut => ({
      id: q.id,
      questionText: q.questionText,
      options: q.options,
      correctLetter: q.correctLetter,
      explanation: q.explanation,
      kind: 'pyq',
      topic: q.topic,
      paperQno: q.paperQno,
    }),
  );
  if (s.subject === ('english' as PublicBcsPyqSubject)) {
    const batch1 = PUBLIC_BCS_ENGLISH_QUESTIONS.map(
      (q): ChunkQuestionOut => ({
        id: q.id,
        questionText: q.questionText,
        options: q.options,
        correctLetter: q.correctLetter,
        explanation: q.explanation,
        kind: 'batch1',
        topic: q.topic,
      }),
    );
    return {
      subject: s.subject,
      subjectBn: s.nameBn,
      subjectEn: s.nameEn,
      source: `${BATCH1_SOURCE} + ${PYQ_SOURCE}`,
      questions: [...batch1, ...pyqs],
    };
  }
  return {
    subject: s.subject,
    subjectBn: s.nameBn,
    subjectEn: s.nameEn,
    source: PYQ_SOURCE,
    questions: pyqs,
  };
});
