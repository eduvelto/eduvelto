// Phase 3.6 batch 4 (education): matching (মিলকরণ) teacher-custom
// questions, printed-paper language (bn/en labels), and the final
// teacher review of a generated paper.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { unzipSync } from 'fflate';
import {
  QPG_VERIFIED_POOL,
  buildQpgPaper,
  defaultPaperSetup,
  qpgAnswerCountNote,
  qpgPaperLabels,
  qpgPaperLanguageOf,
  qpgSectionTypeById,
  qpgSectionsForQuestions,
  reviewQpgPaper,
  type QpgPaper,
  type QpgQuestion,
} from '../questionPaper';
import {
  buildTeacherCustomQuestion,
  parseQpgMatchingPairs,
  qpgPaperExportText,
} from '../qpgWorkspace';
import { buildPaperDocxDocument } from '../questionPaperDocx';

const GEN = readFileSync(
  resolve(__dirname, '../../pages/QuestionPaperGeneratorPage.tsx'),
  'utf8',
);

function paperWith(
  questions: QpgQuestion[],
  patch: Partial<ReturnType<typeof defaultPaperSetup>> = {},
  sections = qpgSectionsForQuestions(questions),
): QpgPaper {
  const setup = {
    ...defaultPaperSetup({
      title: 'ক্লাস টেস্ট',
      subject: 'বাংলা',
      classLabel: 'ষষ্ঠ',
      questionCount: Math.max(1, questions.length),
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: 'ক-বিভাগ',
    }),
    ...patch,
  };
  return buildQpgPaper({
    setup,
    questions,
    sections,
    isCustomVariant: false,
    kind: 'chapter-paper',
    patternLabelBn: 'অধ্যায়ভিত্তিক',
    patternLabelEn: 'Chapter-based',
  });
}

describe('matching (মিলকরণ) teacher-custom question', () => {
  it('parses pairs, skipping blank/incomplete lines', () => {
    expect(
      parseQpgMatchingPairs('ঢাকা | রাজধানী\n\nভাঙা লাইন\nপদ্মা\tনদী\n | খালি বাম'),
    ).toEqual([
      { left: 'ঢাকা', right: 'রাজধানী' },
      { left: 'পদ্মা', right: 'নদী' },
    ]);
  });

  it('builds a short-type question: right column rotated, answers only in explanation', () => {
    const q = buildTeacherCustomQuestion({
      kind: 'matching',
      text: '',
      matchingPairs: 'ঢাকা | রাজধানী\nপদ্মা | নদী\nসুন্দরবন | বন',
      id: 'teacher-custom-matching-1',
    });
    expect(q).not.toBeNull();
    expect(q!.type).toBe('short');
    expect(q!.marks).toBe(3);
    expect(q!.questionText).toContain('বাম পাশের সঙ্গে ডান পাশ মেলাও।');
    // No row starts already matched (rotation by one).
    expect(q!.questionText).toContain('1. ঢাকা — ক. নদী');
    expect(q!.questionText).toContain('2. পদ্মা — খ. বন');
    expect(q!.questionText).toContain('3. সুন্দরবন — গ. রাজধানী');
    expect(q!.questionText).not.toContain('ঢাকা = রাজধানী');
    expect(q!.explanation).toBe('ঢাকা = রাজধানী\nপদ্মা = নদী\nসুন্দরবন = বন');
  });

  it('keeps the teacher instruction + note, refuses fewer than 2 pairs', () => {
    const q = buildTeacherCustomQuestion({
      kind: 'matching',
      text: 'Match the following.',
      explanation: 'Class test.',
      matchingPairs: 'A | 1\nB | 2',
      id: 'm2',
    });
    expect(q!.questionText.startsWith('Match the following.')).toBe(true);
    expect(q!.explanation).toBe('A = 1\nB = 2\nClass test.');
    expect(
      buildTeacherCustomQuestion({ kind: 'matching', text: '', matchingPairs: 'A | 1', id: 'm3' }),
    ).toBeNull();
    expect(
      buildTeacherCustomQuestion({ kind: 'matching', text: 'x', matchingPairs: '', id: 'm4' }),
    ).toBeNull();
  });

  it('matching is a section type drawing the short type', () => {
    expect(qpgSectionTypeById('matching')?.nameBn).toBe('মিলকরণ');
    expect(qpgSectionTypeById('matching')?.questionType).toBe('short');
    // Fill/matching extras are teacher-custom only (no bank short
    // questions under a শূন্যস্থান/মিলকরণ heading).
    expect(GEN).toContain("type === 'fill-in-blanks' || type === 'matching'");
  });

  it('page offers the matching kind with a pairs input', () => {
    expect(GEN).toContain("setCustomKind('matching')");
    expect(GEN).toContain('customMatchingPairs');
    expect(GEN).toContain('মিলকরণ');
  });
});

