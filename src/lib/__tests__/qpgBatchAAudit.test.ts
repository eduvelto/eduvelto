// Batch A Question Maker audit fixes (18 Dec 2026): seven types in
// sections, exact marks, render-order numbering, orphan questions,
// draft 'short' kind, seeded random structure pick, matching
// rotation, import letters, set shuffle blocks, review warnings.
import { describe, expect, it } from 'vitest';
import {
  buildQpgPaper,
  defaultPaperSetup,
  qpgMultiSectionTotalMarks,
  qpgPaperRenderIndices,
  qpgQuestionMarks,
  qpgCqPartLabel,
  qpgQuestionsTimeMinutes,
  qpgSectionHeading,
  qpgSectionsForQuestions,
  reviewQpgPaper,
  selectQpgQuestions,
  type QpgQuestion,
  type QpgQuestionType,
} from '../questionPaper';
import { qpgPaperPageItems, paginateQpgBlocks } from '../questionPaperPdf';
import { buildQuestionSets, shuffleQpgQuestionOptions } from '../questionPaperSets';
import {
  buildTeacherCustomQuestion,
  parseQpgCustomImport,
  qpgPaperExportText,
  qpgSelectForStructure,
  qpgStructureTotalMarks,
  QPG_EMPTY_STRUCTURE,
} from '../qpgWorkspace';
import { validateQpgDraft } from '../questionPaperDraft';

function q(id: string, type: QpgQuestionType, extra: Partial<QpgQuestion> = {}): QpgQuestion {
  return {
    id,
    chapterId: 'ch-1',
    chapterNameBn: 'অধ্যায় ১',
    topicId: 't1',
    topicNameBn: 'টপিক',
    topicNameEn: 'Topic',
    type,
    difficulty: 'easy',
    verified: true,
    source: 'practice-batch',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: `প্রশ্ন ${id}`,
    explanation: '',
    sourceNote: 'test',
    ...(type === 'mcq'
      ? {
          options: [
            { letter: 'A' as const, text: 'ক-অপশন' },
            { letter: 'B' as const, text: 'খ-অপশন' },
            { letter: 'C' as const, text: 'গ-অপশন' },
            { letter: 'D' as const, text: 'ঘ-অপশন' },
          ],
          correctLetter: 'A' as const,
        }
      : {}),
    ...(type === 'cq'
      ? {
          stimulus: 'উদ্দীপক',
          parts: [
            { label: 'ক' as const, marks: 1, question: 'ক?', answerOutline: 'ইঙ্গিত ক' },
            { label: 'খ' as const, marks: 2, question: 'খ?', answerOutline: 'ইঙ্গিত খ' },
            { label: 'গ' as const, marks: 3, question: 'গ?', answerOutline: 'ইঙ্গিত গ' },
            { label: 'ঘ' as const, marks: 4, question: 'ঘ?', answerOutline: 'ইঙ্গিত ঘ' },
          ],
        }
      : {}),
    ...extra,
  };
}

function paperOf(questions: QpgQuestion[], sections = qpgSectionsForQuestions(questions)) {
  return buildQpgPaper({
    setup: defaultPaperSetup({
      title: 'পরীক্ষা',
      subject: 'গণিত',
      classLabel: '৯ম শ্রেণি',
      questionCount: questions.length,
      marksPerQuestion: 1,
      timeMinutes: 60,
      sectionHeading: 'ক-বিভাগ',
      totalMarks: qpgMultiSectionTotalMarks(sections),
    }),
    questions,
    sections,
    isCustomVariant: false,
    kind: 'chapter-paper',
    patternLabelBn: 'অনুশীলন',
    patternLabelEn: 'Practice',
  });
}

describe('seven question types', () => {
  it('every type gets a section and none is dropped', () => {
    const types: QpgQuestionType[] = [
      'mcq', 'cq', 'short', 'multi-completion', 'situation-set', 'picture-based', 'written',
    ];
    const questions = types.map((t, i) => q(`q${i}`, t));
    const sections = qpgSectionsForQuestions(questions);
    expect(sections.map((s) => s.type).sort()).toEqual([...types].sort());
    expect(sections.flatMap((s) => s.questionIds).sort()).toEqual(questions.map((x) => x.id).sort());
  });

  it('mixed marks split into sibling sections so the total is exact', () => {
    const questions = [
      q('s1', 'short', { marks: 2 }),
      q('s2', 'short', { marks: 5 }),
      q('m1', 'mcq', { marks: 1 }),
    ];
    const sections = qpgSectionsForQuestions(questions);
    expect(qpgMultiSectionTotalMarks(sections)).toBe(8);
  });

  it('marks defaults match the packs and invalid marks fall back', () => {
    expect(qpgQuestionMarks(q('a', 'short'))).toBe(2);
    expect(qpgQuestionMarks(q('b', 'written'))).toBe(5);
    expect(qpgQuestionMarks(q('c', 'mcq', { marks: Number.NaN }))).toBe(1);
    expect(qpgQuestionMarks(q('d', 'cq', { marks: 99 }))).toBe(10);
  });

  it('suggested time covers every type', () => {
    const minutes = qpgQuestionsTimeMinutes([
      q('a', 'multi-completion'),
      q('b', 'situation-set'),
      q('c', 'picture-based'),
    ]);
    expect(minutes).toBe(7);
  });
});

