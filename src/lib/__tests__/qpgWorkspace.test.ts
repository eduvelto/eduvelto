// Question Maker workspace slice 2 (11 Dec 2026): presets/structure,
// set option shuffle, saved papers, mistake notebook, import/export.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  QPG_PRESETS,
  buildTeacherCustomQuestion,
  deleteQpgSavedPaper,
  duplicateQpgSavedPaper,
  loadQpgSavedPapers,
  mergeQpgMistakes,
  parseQpgCustomImport,
  qpgPaperExportText,
  qpgSelectForStructure,
  qpgStructureTotalMarks,
  renameQpgSavedPaper,
  saveQpgSavedPapers,
  upsertQpgSavedPaper,
  type QpgSavedPaper,
} from '../qpgWorkspace';
import { buildQpgPaper, defaultPaperSetup, qpgMultiSectionTotalMarks, QPG_VERIFIED_POOL } from '../questionPaper';
import { buildQuestionSets, questionsForSet, shuffleQpgQuestionOptions } from '../questionPaperSets';

const GEN = readFileSync(resolve(__dirname, '../../pages/QuestionPaperGeneratorPage.tsx'), 'utf8');
const CSS = readFileSync(resolve(__dirname, '../../components/question-paper-print.css'), 'utf8');

function fakeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

describe('presets + structure totals (X of Y)', () => {
  it('SSC preset is MCQ 30 + CQ 70 = 100 (11 given, answer 7)', () => {
    const ssc = QPG_PRESETS.find((p) => p.id === 'ssc-100');
    expect(ssc).toBeDefined();
    expect(qpgStructureTotalMarks(ssc!.structure)).toBe(100);
    expect(ssc!.structure.cqCount).toBe(11);
    expect(ssc!.structure.cqAnswerCount).toBe(7);
  });

  it('weekly 20 and class test 10 totals', () => {
    expect(qpgStructureTotalMarks(QPG_PRESETS.find((p) => p.id === 'weekly-20')!.structure)).toBe(20);
    expect(qpgStructureTotalMarks(QPG_PRESETS.find((p) => p.id === 'class-test-10')!.structure)).toBe(10);
  });

  it('X-of-Y counts only answered: 7 given, answer 5, 3 marks = 15', () => {
    expect(
      qpgMultiSectionTotalMarks([
        {
          id: 's',
          headingBn: 'খ-বিভাগ',
          type: 'short',
          questionIds: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
          marksPerQuestion: 3,
          answerCount: 5,
        },
      ]),
    ).toBe(15);
  });

  it('preset selection takes real pool questions and reports shortfall', () => {
    const pool = QPG_VERIFIED_POOL.slice(0, 12); // MCQ only
    const sel = qpgSelectForStructure(pool, QPG_PRESETS[0].structure);
    expect(sel.mcqTaken).toBe(12);
    expect(sel.mcqShortfall).toBe(18);
    expect(sel.cqTaken).toBe(0);
    expect(sel.cqShortfall).toBe(11);
    expect(sel.selectedIds).toHaveLength(12);
  });
});

describe('set shuffle: question order + option order, deterministic', () => {
  const qs = QPG_VERIFIED_POOL.filter((q) => q.type === 'mcq').slice(0, 10);

  it('same seed rebuilds identical sets; set ক keeps original options', () => {
    const a = buildQuestionSets(qs, 42);
    const b = buildQuestionSets(qs, 42);
    expect(a).toEqual(b);
    expect(a[0].questions.map((q) => q.options)).toEqual(qs.map((q) => q.options));
  });

  it('option shuffle remaps the correct letter to the same answer text', () => {
    for (const set of buildQuestionSets(qs, 7).slice(1)) {
      for (const q of set.questions) {
        const original = qs.find((x) => x.id === q.id)!;
        const correctText = original.options!.find((o) => o.letter === original.correctLetter)!.text;
        const shuffledCorrect = q.options!.find((o) => o.letter === q.correctLetter)!.text;
        expect(shuffledCorrect).toBe(correctText);
        expect(q.options!.map((o) => o.text).sort()).toEqual(
          original.options!.map((o) => o.text).sort(),
        );
      }
      // Answer key agrees with the shuffled questions.
      expect(set.answerKey).toEqual(set.questions.map((q) => q.correctLetter));
    }
  });

  it('questionsForSet agrees with buildQuestionSets; single set untouched', () => {
    expect(questionsForSet(qs, 99, '')).toEqual(qs);
    expect(questionsForSet(qs, 99, 'খ')).toEqual(buildQuestionSets(qs, 99)[1].questions);
    expect(shuffleQpgQuestionOptions(qs[0], 1, 0)).toBe(qs[0]);
  });
});

