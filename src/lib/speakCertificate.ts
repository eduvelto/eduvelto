// Eduvelto — Eduvelto Speak course-completion certificate (2 Dec 2026,
// owner order "spoken a eduvalto official cartificate dibo").
//
// This IS Eduvelto's official course-completion certificate for
// Speak — the platform's own certificate, issued by Eduvelto on
// finishing a Speak unit. It is NOT a government or academic
// credential, and the page and the certificate itself both say so
// plainly (contrast the Academy's Learning Completion Certificate,
// which is explicitly UNOFFICIAL).
//
// Issued ONLY when: all lessons of the unit are marked complete
// (in the learner's `progress` doc, subject `english-course-speak`)
// AND the best final-test attempt is >= 70%. Retakes are allowed —
// best and latest attempts are kept separately (see speakExam.ts).
// One certificate per learner per unit: the Firestore doc id is
// `<uid>_<unitId>`, the displayed ID is EV-SPK-XXXXXX
// (deterministic from uid+unit, so re-issuing returns the same
// record). Signed-in learners only; guests never get a record.

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { SPEAK_UNITS } from './speakCourse';
import { readProgress } from './progress';
import {
  bestSpeakAttempt,
  listSpeakExamAttempts,
  type SpeakExamAttempt,
  type SpeakUnitId,
} from './speakExam';

export const SPEAK_CERTIFICATE_PASS_PERCENT = 70;

/** Lesson ids of a unit — the certificate requires all of them. */
export function speakUnitLessonIds(unitId: SpeakUnitId): string[] {
  const unit = SPEAK_UNITS.find((u) => u.id === unitId);
  return unit ? unit.lessons.map((l) => l.id) : [];
}

/** Display ID, e.g. EV-SPK-A3F9K2. Deterministic: same learner +
 *  same unit always yields the same ID. */
export function buildSpeakCertificateId(
  uid: string,
  unitId: SpeakUnitId,
): string {
  const seed = `${uid}:speak:${unitId}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  let value = hash;
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[value % alphabet.length];
    value = Math.floor(value / alphabet.length) || (hash + 7);
  }
  return `EV-SPK-${suffix}`;
}

export interface SpeakCertificateRecord {
  certificateId: string;
  userId: string;
  courseId: 'speak';
  levelId: SpeakUnitId;
  /** The exam attempt this certificate is bound to (rules re-check it). */
  attemptId: string;
  recipientName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  issuedAt: { seconds: number; nanoseconds: number } | null;
  verifyUrl: string;
}

export interface SpeakCertificateEligibility {
  lessonsDone: number;
  lessonsRequired: number;
  bestPercentage: number | null;
  bestAttempt: SpeakExamAttempt | null;
  eligible: boolean;
  missing: string[];
}

/** Pure check: lessons done + best attempt >= 70%. */
export function computeSpeakCertificateEligibility(
  lessonsRead: string[],
  attempts: SpeakExamAttempt[],
  unitId: SpeakUnitId,
): SpeakCertificateEligibility {
  const required = speakUnitLessonIds(unitId);
  const best = bestSpeakAttempt(attempts);
  const bestPercentage = best ? best.percentage : null;
  const missing: string[] = [];
  const done = required.filter((id) => lessonsRead.includes(id)).length;
  if (done < required.length) {
    missing.push(
      `${required.length - done}টি পাঠ এখনো শেষ হয়নি।`,
    );
  }
  if (bestPercentage === null) {
    missing.push('চূড়ান্ত পরীক্ষা এখনো দেওয়া হয়নি।');
  } else if (bestPercentage < SPEAK_CERTIFICATE_PASS_PERCENT) {
    missing.push(
      `পরীক্ষায় ${SPEAK_CERTIFICATE_PASS_PERCENT}% নম্বর প্রয়োজন — সেরা ফলাফল ${bestPercentage}%। আবার পরীক্ষা দিন।`,
    );
  }
  return {
    lessonsDone: done,
    lessonsRequired: required.length,
    bestPercentage,
    bestAttempt: best,
    eligible: missing.length === 0,
    missing,
  };
}

/** Live eligibility: reads progress + attempts for this learner. */
export async function checkSpeakCertificateEligibility(
  uid: string,
  unitId: SpeakUnitId,
): Promise<SpeakCertificateEligibility> {
  const progress = await readProgress(uid, 'english-course-speak');
  const attempts = await listSpeakExamAttempts(uid, unitId);
  return computeSpeakCertificateEligibility(
    progress?.lessonsRead ?? [],
    attempts,
    unitId,
  );
}

/** Issue (or return the existing) certificate. Caller must have
 *  checked eligibility first; the Firestore rules re-check it. */
export async function issueSpeakCertificate(args: {
  uid: string;
  unitId: SpeakUnitId;
  recipientName: string;
  bestAttempt: SpeakExamAttempt;
}): Promise<SpeakCertificateRecord> {
  const { uid, unitId, recipientName, bestAttempt } = args;
  if (!db) throw new Error('not-configured');
  const firestore = db;
  const docId = `${uid}_${unitId}`;
  const ref = doc(firestore, 'certificates', docId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return existing.data() as SpeakCertificateRecord;
  }
  const certificateId = buildSpeakCertificateId(uid, unitId);
  const record: Omit<SpeakCertificateRecord, 'issuedAt'> & {
    issuedAt: ReturnType<typeof serverTimestamp>;
  } = {
    certificateId,
    userId: uid,
    courseId: 'speak',
    levelId: unitId,
    attemptId: bestAttempt.id,
    recipientName,
    score: bestAttempt.score,
    totalQuestions: bestAttempt.totalQuestions,
    percentage: bestAttempt.percentage,
    issuedAt: serverTimestamp(),
    verifyUrl: 'https://eduvelto.com/english-course/speak/certificate',
  };
  await setDoc(ref, record);
  const saved = await getDoc(ref);
  return saved.data() as SpeakCertificateRecord;
}

/** The learner's own certificate record, if issued. */
export async function getSpeakCertificate(
  uid: string,
  unitId: SpeakUnitId,
): Promise<SpeakCertificateRecord | null> {
  if (!db) return null;
  const ref = doc(db, 'certificates', `${uid}_${unitId}`);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as SpeakCertificateRecord) : null;
}

/** The plain-language official line shown on the certificate
 *  page AND on the certificate itself: Eduvelto's own official
 *  course-completion certificate — never a government or
 *  academic credential. */
export const SPEAK_CERTIFICATE_OFFICIAL_LINE_BN =
  'এটি Eduvelto-র দেওয়া একটি অফিসিয়াল কোর্স-সমাপনী সার্টিফিকেট — এটি কোনো সরকারি বা প্রাতিষ্ঠানিক (একাডেমিক) সার্টিফিকেট নয়।';
export const SPEAK_CERTIFICATE_OFFICIAL_LINE_EN =
  'This is an official course-completion certificate issued by Eduvelto — it is not a government or academic credential.';