describe('selection', () => {
  it('dedupes a question reachable through two pools', () => {
    const pool = [q('x', 'mcq'), q('x', 'mcq'), q('y', 'mcq')];
    const result = selectQpgQuestions(
      { chapterIds: ['ch-1'], topicIds: [], type: 'mcq', difficulty: 'all', count: 10 },
      pool,
    );
    expect(result.questions.map((x) => x.id)).toEqual(['x', 'y']);
    expect(result.available).toBe(2);
  });

  it('NaN count requests zero, disabled sources explain themselves', () => {
    const pool = [q('x', 'mcq')];
    const nan = selectQpgQuestions(
      { chapterIds: ['ch-1'], topicIds: [], type: 'mcq', difficulty: 'all', count: Number.NaN },
      pool,
    );
    expect(nan.requested).toBe(0);
    expect(nan.shortfall).toBe(0);
    const guide = selectQpgQuestions(
      { chapterIds: ['ch-1'], topicIds: [], type: 'mcq', difficulty: 'all', count: 1, source: 'guide' },
      pool,
    );
    expect(guide.questions).toHaveLength(0);
    expect(guide.reasonsBn.length).toBeGreaterThan(0);
  });

  it('cognitive filter matches real tags instead of blanket-zero', () => {
    const pool = [
      q('a', 'mcq', { cognitiveLevel: 'knowledge' }),
      q('b', 'mcq', { cognitiveLevel: 'application' }),
    ];
    const result = selectQpgQuestions(
      { chapterIds: ['ch-1'], topicIds: [], type: 'mcq', difficulty: 'all', count: 10, cognitiveLevel: 'knowledge' },
      pool,
    );
    expect(result.questions.map((x) => x.id)).toEqual(['a']);
  });
});

describe('render order, orphans, export', () => {
  it('orphan questions still print and are flagged in review', () => {
    const questions = [q('m1', 'mcq'), q('s1', 'short')];
    const sections = qpgSectionsForQuestions([questions[0]]);
    const paper = paperOf(questions, sections);
    expect(qpgPaperRenderIndices(paper)).toEqual([0, 1]);
    expect(qpgPaperPageItems(paper).filter((i) => i.kind === 'question')).toHaveLength(2);
    expect(reviewQpgPaper(paper).warningsBn.some((w) => w.includes('কোনো বিভাগে নেই'))).toBe(true);
  });

  it('duplicate ids render successive occurrences, not the last twice', () => {
    const questions = [q('dup', 'mcq', { questionText: 'প্রথম' }), q('dup', 'mcq', { questionText: 'দ্বিতীয়' })];
    const paper = paperOf(questions);
    const items = qpgPaperPageItems(paper).filter((i) => i.kind === 'question');
    expect(items.map((i) => (i.kind === 'question' ? i.index : -1))).toEqual([0, 1]);
  });

  it('text export follows section order with headings', () => {
    const questions = [q('s1', 'short'), q('m1', 'mcq')];
    const paper = paperOf(questions);
    const text = qpgPaperExportText(paper);
    expect(text.indexOf('প্রশ্ন m1')).toBeLessThan(text.indexOf('প্রশ্ন s1'));
    expect(text).toContain('বিভাগ');
  });

  it('review flags empty text, part-less CQ and duplicate options', () => {
    const questions = [
      q('e1', 'mcq', {
        questionText: '  ',
        options: [
          { letter: 'A', text: 'একই' },
          { letter: 'B', text: 'একই' },
          { letter: 'C', text: 'ভিন্ন' },
          { letter: 'D', text: 'আরেক' },
        ],
      }),
      q('c1', 'cq', { parts: [] }),
    ];
    const warnings = reviewQpgPaper(paperOf(questions)).warningsBn.join(' ');
    expect(warnings).toContain('লেখা খালি');
    expect(warnings).toContain('অংশ নেই');
    expect(warnings).toContain('একই অপশন দুইবার');
  });
});