describe('saved papers round-trip (localStorage)', () => {
  const paper = buildQpgPaper({
    setup: defaultPaperSetup({
      title: 'ক্লাস টেস্ট', subject: 'ইংরেজি', classLabel: 'নবম',
      questionCount: 2, marksPerQuestion: 1, timeMinutes: 15, sectionHeading: 'ক-বিভাগ',
    }),
    questions: QPG_VERIFIED_POOL.slice(0, 2),
    isCustomVariant: false,
    kind: 'chapter-paper',
    patternLabelBn: 'অধ্যায়ভিত্তিক',
    patternLabelEn: 'Chapter-based',
  });

  it('save → load → rename → delete', () => {
    const storage = fakeStorage();
    const entry: QpgSavedPaper = { id: 's1', name: 'আমার পেপার', savedAt: '2026-12-11T00:00:00Z', paper };
    let papers = upsertQpgSavedPaper([], entry);
    expect(saveQpgSavedPapers(papers, storage)).toBe(true);
    papers = loadQpgSavedPapers(storage);
    expect(papers).toHaveLength(1);
    expect(papers[0].paper.questions.map((q) => q.id)).toEqual(paper.questions.map((q) => q.id));
    papers = renameQpgSavedPaper(papers, 's1', 'নতুন নাম');
    expect(papers[0].name).toBe('নতুন নাম');
    expect(renameQpgSavedPaper(papers, 's1', '  ')).toEqual(papers);
    expect(deleteQpgSavedPaper(papers, 's1')).toEqual([]);
  });

  it('duplicate makes an independent copy, newest first', () => {
    const entry: QpgSavedPaper = { id: 's1', name: 'আমার পেপার', savedAt: '2026-12-11T00:00:00Z', paper };
    const papers = duplicateQpgSavedPaper([entry], 's1', 's2', '2026-12-18T00:00:00Z');
    expect(papers).toHaveLength(2);
    expect(papers[0].id).toBe('s2');
    expect(papers[0].name).toBe('আমার পেপার (কপি)');
    papers[0].paper.questions.pop();
    expect(papers[1].paper.questions).toHaveLength(paper.questions.length);
    expect(duplicateQpgSavedPaper(papers, 'nope', 's3', 'x')).toEqual(papers);
    expect(GEN).toContain('কপি করুন');
  });

  it('teacher-custom short/written/fill/true-false reuse shapes + explanation', () => {
    const short = buildTeacherCustomQuestion({ kind: 'short', text: 'সংজ্ঞা দাও', explanation: 'উত্তর নোট', id: 'c1' });
    expect(short?.type).toBe('short');
    expect(short?.explanation).toBe('উত্তর নোট');
    expect(buildTeacherCustomQuestion({ kind: 'written', text: 'রচনা লেখো', id: 'c2' })?.type).toBe('written');
    expect(buildTeacherCustomQuestion({ kind: 'fill', text: 'ঢাকা ____ রাজধানী', id: 'c3' })?.type).toBe('short');
    const tf = buildTeacherCustomQuestion({ kind: 'true-false', text: 'পৃথিবী গোল', trueFalseAnswer: 'B', id: 'c4' });
    expect(tf?.type).toBe('mcq');
    expect(tf?.options?.map((o) => o.text)).toEqual(['সত্য', 'মিথ্যা']);
    expect(tf?.correctLetter).toBe('B');
    expect(buildTeacherCustomQuestion({ kind: 'short', text: '  ', id: 'c5' })).toBeNull();
  });

  it('corrupt storage reads as no saved papers', () => {
    const storage = fakeStorage();
    storage.setItem('eduvelto-qpg-saved-papers:v1', '{broken');
    expect(loadQpgSavedPapers(storage)).toEqual([]);
  });

  it('text export carries header, questions and credit', () => {
    const text = qpgPaperExportText(paper);
    expect(text).toContain('ক্লাস টেস্ট');
    expect(text).toContain('Created with Eduvelto.com');
  });
});

describe('mistake notebook + import', () => {
  it('merges repeats with counts, newest first', () => {
    const q = QPG_VERIFIED_POOL[0];
    let entries = mergeQpgMistakes([], [{ question: q, wrongLetter: 'B' }], '2026-12-11T01:00:00Z');
    entries = mergeQpgMistakes(entries, [{ question: q, wrongLetter: 'C' }], '2026-12-11T02:00:00Z');
    expect(entries).toHaveLength(1);
    expect(entries[0].count).toBe(2);
    expect(entries[0].wrongLetter).toBe('C');
  });

  it('parses pipe text and JSON, skips invalid rows', () => {
    const text = parseQpgCustomImport(
      'রাজধানী কোনটি? | ঢাকা | খুলনা | রাজশাহী | বরিশাল | A\nভুল লাইন | শুধু একটি',
    );
    expect(text.questions).toHaveLength(1);
    expect(text.questions[0].correctLetter).toBe('A');
    expect(text.skipped).toBe(1);
    const json = parseQpgCustomImport(
      JSON.stringify([{ question: 'Q?', options: ['1', '2', '3', '4'], correct: 'b' }]),
    );
    expect(json.questions[0].correctLetter).toBe('B');
  });
});

describe('workspace UI wiring', () => {
  it('action bar, four tabs, 35/65 workspace, picker modal exist', () => {
    expect(GEN).toContain('qpg-actionbar');
    expect(GEN).toContain('১. হেডার ও তথ্য');
    expect(GEN).toContain('২. অধ্যায় ও ধরন');
    expect(GEN).toContain('৩. নিজের প্রশ্ন');
    expect(GEN).toContain('৪. প্রিন্ট ও লেআউট');
    expect(GEN).toContain('ডেমো প্রশ্নপত্র');
    expect(GEN).toContain('অটো-সেভ');
    expect(CSS).toContain('minmax(300px, 35%)');
    expect(CSS).toContain('minmax(0, 65%)');
    expect(CSS).toContain('@media (max-width: 900px)');
  });

  it('no competitor name or banned disclaimer in the generator', () => {
    expect(GEN.toLowerCase()).not.toContain('proshnobanai');
    expect(GEN).not.toContain('বোর্ড প্রশ্ন নয়');
  });
});