describe('printed-paper language (bn/en labels)', () => {
  it('defaults to Bangla for existing papers', () => {
    const paper = paperWith(QPG_VERIFIED_POOL.slice(0, 2));
    expect(qpgPaperLanguageOf(paper.setup)).toBe('bn');
    expect(qpgPaperLabels(paper.setup).subject).toBe('বিষয়');
    expect(qpgPaperExportText(paper)).toContain('বিষয়: বাংলা');
  });

  it('English paper prints English fixed labels, teacher text untouched', () => {
    const paper = paperWith(QPG_VERIFIED_POOL.slice(0, 2), {
      paperLanguage: 'en',
      subject: 'English',
      classLabel: 'Class 6',
      totalMarks: 2,
      timeMinutes: 20,
    });
    const labels = qpgPaperLabels(paper.setup);
    expect(labels.subject).toBe('Subject');
    expect(labels.fullMarks).toBe('Full Marks');
    expect(labels.omrTitle).toContain('OMR Answer Sheet');
    const text = qpgPaperExportText(paper);
    expect(text).toContain('Subject: English • Class: Class 6 • Full Marks: 2 • Time: 20 minutes');
    expect(text).not.toContain('বিষয়:');
    expect(qpgAnswerCountNote('en', 5, 7)).toBe('Answer 5 of the 7 questions in this section.');
    expect(qpgAnswerCountNote('bn', 5, 7)).toContain('5টি প্রশ্নের উত্তর');
  });

  it('DOCX header + answer key follow the paper language; matching lines break', async () => {
    const matching = buildTeacherCustomQuestion({
      kind: 'matching',
      text: 'Match the following.',
      matchingPairs: 'Dhaka | Capital\nPadma | River',
      id: 'teacher-custom-matching-docx',
    })!;
    const paper = paperWith([matching], {
      paperLanguage: 'en',
      subject: 'English',
      classLabel: 'Class 6',
      totalMarks: 2,
    });
    const doc = await buildPaperDocxDocument(paper, { proUnlocked: true, includeAnswerKey: true });
    const { Packer } = await import('docx');
    const buf = await Packer.toBuffer(doc);
    const xml = new TextDecoder().decode(unzipSync(new Uint8Array(buf))['word/document.xml']);
    expect(xml).toContain('Subject: English');
    expect(xml).toContain('Full Marks: 2');
    expect(xml).not.toContain('বিষয়:');
    expect(xml).toContain('Dhaka = Capital');
    // Multi-line question/answer text becomes real Word breaks.
    expect(xml).toContain('<w:br');
  });

  it('page exposes the paper-language choice before and after generation', () => {
    expect(GEN).toContain("setOverride('paperLanguage'");
    expect(GEN).toContain('editPaperLanguage');
  });
});

describe('teacher review of a generated paper', () => {
  it('clean paper has no warnings', () => {
    const qs = QPG_VERIFIED_POOL.slice(0, 10);
    const paper = paperWith(qs, { totalMarks: 10, timeMinutes: 15 });
    const review = reviewQpgPaper(paper);
    expect(review.marksMatch).toBe(true);
    expect(review.warningsBn).toEqual([]);
  });

  it('flags marks mismatch, empty section and duplicate text', () => {
    const [a, b] = QPG_VERIFIED_POOL.slice(0, 2);
    const dup: QpgQuestion = { ...b, id: 'dup-1', questionText: a.questionText };
    const paper = paperWith([a, dup], { totalMarks: 99, timeMinutes: 15 }, [
      {
        id: 's1',
        headingBn: 'ক-বিভাগ',
        type: 'mcq',
        questionIds: [a.id, dup.id],
        marksPerQuestion: 1,
      },
      { id: 's2', headingBn: 'খ-বিভাগ', type: 'short', questionIds: [], marksPerQuestion: 2 },
    ]);
    const review = reviewQpgPaper(paper);
    expect(review.computedMarks).toBe(2);
    expect(review.marksMatch).toBe(false);
    expect(review.warningsBn.join(' ')).toContain('পূর্ণমান মিলছে না');
    expect(review.warningsBn.join(' ')).toContain('খালি বিভাগ');
    expect(review.warningsBn.join(' ')).toContain('একই');
  });

  it('flags MCQ without a correct answer and implausible duration', () => {
    const noKey: QpgQuestion = {
      ...QPG_VERIFIED_POOL[0],
      id: 'no-key',
      correctLetter: undefined,
    };
    const paper = paperWith([noKey], { totalMarks: 1, timeMinutes: 300 });
    const review = reviewQpgPaper(paper);
    expect(review.warningsBn.join(' ')).toContain('সঠিক উত্তর দেওয়া নেই');
    expect(review.warningsBn.join(' ')).toContain('সময় 300 মিনিট');
  });

  it('legacy single-section paper: marks computed from questions, X-of-Y not flagged', () => {
    const qs = QPG_VERIFIED_POOL.slice(0, 5);
    const paper = paperWith(qs, { totalMarks: 5, timeMinutes: 10, answerCount: 3 }, undefined);
    // paperWith always passes sections; rebuild without them.
    const legacy: QpgPaper = { ...paper, sections: undefined };
    const review = reviewQpgPaper(legacy);
    expect(review.marksMatch).toBe(true);
    expect(review.warningsBn.join(' ')).not.toContain('পূর্ণমান মিলছে না');
  });

  it('page shows the review warnings in the preview', () => {
    expect(GEN).toContain('reviewQpgPaper(paper)');
    expect(GEN).toContain('শিক্ষকের যাচাই');
  });
});
