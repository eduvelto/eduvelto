// Eduvelto — Question Paper Generator: Auto Set Code Generator (Turn 32).
//
// One paper, four sets (ক, খ, গ, ঘ): the same questions in a different
// order per set (options shuffled too, correct letter remapped),
// each with its own matching Answer Key. The shuffle is
// DETERMINISTIC for a given seed (mulberry32) — the same seed always
// rebuilds the same four sets. The seed is session state on the
// generator page, shown there and re-enterable (Day 4) — and it is
// ALSO stored on the paper setup (QpgPaperSetup.seed) and printed on
// set papers, so a teacher who notes the seed can re-enter it and
// re-print Set খ later with the identical paper + key.
//
// The per-set Answer Key is data on the paper (paper.answerKey). The
// separate printable Answer Key SHEET export stays Pro-gated (tier
// spec) — the key data itself is what the OMR evaluator consumes.

import type { QpgQuestion, QpgSetCode } from './questionPaper';
import { QPG_SET_CODES, qpgMcqAnswerKey } from './questionPaper';

/** Deterministic PRNG (mulberry32) — same seed, same order. */
export function qpgSeededRandom(seed: number): () => number {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates with the seeded PRNG — pure, testable. */
export function qpgShuffleSeeded<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  const rand = qpgSeededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Shuffle one MCQ's options for a set (11 Dec 2026 slice 2: Set
 *  খ/গ/ঘ shuffle question order AND option order). Deterministic for
 *  (seed, setIndex, question id) so the same seed rebuilds the same
 *  set; the correct letter is remapped to the option's new position.
 *  CQ / option-less questions pass through unchanged. Pure. */
export function shuffleQpgQuestionOptions(
  q: QpgQuestion,
  seed: number,
  setIndex: number,
): QpgQuestion {
  if (q.type !== 'mcq' || !q.options || q.options.length < 2 || q.options.length > 4 || setIndex === 0) return q;
  // True/false keeps সত্য before মিথ্যা in every set — flipping the
  // pair only confuses students; the key stays correct either way.
  const texts = q.options.map((o) => o.text.trim());
  if (q.options.length === 2 && texts.includes('সত্য') && texts.includes('মিথ্যা')) return q;
  if (!q.correctLetter || !q.options.some((o) => o.letter === q.correctLetter)) return q;
  const order = qpgShuffleSeeded(
    q.options.map((_, i) => i),
    seed + setIndex * 100003 + hashId(q.id),
  );
  const options = order.map((from, at) => ({ letter: LETTERS[at], text: q.options![from].text }));
  const correctFrom = q.options.findIndex((o) => o.letter === q.correctLetter);
  const correctAt = order.indexOf(correctFrom);
  return {
    ...q,
    options,
    correctLetter: correctAt >= 0 ? LETTERS[correctAt] : q.correctLetter,
  };
}

export interface QpgQuestionSet {
  code: QpgSetCode;
  questions: QpgQuestion[];
  /** Correct letters in THIS set's order. */
  answerKey: Array<'A' | 'B' | 'C' | 'D'>;
}

/** Build the four sets from one question list. Set ক keeps the
 *  original order; খ/গ/ঘ shuffle with seed+1/+2/+3. The per-set
 *  Answer Key covers the MCQ section only (CQ has no key — written
 *  work, never OMR); a CQ-only paper's sets carry an empty key. */
export function buildQuestionSets(questions: QpgQuestion[], seed: number): QpgQuestionSet[] {
  const safeSeed = Number.isFinite(seed) ? Math.floor(seed) : 0;
  return QPG_SET_CODES.map((code, i) => {
    // Shuffle WITHIN each question-type block, preserving the
    // block order — a set must not interleave CQ among MCQ or
    // scatter short/written questions through the MCQ section.
    let ordered: QpgQuestion[];
    if (i === 0) {
      ordered = [...questions];
    } else {
      ordered = [];
      let block: QpgQuestion[] = [];
      let blockType: QpgQuestion['type'] | null = null;
      const flush = () => {
        if (block.length > 0) {
          ordered.push(...qpgShuffleSeeded(block, safeSeed + i * 1009 + ordered.length));
          block = [];
        }
      };
      for (const q of questions) {
        if (blockType !== null && q.type !== blockType) flush();
        blockType = q.type;
        block.push(q);
      }
      flush();
    }
    ordered = ordered.map((q) => shuffleQpgQuestionOptions(q, safeSeed, i));
    return {
      code,
      questions: ordered,
      answerKey: qpgMcqAnswerKey(ordered),
    };
  });
}

/** The set a paper uses ('' = single-set paper, original order). */
export function questionsForSet(
  questions: QpgQuestion[],
  seed: number,
  setCode: '' | QpgSetCode,
): QpgQuestion[] {
  if (setCode === '') return [...questions];
  return buildQuestionSets(questions, seed).find((s) => s.code === setCode)?.questions ?? [...questions];
}
