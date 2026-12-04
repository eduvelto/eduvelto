// "শেষ মুহূর্তের প্রস্তুতি" grouping — unit tests.
//
// The section must show only questions carrying a verified answer,
// group them by syllabus topic in first-appearance order, keep lesson
// order inside a topic, and never produce a count anywhere.
import { describe, expect, it } from 'vitest';
import type { Lesson, LessonQuestion } from '../content';
import { groupQuestionsByTopic, isShowableQuestion } from '../lastMoment';

function q(over: Partial<LessonQuestion> & { label: string }): LessonQuestion {
  return {
    n: 1,
    kind: 'mcq',
    label: over.label,
    question: over.question ?? 'প্রশ্ন?',
    topic: over.topic ?? '',
    options: over.options ?? [],
    correctLetter: over.correctLetter ?? '',
    correctText: over.correctText ?? '',
    answer: over.answer ?? '',
    answerBn: over.answerBn ?? '',
    explanation: over.explanation ?? '',
  };
}

function lesson(title: string, questions: LessonQuestion[]): Lesson {
  return {
    id: 'l1',
    bookId: 'b1',
    chapterId: 'c1',
    title,
    part: '',
    set: 1,
    body: '',
    questions,
    questionCount: questions.length,
    reviewStatus: 'published',
    isPreview: false,
  };
}

describe('isShowableQuestion', () => {
  it('shows an MCQ with options + correctText', () => {
    expect(
      isShowableQuestion(
        q({ label: '1', correctText: 'ক', options: [{ letter: 'A', text: 'ক' }], correctLetter: 'A' }),
        true,
      ),
    ).toBe(true);
  });

  it('hides an MCQ with an answer but no options (held, never guessed)', () => {
    expect(isShowableQuestion(q({ label: '1', correctText: 'ক' }), true)).toBe(false);
  });

  it('hides a question with no answer at all', () => {
    expect(
      isShowableQuestion(q({ label: '1', options: [{ letter: 'A', text: 'ক' }], correctLetter: 'A' }), true),
    ).toBe(false);
  });

  it('shows a short question with a plain answer', () => {
    expect(isShowableQuestion(q({ label: '3', kind: 'short', answer: 'উত্তর' }), false)).toBe(true);
  });
});

describe('groupQuestionsByTopic', () => {
  it('groups by topic in first-appearance order, lesson order kept', () => {
    const lessons = [
      lesson('পাঠ ১', [
        q({ label: '1', topic: 'সমাস', correctText: 'ক', options: [{ letter: 'A', text: 'ক' }], correctLetter: 'A' }),
        q({ label: '3', kind: 'short', topic: 'সন্ধি', answer: 'উত্তর' }),
      ]),
      lesson('পাঠ ২', [
        q({ label: '1', topic: 'সমাস', correctText: 'খ', options: [{ letter: 'A', text: 'খ' }], correctLetter: 'A' }),
        q({ label: '3', kind: 'short', topic: 'সন্ধি', answer: 'উত্তর ২' }),
      ]),
    ];
    const blocks = groupQuestionsByTopic(lessons);
    expect(blocks.map((b) => b.topic)).toEqual(['সমাস', 'সন্ধি']);
    expect(blocks[0]?.questions.map((x) => x.label)).toEqual(['1', '1']);
    expect(blocks[1]?.questions.map((x) => x.answer)).toEqual(['উত্তর', 'উত্তর ২']);
  });

  it('drops unanswerable questions and falls back to the lesson title for a missing topic', () => {
    const lessons = [
      lesson('উপসর্গ', [
        q({ label: '1' }), // no answer at all — dropped
        q({ label: '2', correctText: 'ক', options: [{ letter: 'A', text: 'ক' }], correctLetter: 'A' }), // no topic — lesson title
      ]),
    ];
    const blocks = groupQuestionsByTopic(lessons);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.topic).toBe('উপসর্গ');
    expect(blocks[0]?.questions).toHaveLength(1);
  });

  it('returns no blocks when nothing is showable', () => {
    expect(groupQuestionsByTopic([lesson('পাঠ ১', [q({ label: '1' })])])).toEqual([]);
  });

  it('dedupes an identical question repeated across duplicate lesson sets (5 Dec 2026 audit)', () => {
    // The pilot book's 3 sets are byte-identical: the same 4 questions
    // used to show 3 times each under one topic (items 1/5/9, 2/6/10...).
    const mcq = () =>
      q({
        label: '1',
        topic: 'বাংলা বানানের নিয়ম',
        question: '‘বাংলা বানানের নিয়ম’ সম্পর্কে নিচের কোন বক্তব্যটি সঠিক?',
        correctText: 'সঠিক বক্তব্য',
        options: [
          { letter: 'A', text: 'সঠিক বক্তব্য' },
          { letter: 'B', text: 'ভুল বক্তব্য ১' },
          { letter: 'C', text: 'ভুল বক্তব্য ২' },
          { letter: 'D', text: 'ভুল বক্তব্য ৩' },
        ],
        correctLetter: 'A',
      });
    const short = () =>
      q({ label: '1', kind: 'short', topic: 'বাংলা বানানের নিয়ম', question: 'বানান বলতে কী বোঝায়?', answer: 'উত্তর' });
    const lessons = [
      // Part A (MCQ) lessons, 3 identical sets — the MCQ must appear once.
      lesson('বহুনির্বাচনি প্রশ্ন (MCQ)', [mcq()]),
      lesson('বহুনির্বাচনি প্রশ্ন (MCQ) — সেট 2', [mcq()]),
      lesson('বহুনির্বাচনি প্রশ্ন (MCQ) — সেট 3', [mcq()]),
      // Part B (Short) lessons, 3 identical sets — the Short must appear once.
      // (A Short inside an MCQ-titled lesson would be hidden by the
      // options requirement, exactly as in the real data where Short
      // questions live in part-B lessons.)
      lesson('সংক্ষিপ্ত প্রশ্ন (Short)', [short()]),
      lesson('সংক্ষিপ্ত প্রশ্ন (Short) — সেট 2', [short()]),
      lesson('সংক্ষিপ্ত প্রশ্ন (Short) — সেট 3', [short()]),
    ];
    const blocks = groupQuestionsByTopic(lessons);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.topic).toBe('বাংলা বানানের নিয়ম');
    expect(blocks[0]?.questions).toHaveLength(2); // 1 MCQ + 1 Short, not 6
  });

  it('keeps two genuinely different questions about one topic (different stems)', () => {
    const lessons = [
      lesson('বহুনির্বাচনি প্রশ্ন (MCQ)', [
        q({
          label: '1',
          topic: 'সমাস',
          question: '‘সমাস’ প্রসঙ্গে নিচের কোন ধারণাটি সঠিক?',
          correctText: 'সঠিক',
          options: [{ letter: 'A', text: 'সঠিক' }],
          correctLetter: 'A',
        }),
        q({
          label: '2',
          topic: 'সমাস',
          question: '‘সমাস’ বুঝতে নিচের কোন ধারণাটি জানা জরুরি?',
          correctText: 'সঠিক',
          options: [{ letter: 'A', text: 'সঠিক' }],
          correctLetter: 'A',
        }),
      ]),
    ];
    const blocks = groupQuestionsByTopic(lessons);
    expect(blocks[0]?.questions).toHaveLength(2);
  });
});
