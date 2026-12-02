// Eduvelto Speak — final test (2 Dec 2026, Spoken certificate).
//
// The final test for one Speak unit: 20 MCQs, built ONLY from the
// unit's own lesson exercises — the same knowledge the learner
// already practised, converted to MCQ form exactly like the
// mistake-review converter (exerciseToMockQuestion in
// speakCourse.ts). Speaking exercises are never scored (they are
// self-assessed, no score exists), so they are excluded; every
// other kind converts: mcq as-is, fill (blank + options), listen
// (Bangla meaning → the English sentence), match (one pair's
// Bangla meaning), order (the correct word order).
//
// Questions are picked round-robin across the unit's lessons so
// the test covers the whole unit evenly (Greetings: 7 + 7 + 6),
// in a fixed order — the same fixed-order property as the
// Academy's 20-question final. Pass mark is 60% (12/20);
// 70% (14/20) makes the learner eligible for the Spoken
// certificate (see speakCertificate.ts).
//
// Results are STORED for signed-in learners in
// users/{uid}/examAttempts (create-only, rules-validated — the
// same collection and the same 20-question shape as the English
// Course attempts, courseId 'speak'). Guests see the same result
// unstored, labelled honestly.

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
import {
  SPEAK_UNITS,
  joinTiles,
  type ListenExercise,
  type SpeakExercise,
} from './speakCourse';

/** Speak unit ids with a final test. Later units extend this union. */
export type SpeakUnitId =
  | 'greetings'
  | 'introducing-yourself'
  | 'numbers-time-days'
  | 'my-family-my-home'
  | 'daily-routine'
  | 'simple-present'
  | 'simple-past'
  | 'asking-questions';

export const SPEAK_FINAL_TOTAL = 20;
export const SPEAK_FINAL_PASS_MARK = 12; // 60%
export const SPEAK_FINAL_CERTIFICATE_MARK = 14; // 70%

export interface SpeakFinalQuestion {
  id: string;
  /** The question as written (Bangla for most; listen questions carry the English sentence in the prompt). */
  question: string;
  options: string[];
  answerIndex: number;
  explanationBn: string;
  explanationEn: string;
  /** Which lesson this question comes from. */
  lessonId: string;
}

function listenDistractors(ex: ListenExercise): string[] {
  const pool = SPEAK_UNITS.flatMap((u) =>
    u.lessons.flatMap((l) =>
      l.exercises
        .filter((e): e is ListenExercise => e.kind === 'listen')
        .map((e) => e.text),
    ),
  ).filter((t) => t !== ex.text);
  const out: string[] = [];
  for (const t of pool) {
    if (out.length >= 2) break;
    if (!out.includes(t)) out.push(t);
  }
  for (const fb of ['Hello, Rina. How are you?', 'Good morning, Karim!']) {
    if (out.length >= 2) break;
    if (fb !== ex.text && !out.includes(fb)) out.push(fb);
  }
  return out;
}

/** Convert one scorable exercise to a final-test question, or null
 *  for speaking exercises (self-assessed, never scored). */