describe('structure, sets, matching, import, draft', () => {
  it('seeded structure pick is reproducible and random', () => {
    const pool = Array.from({ length: 20 }, (_, i) => q(`m${i}`, 'mcq'));
    const structure = { ...QPG_EMPTY_STRUCTURE, mcqCount: 5 };
    const a = qpgSelectForStructure(pool, structure, { seed: 42 });
    const b = qpgSelectForStructure(pool, structure, { seed: 42 });
    const first = qpgSelectForStructure(pool, structure);
    expect(a.selectedIds).toEqual(b.selectedIds);
    expect(a.selectedIds).not.toEqual(first.selectedIds);
    expect(qpgStructureTotalMarks({ ...structure, mcqMarks: Number.NaN })).toBe(0);
  });

  it('set shuffle keeps type blocks together and true/false order', () => {
    const questions = [
      ...Array.from({ length: 6 }, (_, i) => q(`m${i}`, 'mcq')),
      q('c1', 'cq'),
      q('c2', 'cq'),
      q('s1', 'short'),
    ];
    for (const set of buildQuestionSets(questions, 7)) {
      expect(set.questions.slice(0, 6).every((x) => x.type === 'mcq')).toBe(true);
      expect(set.questions.slice(6, 8).every((x) => x.type === 'cq')).toBe(true);
      expect(set.questions[8].type).toBe('short');
      expect(set.answerKey).toHaveLength(6);
    }
    const tf = q('tf', 'mcq', {
      options: [
        { letter: 'A', text: 'সত্য' },
        { letter: 'B', text: 'মিথ্যা' },
      ],
      correctLetter: 'B',
    });
    expect(shuffleQpgQuestionOptions(tf, 3, 2).options?.map((o) => o.text)).toEqual(['সত্য', 'মিথ্যা']);
  });

  it('matching rotation avoids already-matched rows with duplicate rights', () => {
    const made = buildTeacherCustomQuestion({
      kind: 'matching',
      text: 'মেলাও',
      matchingPairs: 'ঢাকা | বাংলাদেশ\nদিল্লি | বাংলাদেশ\nকাঠমান্ডু | নেপাল',
      id: 'match-1',
    });
    expect(made).not.toBeNull();
    const lines = (made?.questionText ?? '').split('\n').slice(1);
    // No row may pair a left with its own correct right where avoidable:
    // কাঠমান্ডু must not sit beside নেপাল.
    expect(lines[2]).not.toContain('নেপাল');
    expect(made?.marks).toBe(3);
  });

  it('import accepts Bangla answer letters and rejects duplicate options', () => {
    const ok = parseQpgCustomImport('প্রশ্ন? | এক | দুই | তিন | চার | খ');
    expect(ok.questions[0]?.correctLetter).toBe('B');
    const dup = parseQpgCustomImport('প্রশ্ন? | এক | এক | তিন | চার | A');
    expect(dup.questions).toHaveLength(0);
    expect(dup.skipped).toBe(1);
  });

  it("draft with qKind 'short' survives validation, ids deduped", () => {
    const draft = validateQpgDraft({
      version: 'v1',
      stream: 'general',
      classId: 'class-9',
      subjectId: 'math',
      chapterIds: ['a', 'a'],
      topicIds: [],
      exerciseIds: [],
      term: 'first',
      examKind: 'annual',
      qKind: 'short',
      sourceFilter: 'any',
      cognitiveFilter: 'any',
      natureFilter: 'any',
      selectedIds: ['x', 'x'],
      overrides: { totalMarks: Number.NaN, title: 'পরীক্ষা' },
      templateId: '',
      setCode: '',
      seed: 5,
      includeOmrSheet: false,
      savedAt: '2026-12-18T00:00:00.000Z',
    });
    expect(draft?.qKind).toBe('short');
    expect(draft?.chapterIds).toEqual(['a']);
    expect(draft?.selectedIds).toEqual(['x']);
    expect(draft?.overrides.totalMarks).toBeUndefined();
  });

  it('English paper translates generated section headings and CQ part labels', () => {
    const sections = qpgSectionsForQuestions([q('m1', 'mcq'), q('c1', 'cq')]);
    expect(qpgSectionHeading(sections[0], 'en')).toBe('Section A: Multiple Choice Questions (MCQ)');
    expect(qpgSectionHeading(sections[1], 'en')).toBe('Section B: Creative Questions (CQ)');
    expect(qpgSectionHeading({ headingBn: 'আমার নিজের শিরোনাম', type: 'mcq' }, 'en')).toBe('আমার নিজের শিরোনাম');
    expect(qpgCqPartLabel('গ', 'en')).toBe('c');
    expect(qpgCqPartLabel('গ', 'bn')).toBe('গ');
  });

  it('pagination tolerates NaN heights and budgets', () => {
    expect(paginateQpgBlocks([Number.NaN, 100], Number.NaN, -5)).toEqual([[0, 1]]);
  });
});
