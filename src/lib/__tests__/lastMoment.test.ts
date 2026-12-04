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
});
