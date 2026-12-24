// NCTB/QM lane QA (24 Dec 2026): Bangla য়/ড়/ঢ় exist precomposed
// (U+09DF…) and decomposed (য + ়); the QM pools mix both spellings
// of the same question. Without NFKC in the identity key those
// copies looked distinct — 128 duplicate copies in qpg-practice,
// 4 with a genuinely conflicting answer key (GST accounting
// Baraka machine + total-assets, GST chemistry/physics Boyle,
// nursing acetylene). dedupeQpgQuestions must collapse them
// (first occurrence wins) in every generation path, while generic
// stems with different options and math-sign variants stay distinct.
import { describe, expect, it } from 'vitest';
import {
  dedupeQpgQuestions,
  qpgQuestionIdentityKey,
  selectQpgQuestions,
  type QpgQuestion,
} from '../questionPaper';

const PRECOMPOSED = 'নিচের কোন শব্দটি ফারসি ন\u09DF?'; // য় precomposed
const DECOMPOSED = 'নিচের কোন শব্দটি ফারসি ন\u09AF\u09BC?'; // য + ়

function q(partial: Partial<QpgQuestion>): QpgQuestion {
  return {
    id: 'x',
    chapterId: 'ch1',
    chapterNameBn: 'অধ্যায়',
    topicId: 'mcq',
    topicNameBn: 'বহুনির্বাচনি (MCQ)',
    topicNameEn: 'MCQ',
    type: 'mcq',
    difficulty: 'medium',
    verified: false,
    source: 'practice-bank',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: PRECOMPOSED,
    options: [
      { letter: 'A', text: 'তালা' },
      { letter: 'B', text: 'রোজা' },
      { letter: 'C', text: 'নামাজ' },
      { letter: 'D', text: 'চমন' },
    ],
    correctLetter: 'A',
    explanation: 'তালা।',
    marks: 1,
    sourceNote: 'অনুশীলন ব্যাংক',
    ...partial,
  } as QpgQuestion;
}

describe('QM dedupe identity (24 Dec 2026)', () => {
  it('NFKC unifies য় composition variants', () => {
    expect(qpgQuestionIdentityKey(PRECOMPOSED)).toBe(
      qpgQuestionIdentityKey(DECOMPOSED),
    );
  });

  it('collapses a composition-variant copy even with permuted options and a conflicting key', () => {
    const first = q({ id: 'first' });
    const copy = q({
      id: 'copy',
      questionText: DECOMPOSED,
      options: [
        { letter: 'A', text: 'রোজা' },
        { letter: 'B', text: 'নামাজ' },
        { letter: 'C', text: 'চমন' },
        { letter: 'D', text: 'তালা' },
      ],
      correctLetter: 'B', // wrong key on the copy
    });
    expect(dedupeQpgQuestions([first, copy]).map((x) => x.id)).toEqual(['first']);
  });

  it('keeps generic stems with different options distinct', () => {
    const a = q({ id: 'a', questionText: 'Choose the correct spelling.' });
    const b = q({
      id: 'b',
      questionText: 'Choose the correct spelling.',
      options: [
        { letter: 'A', text: 'occurrence' },
        { letter: 'B', text: 'occurence' },
        { letter: 'C', text: 'ocurrence' },
        { letter: 'D', text: 'occurrance' },
      ],
    });
    expect(dedupeQpgQuestions([a, b])).toHaveLength(2);
  });

  it('keeps math-sign variants distinct (-2 is not 2)', () => {
    const opts = (first: string) => [
      { letter: 'A' as const, text: first },
      { letter: 'B' as const, text: '0' },
      { letter: 'C' as const, text: '1' },
      { letter: 'D' as const, text: '3' },
    ];
    const a = q({ id: 'a', questionText: 'x-এর মান কোনটি?', options: opts('-2') });
    const b = q({ id: 'b', questionText: 'x-এর মান কোনটি?', options: opts('2') });
    expect(dedupeQpgQuestions([a, b])).toHaveLength(2);
  });

  it('offers a cross-type stem once (MCQ + short variant)', () => {
    const mcq = q({ id: 'mcq' });
    const short = q({ id: 'short', type: 'short', options: undefined, correctLetter: undefined });
    expect(dedupeQpgQuestions([mcq, short]).map((x) => x.id)).toEqual(['mcq']);
  });

  it('selectQpgQuestions never offers the duplicate copy', () => {
    const pool = [q({ id: 'first' }), q({ id: 'copy', questionText: DECOMPOSED })];
    const sel = selectQpgQuestions(
      {
        chapterIds: ['ch1'],
        topicIds: [],
        type: 'mcq',
        difficulty: 'all',
        count: 10,
      } as Parameters<typeof selectQpgQuestions>[0],
      pool,
    );
    expect(sel.questions.map((x) => x.id)).toEqual(['first']);
    expect(sel.available).toBe(1);
  });
});
