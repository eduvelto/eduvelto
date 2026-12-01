// Eduvelto — English Course exam attempts (Day 3, 1 Dec 2026).
//
// Stores a learner's English Course exam attempts in Firestore at
// users/{uid}/examAttempts/{attemptId} (rules: create-only, exact
// keys, score <= total, percentage math, passed >= 60%,
// certificateEligible >= 70% — the server rules re-check every
// field, so a client can never write a fake score).
// Guests (not signed in) never call this — the exam page shows
// their result unstored and labels it honestly.

import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

export type EnglishCourseLevelId = 'level-1' | 'level-2';

export interface EnglishExamAttempt {
  id: string;
  userId: string;
  courseId: 'english';
  levelId: EnglishCourseLevelId;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  certificateEligible: boolean;
  /** Firestore server timestamp (may be null until the write lands). */
  attemptedAt: { seconds: number; nanoseconds: number } | null;
  attemptNumber: number;
}

/** Pass mark is 60% (12/20); certificate needs 70% (14/20). */
export function englishExamDerived(
  score: number,
  totalQuestions: number,
): { percentage: number; passed: boolean; certificateEligible: boolean } {
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  return {
    percentage,
    passed: percentage >= 60,
    // 70% — the same as ENGLISH_EXAM_CERTIFICATE_MARK (14/20).
    certificateEligible: percentage >= 70,
  };
}

/** Save one attempt. Returns the new doc id. Never called for guests. */
export async function submitEnglishExamAttempt(args: {
  uid: string;
  levelId: EnglishCourseLevelId;
  score: number;
  totalQuestions: number;
}): Promise<string> {
  const { uid, levelId, score, totalQuestions } = args;
  const derived = englishExamDerived(score, totalQuestions);
  if (!db) throw new Error('not-configured');
  const firestore = db;
  const attemptsRef = collection(firestore, 'users', uid, 'examAttempts');
  const existing = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'english'),
      where('levelId', '==', levelId),
      orderBy('attemptedAt', 'desc'),
      limit(1),
    ),
  );
  const prevNumber = existing.docs[0]?.data()?.attemptNumber;
  const attemptNumber =
    typeof prevNumber === 'number' && prevNumber >= 1 ? prevNumber + 1 : 1;
  const ref = await addDoc(attemptsRef, {
    userId: uid,
    courseId: 'english',
    levelId,
    score,
    totalQuestions,
    percentage: derived.percentage,
    passed: derived.passed,
    certificateEligible: derived.certificateEligible,
    attemptedAt: serverTimestamp(),
    attemptNumber,
  });
  return ref.id;
}

/** All attempts for one level, newest first. */
export async function listEnglishExamAttempts(
  uid: string,
  levelId: EnglishCourseLevelId,
): Promise<EnglishExamAttempt[]> {
  if (!db) return [];
  const attemptsRef = collection(db, 'users', uid, 'examAttempts');
  const snap = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'english'),
      where('levelId', '==', levelId),
      orderBy('attemptedAt', 'desc'),
    ),
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId,
      courseId: data.courseId,
      levelId: data.levelId,
      score: data.score,
      totalQuestions: data.totalQuestions,
      percentage: data.percentage,
      passed: data.passed,
      certificateEligible: data.certificateEligible,
      attemptedAt: data.attemptedAt ?? null,
      attemptNumber: data.attemptNumber,
    } as EnglishExamAttempt;
  });
}

export function bestEnglishAttempt(
  attempts: EnglishExamAttempt[],
): EnglishExamAttempt | null {
  if (attempts.length === 0) return null;
  return attempts.reduce((best, cur) =>
    cur.percentage > best.percentage ? cur : best,
  );
}

export function latestEnglishAttempt(
  attempts: EnglishExamAttempt[],
): EnglishExamAttempt | null {
  return attempts[0] ?? null;
}
