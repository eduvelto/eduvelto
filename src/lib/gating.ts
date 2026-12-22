// Eduvelto — auth gating for exams + reading.
//
// GUEST EXAMS (owner order 22 Dec 2026, superseding the 22 Nov 2026
// no-guest-exam rule): a signed-out visitor CAN take free model
// tests / quizzes without login — see src/lib/guestExam.ts for the
// runnable guest tests (static pools, instant result, negative
// marking per pattern, per-question explanations). What still
// needs login is only what firestore.rules makes signed-in-only
// (quizzes, job bundles/keys, saved attempts/results/progress);
// the rules are owner-only to change, so pages offer the guest
// tests (GuestFreeExamCard) instead of a dead-end wall, and login
// is presented as saving progress — never as the only way to test.
//
// THE OLD GUEST RULE (22 Nov 2026, kept for the reading parts):
//   1. (SUPERSEDED for free tests, see above.)
//   2. READING IS LIMITED for guests. Guests may see titles,
//      descriptions and book info, and ONE preview chapter/lesson per
//      book. Every other chapter/lesson requires login (same wall).
//      DECISION (recorded, owner can correct): the preview chapter is
//      the FIRST chapter of each book (the loader marks it
//      `isPreview: true`; see scripts/load-library-content.mjs).
//      Guests see ONLY the preview chapter in a book's chapter list —
//      other chapter titles are not shown to signed-out browsers.
//      A stricter reading was chosen deliberately: the alternative
//      (show every title with a lock) would still be honest, but the
//      brief's rules-level instruction is "chapter/lesson content
//      readable by authenticated users, EXCEPT chapters flagged
//      isPreview: true (public)" — so non-preview chapters are not
//      readable at all for guests, list included.
//   3. Books + directory metadata stay public (titles, descriptions,
//      book info) — guests browse the library and see what exists.
//   4. The academic saved-exam LIST stays login-gated for guests —
//      a rules consequence: quizzes read requires signedIn() in
//      firestore.rules (owner-only to change). Guests take the
//      free tests in guestExam.ts instead. (Job exam metadata
//      stays public: jobExams docs carry no questions.)
//
// ENFORCEMENT IS TWO LAYERS, and the rules are the real one:
//   - firestore.rules denies the reads (quizzes: signed-in only;
//     chapters/lessons: signed-in, or Published + isPreview for guests).
//   - the pages check auth BEFORE fetching, so a signed-out browser
//     never even asks for the content (no fetch-then-hide).
// A denied read must render the wall, never a generic error —
// isPermissionDeniedError() tells the pages which is which.
//
// This module is PURE (no Firebase imports) so it is unit-testable
// without an emulator (src/lib/gating.test.ts).

export type LoginWallKind = 'exam' | 'result' | 'chapter' | 'lesson' | 'practice';

export interface LoginWallCopy {
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
}

/** The wall copy, Bangla-first. One source so every exam/reading wall says the same thing. */
export function loginWallCopy(kind: LoginWallKind): LoginWallCopy {
  switch (kind) {
    case 'exam':
      return {
        titleBn: 'অগ্রগতি সংরক্ষণ করতে লগইন করুন',
        titleEn: 'Sign in to save your progress',
        bodyBn: 'লগইন ছাড়াই ফ্রি মডেল টেস্ট ও কুইজ দেওয়া যায় — সাথে সাথে ফলাফল ও ব্যাখ্যাসহ। এই সংরক্ষিত পরীক্ষাটি দিতে ও অগ্রগতি অ্যাকাউন্টে রাখতে লগইন করুন।',
        bodyEn: 'Free model tests and quizzes can be taken without signing in — with an instant result and explanations. Sign in to take this saved exam and keep your progress in your account.',
      };
    case 'result':
      return {
        titleBn: 'ফলাফল দেখতে লগইন করুন',
        titleEn: 'Sign in to see the result',
        bodyBn: 'আপনার পরীক্ষার ফলাফল দেখতে লগইন করুন।',
        bodyEn: 'Sign in to see your exam result.',
      };
    case 'practice':
      return {
        titleBn: 'অগ্রগতি সংরক্ষণ করতে লগইন করুন',
        titleEn: 'Sign in to save your progress',
        bodyBn: 'লগইন ছাড়াই অধ্যায়ভিত্তিক অনুশীলন ও কুইজ দেওয়া যায় — উত্তর দিলেই সঠিক উত্তর ও ব্যাখ্যা দেখতে পাবেন। অগ্রগতি অ্যাকাউন্টে সংরক্ষণ করতে লগইন করুন।',
        bodyEn: 'Chapter practice and quizzes can be taken without signing in — the correct answer and explanation appear as soon as you answer. Sign in to save your progress to your account.',
      };
    case 'chapter':
    case 'lesson':
      return {
        titleBn: 'এই পাঠটি পড়তে লগইন করুন',
        titleEn: 'Sign in to read this lesson',
        bodyBn: 'এই পাঠটি পড়তে হলে লগইন বা রেজিস্ট্রেশন করতে হবে। প্রতিটি বইয়ের প্রথম পাঠটি অতিথি হিসেবে পড়া যায়।',
        bodyEn: 'You need to sign in or register to read this lesson. The first lesson of each book can be read as a guest.',
      };
  }
}

/** Strict preview check: only an explicit `isPreview === true` counts.
 * A missing field (every live chapter/lesson today) is NOT a preview —
 * live data gains previews only when the loader re-runs with the
 * isPreview marking (separate owner approval). */
export function isPreviewDoc(data: { isPreview?: unknown } | null | undefined): boolean {
  return data != null && data.isPreview === true;
}

/** A guest may read a chapter only when it is the book's preview chapter. */
export function canGuestReadChapter(chapter: { isPreview?: unknown } | null | undefined): boolean {
  return isPreviewDoc(chapter);
}

/** A guest may read a lesson only when it belongs to a preview chapter
 * (lesson id == chapter id in the loader's model, and the loader marks
 * both docs with the same isPreview value). */
export function canGuestReadLesson(lesson: { isPreview?: unknown } | null | undefined): boolean {
  return isPreviewDoc(lesson);
}

/** True when a Firestore failure is a rules denial (code
 * 'permission-denied'). Pages use this to show the login wall instead
 * of a generic load error when a signed-out visitor hits gated content. */
export function isPermissionDeniedError(e: unknown): boolean {
  return (
    typeof e === 'object' &&
    e !== null &&
    'code' in e &&
    (e as { code?: unknown }).code === 'permission-denied'
  );
}
