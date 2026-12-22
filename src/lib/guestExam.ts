// Eduvelto — guest free model test / quiz (owner order 22 Dec 2026:
// "login chara free model test/quiz dite hobe" — supersedes the
// 22 Nov 2026 no-guest-exam rule for FREE practice/model tests).
//
// WHAT A GUEST CAN TAKE TODAY, client-side, with no Firestore read:
//   - BCS syllabus section model tests (/jobs/syllabus-mock/bcs):
//     timed, official pace, negative marking −0.50 (verified BCS
//     pattern), instant result + per-question explanation.
//   - (Chapter-wise academic practice was unrouted 22 Dec 2026
//     with the class pages — /learn/practice redirects to
//     admissions — so it is NOT offered here; AcademicPracticePage
//     itself is guest-open if it is ever re-routed.)
//   - Free quiz (/free-quiz): timed, instant result + explanation
//     where the bank carries one; no negative marking.
//   - Job / admission practice questions (/jobs/practice-drafts,
//     /admissions/practice-drafts): answer + explanation per
//     question, no timer, no negative marking.
//
// WHAT STILL NEEDS LOGIN — and why it is NOT a client choice:
// the Firestore-backed exams (quizzes, jobQuestionBundles +
// jobQuestionKeys, mock bundles) are signed-in-only in
// firestore.rules (quizzes read: contentRead && signedIn;
// jobQuestionBundles read: signedIn && published;
// jobQuestionKeys: signedIn + receipt/practice). A guest browser
// literally cannot read those questions or keys, and the rules
// are owner-only to change. Signed-in students keep the saved
// flow exactly as before (attempt/session/progress in Firestore).
// Guest results are shown instantly on the page and are NOT saved
// to an account — the UI must say so, never promise progress.
//
// SECURITY NOTE (reported, not hidden): the static pools above
// ship correctLetter + explanation in the client bundle / public
// JSON chunks, so a determined visitor can read answers before
// answering. That was already true before this change (the pools
// powered the public free quiz / practice-drafts pages); guest
// scores are therefore practice scores only, never verified.

export interface GuestExamOption {
  id: 'bcs-model' | 'free-quiz' | 'job-practice' | 'admission-practice';
  /** Route WITHOUT the language prefix — LangLink adds it. */
  to: string;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  /** Per-wrong-answer deduction of that exam's pattern (0 = none). */
  negativeMarking: number;
}

export const GUEST_EXAM_OPTIONS: readonly GuestExamOption[] = [
  {
    id: 'bcs-model',
    to: '/jobs/syllabus-mock/bcs',
    titleBn: 'বিসিএস মডেল টেস্ট (লগইন ছাড়া)',
    titleEn: 'BCS model test (no login)',
    bodyBn: 'সময়ভিত্তিক মডেল টেস্ট — ভুল উত্তরে −০.৫০ নম্বর কাটা যাবে (বিসিএসের ধরন অনুযায়ী)। জমা দিলেই ফলাফল ও প্রতিটি প্রশ্নের ব্যাখ্যা দেখতে পাবেন।',
    bodyEn: 'Timed model test — −0.50 per wrong answer (the BCS pattern). Submit to see your result and an explanation for every question.',
    negativeMarking: 0.5,
  },
  {
    id: 'free-quiz',
    to: '/free-quiz',
    titleBn: 'ফ্রি কুইজ (লগইন ছাড়া)',
    titleEn: 'Free quiz (no login)',
    bodyBn: 'সময়ভিত্তিক ছোট কুইজ — সাথে সাথে ফলাফল ও ব্যাখ্যা। ভুল উত্তরে নম্বর কাটা যাবে না।',
    bodyEn: 'A short timed quiz — instant result and explanations. Wrong answers lose no marks.',
    negativeMarking: 0,
  },
  {
    id: 'job-practice',
    to: '/jobs/practice-drafts',
    titleBn: 'চাকরির অনুশীলন প্রশ্ন (লগইন ছাড়া)',
    titleEn: 'Job practice questions (no login)',
    bodyBn: 'বিসিএস, ব্যাংক, প্রাইমারি, এনটিআরসিএসহ চাকরির অনুশীলন প্রশ্ন — প্রতিটি প্রশ্নে উত্তর ও ব্যাখ্যা দেখে নিজে যাচাই করুন।',
    bodyEn: 'Job practice questions (BCS, Bank, Primary, NTRCA and more) — check yourself with the answer and explanation on every question.',
    negativeMarking: 0,
  },
  {
    id: 'admission-practice',
    to: '/admissions/practice-drafts',
    titleBn: 'ভর্তি অনুশীলন প্রশ্ন (লগইন ছাড়া)',
    titleEn: 'Admission practice questions (no login)',
    bodyBn: 'বিশ্ববিদ্যালয় ভর্তির অনুশীলন প্রশ্ন — প্রতিটি প্রশ্নে উত্তর ও ব্যাখ্যা দেখে নিজে যাচাই করুন।',
    bodyEn: 'University admission practice questions — check yourself with the answer and explanation on every question.',
    negativeMarking: 0,
  },
];

export interface GuestExamScore {
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  negativeMarking: number;
  /** Marks deducted for wrong answers (wrong × negativeMarking). */
  deduction: number;
  /** correct − deduction (may be fractional, never below the raw value). */
  score: number;
  percentage: number;
}

function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

/**
 * Score a guest attempt (pure). 1 mark per correct answer, the
 * pattern's negative marking per wrong answer, 0 for unanswered —
 * the same arithmetic as scoreGeneralMock / the syllabus mock.
 * Throws on impossible inputs instead of guessing a score.
 */
export function scoreGuestExam(input: {
  correct: number;
  wrong: number;
  unanswered: number;
  negativeMarking: number;
}): GuestExamScore {
  const { correct, wrong, unanswered, negativeMarking } = input;
  for (const [name, v] of [
    ['correct', correct],
    ['wrong', wrong],
    ['unanswered', unanswered],
  ] as const) {
    if (!Number.isInteger(v) || v < 0) {
      throw new Error(`scoreGuestExam: ${name} must be a non-negative integer`);
    }
  }
  if (!Number.isFinite(negativeMarking) || negativeMarking < 0 || negativeMarking > 1) {
    throw new Error('scoreGuestExam: negativeMarking must be between 0 and 1');
  }
  const total = correct + wrong + unanswered;
  const deduction = round2(wrong * negativeMarking);
  const score = round2(correct - deduction);
  return {
    correct,
    wrong,
    unanswered,
    total,
    negativeMarking,
    deduction,
    score,
    percentage: total > 0 ? round2((score / total) * 100) : 0,
  };
}
