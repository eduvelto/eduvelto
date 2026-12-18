// Eduvelto — chapter-practice retry logic (Batch 3 education,
// 18 Dec 2026). Pure helpers so the wrong-only retry is unit-testable
// without rendering: a student who missed questions can clear ONLY
// the wrong answers and try those again, keeping correct answers
// locked. No counts leave this module for public display — the page
// shows only the student's own progress/score.

export type PracticeLetter = 'A' | 'B' | 'C' | 'D';

export interface PracticeAnswerKey {
  id: string;
  correctLetter: PracticeLetter;
}

/** Ids the student answered incorrectly (unanswered ids excluded). */
export function practiceWrongIds(
  questions: readonly PracticeAnswerKey[],
  answers: Readonly<Record<string, PracticeLetter>>,
): string[] {
  return questions
    .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctLetter)
    .map((q) => q.id);
}

/** Answers with the wrong ones cleared; correct answers stay locked. */
export function practiceRetryWrongAnswers(
  questions: readonly PracticeAnswerKey[],
  answers: Readonly<Record<string, PracticeLetter>>,
): Record<string, PracticeLetter> {
  const wrong = new Set(practiceWrongIds(questions, answers));
  const next: Record<string, PracticeLetter> = {};
  for (const [id, letter] of Object.entries(answers)) {
    if (!wrong.has(id)) next[id] = letter;
  }
  return next;
}