export function speakExerciseToFinalQuestion(
  ex: SpeakExercise,
  lessonId: string,
): SpeakFinalQuestion | null {
  switch (ex.kind) {
    case 'mcq':
      return {
        id: `final-${ex.id}`,
        question: ex.question,
        options: [...ex.options],
        answerIndex: ex.answerIndex,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    case 'fill':
      return {
        id: `final-${ex.id}`,
        question: ex.sentence,
        options: [...ex.options],
        answerIndex: ex.answerIndex,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    case 'listen': {
      // Same conversion as review: the audio is not replayed in
      // the test, so the Bangla meaning is the prompt and the
      // English sentence is the answer.
      const distractors = listenDistractors(ex);
      return {
        id: `final-${ex.id}`,
        question: `“${ex.textBn}” — ইংরেজিতে কোন বাক্যটি?`,
        options: [ex.text, ...distractors],
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    }
    case 'match': {
      const target = ex.pairs[0];
      if (!target) return null;
      const others = ex.pairs
        .filter((p) => p.en !== target.en)
        .map((p) => p.bn);
      return {
        id: `final-${ex.id}`,
        question: `“${target.en}”-এর বাংলা কী?`,
        options: [target.bn, ...others.slice(0, 3)],
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    }
    case 'order': {
      const correct = joinTiles(ex.answerTiles);
      const candidates = [
        joinTiles([...ex.tiles].reverse()),
        joinTiles([...ex.tiles].sort()),
        joinTiles([ex.tiles[ex.tiles.length - 1], ...ex.tiles.slice(0, -1)]),
      ];
      const options = [correct];
      for (const c of candidates) {
        if (c !== correct && !options.includes(c)) options.push(c);
        if (options.length >= 4) break;
      }
      return {
        id: `final-${ex.id}`,
        question: `সঠিক ক্রমটি কোনটি? (${ex.tiles.join(' / ')})`,
        options,
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    }
    case 'speak':
      return null;
    default:
      return null;
  }
}

/**
 * The 20 final-test questions for a unit, round-robin across its
 * lessons (lesson order, then exercise order within the lesson).
 * Returns [] for an unknown unit. Deterministic — the same unit
 * always yields the same 20 questions in the same order.
 */
export function buildSpeakFinalQuestions(
  unitId: string,
): SpeakFinalQuestion[] {
  const unit = SPEAK_UNITS.find((u) => u.id === unitId);
  if (!unit) return [];
  const perLesson = unit.lessons.map((lesson) =>
    lesson.exercises
      .map((ex) => speakExerciseToFinalQuestion(ex, lesson.id))
      .filter((q): q is SpeakFinalQuestion => q !== null),
  );
  const out: SpeakFinalQuestion[] = [];
  let round = 0;
  while (out.length < SPEAK_FINAL_TOTAL) {
    let added = false;
    for (const list of perLesson) {
      if (out.length >= SPEAK_FINAL_TOTAL) break;
      if (round < list.length) {
        out.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return out;
}

export interface SpeakExamAttempt {
  id: string;
  userId: string;
  courseId: 'speak';
  levelId: SpeakUnitId;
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
export function speakExamDerived(
  score: number,
  totalQuestions: number,
): { percentage: number; passed: boolean; certificateEligible: boolean } {
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  return {
    percentage,
    passed: percentage >= 60,
    certificateEligible: percentage >= 70,
  };
}

/** Save one attempt. Returns the new doc id. Never called for guests. */
export async function submitSpeakExamAttempt(args: {
  uid: string;
  unitId: SpeakUnitId;
  score: number;
  totalQuestions: number;
}): Promise<string> {
  const { uid, unitId, score, totalQuestions } = args;
  const derived = speakExamDerived(score, totalQuestions);
  if (!db) throw new Error('not-configured');
  const firestore = db;
  const attemptsRef = collection(firestore, 'users', uid, 'examAttempts');
  const existing = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'speak'),
      where('levelId', '==', unitId),
      orderBy('attemptedAt', 'desc'),
      limit(1),
    ),
  );
  const prevNumber = existing.docs[0]?.data()?.attemptNumber;
  const attemptNumber =
    typeof prevNumber === 'number' && prevNumber >= 1 ? prevNumber + 1 : 1;
  const ref = await addDoc(attemptsRef, {
    userId: uid,
    courseId: 'speak',
    levelId: unitId,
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

/** All attempts for one unit, newest first. */
export async function listSpeakExamAttempts(
  uid: string,
  unitId: SpeakUnitId,
): Promise<SpeakExamAttempt[]> {
  if (!db) return [];
  const attemptsRef = collection(db, 'users', uid, 'examAttempts');
  const snap = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'speak'),
      where('levelId', '==', unitId),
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
    } as SpeakExamAttempt;
  });
}

export function bestSpeakAttempt(
  attempts: SpeakExamAttempt[],
): SpeakExamAttempt | null {
  if (attempts.length === 0) return null;
  return attempts.reduce((best, cur) =>
    cur.percentage > best.percentage ? cur : best,
  );
}
