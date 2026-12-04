// "শেষ মুহূর্তের প্রস্তুতি" — pure grouping helpers for the last-moment
// section on a book page.
//
// The section shows every showable question in the book, grouped by its
// syllabus topic (q.topic), in the order the topics first appear when
// scanning the book's lessons in chapter order. Within a topic the
// lesson order is kept (Part A MCQ → B Short → C Broad), exactly the
// order the lessons themselves carry.
//
// A question is showable only when it carries a verified answer
// (answer / answerBn / correctText / explanation). An MCQ question
// additionally needs its options — a choice question without choices is
// never shown (it belongs in the review queue, never guessed). No
// counts are produced or rendered anywhere here.
//
// DEDUPE (5 Dec 2026, live audit): a book's lessons repeat in sets
// (set 1/2/3 are byte-identical copies), so the same question used to
// appear once per set — the audit saw the same 4 questions 3 times each
// under one topic. Questions are deduped by a stable signature (stem +
// options + correct letter); the FIRST occurrence is kept, later copies
// are dropped. Two genuinely different questions about one topic (e.g.
// the "সঠিক?" / "সত্য?" pair, different stems) are NOT collapsed.
import type { Lesson, LessonQuestion } from './content';

export interface TopicBlock {
  topic: string;
  questions: LessonQuestion[];
}

/** True when the question carries an answer a student can actually see. */
export function isShowableQuestion(q: LessonQuestion, isMcqLesson: boolean): boolean {
  const hasAnswer = Boolean(
    (q.answer ?? '').trim() ||
      (q.answerBn ?? '').trim() ||
      (q.correctText ?? '').trim() ||
      (q.explanation ?? '').trim(),
  );
  if (!hasAnswer) return false;
  if (isMcqLesson && (!q.options || q.options.length === 0)) return false;
  return true;
}

function isMcqLesson(lesson: Lesson): boolean {
  return /mcq/i.test(lesson.title);
}

/** Stable identity of one question: stem + its options + correct letter +
 * the answer itself. The answer is part of the identity on purpose: two
 * questions with the same stem but DIFFERENT answers are different
 * questions (or a data conflict to surface), never collapsed — only
 * byte-identical copies (same stem, same options, same answer) dedupe. */
function questionSignature(q: LessonQuestion): string {
  const stem = (q.question ?? '').trim();
  const opts = (q.options ?? []).map((o) => `${o.letter}:${(o.text ?? '').trim()}`).join('|');
  const ans = [q.correctText ?? '', q.answer ?? '', q.answerBn ?? '', q.explanation ?? '']
    .map((s) => s.trim())
    .join('~');
  return `${stem}||${opts}||${q.correctLetter ?? ''}||${ans}`;
}

/**
 * Group lessons' questions by topic, first-appearance order.
 * A question without a topic falls back to its lesson title so it stays
 * visible instead of being dropped silently.
 * Duplicate copies of one question (identical lessons repeated across
 * sets) are shown once — the first occurrence wins.
 */
export function groupQuestionsByTopic(lessons: Lesson[]): TopicBlock[] {
  const order: string[] = [];
  const byTopic = new Map<string, LessonQuestion[]>();
  const seen = new Set<string>();
  for (const lesson of lessons) {
    const isMcq = isMcqLesson(lesson);
    for (const q of lesson.questions ?? []) {
      if (!isShowableQuestion(q, isMcq)) continue;
      const sig = questionSignature(q);
      if (seen.has(sig)) continue;
      seen.add(sig);
      const topic = (q.topic ?? '').trim() || lesson.title;
      if (!byTopic.has(topic)) {
        byTopic.set(topic, []);
        order.push(topic);
      }
      byTopic.get(topic)?.push(q);
    }
  }
  return order.map((topic) => ({ topic, questions: byTopic.get(topic) ?? [] }));
}
