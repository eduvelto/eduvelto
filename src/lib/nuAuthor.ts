// NU question-workbench role predicates, split from nuQuestionFlow.ts
// so the route guard in App.tsx does not drag the full NU question /
// syllabus data into the entry bundle (PageSpeed, 16 Dec 2026).
// nuQuestionFlow.ts re-exports these names; rules mirror them.

import type { UserProfile } from './profile';

export function isNuAdminProfile(profile: UserProfile | null | undefined): boolean {
  return profile?.role === 'owner' || profile?.role === 'admin';
}

/** A teacher counts as verified ONLY while verificationStatus is
 * 'verified' right now — the rules check the same current value
 * (§19.3.2 isVerifiedTeacher). */
export function isVerifiedTeacherProfile(profile: UserProfile | null | undefined): boolean {
  return profile?.role === 'teacher' && profile?.verificationStatus === 'verified';
}

/** Who may write a question: Owner, Admin, or a verified teacher. */
export function canAuthorNuQuestion(profile: UserProfile | null | undefined): boolean {
  return isNuAdminProfile(profile) || isVerifiedTeacherProfile(profile);
}

/** Who may review a question: Owner, Admin, or a verified teacher
 * who is NOT the question's author (§19.6.1 — no self-review). */
export function canReviewNuQuestion(
  profile: UserProfile | null | undefined,
  actorUid: string,
  authorUid: string,
): boolean {
  if (actorUid === authorUid) return false;
  return isNuAdminProfile(profile) || isVerifiedTeacherProfile(profile);
}

