// Eduvelto — English Course Learning Completion Certificate (Day 3, 1 Dec 2026).
//
// NEVER an "Official Certificate": this is an UNOFFICIAL learning
// completion certificate issued by Eduvelto. The page and the
// certificate itself both say so plainly.
//
// Issued ONLY when: all 12 lessons of the level are marked read
// AND the best exam attempt is >= 70%. Retakes are allowed —
// best and latest attempts are kept separately (see
// englishExamAttempts.ts). One certificate per learner per level:
// the Firestore doc id is `<uid>_<levelId>`, the displayed ID is
// EV-ENG1-XXXXXX / EV-ENG2-XXXXXX (deterministic from uid+level,
// so re-issuing returns the same record).

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { EnglishExamAttempt } from './englishExamAttempts';
import { bestEnglishAttempt } from './englishExamAttempts';
import { readProgress } from './progress';
import type { EnglishCourseLevelId } from './englishExamAttempts';

export const ENGLISH_CERTIFICATE_PASS_PERCENT = 70;
export const ENGLISH_CERTIFICATE_LESSONS_REQUIRED = 12;

/** Display ID, e.g. EV-ENG1-A3F9K2. Deterministic: same learner +
 *  same level always yields the same ID. */
export function buildEnglishCertificateId(
  uid: string,
  levelId: EnglishCourseLevelId,
): string {
  const levelDigit = levelId === 'level-1' ? '1' : '2';
  const seed = `${uid}:${levelId}`;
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
  return `EV-ENG${levelDigit}-${suffix}`;
}

export interface EnglishCertificateRecord {
  certificateId: string;
  userId: string;
  courseId: 'english';
  levelId: EnglishCourseLevelId;
  /** The exam attempt this certificate is bound to (rules re-check it). */
  attemptId: string;
  recipientName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  issuedAt: { seconds: number; nanoseconds: number } | null;
  verifyUrl: string;
}

export interface EnglishCertificateEligibility {
  lessonsDone: number;
  lessonsRequired: number;
  bestPercentage: number | null;
  bestAttempt: EnglishExamAttempt | null;
  eligible: boolean;
  missing: string[];
}

/** Pure check: lessons read + best attempt >= 70%. */
export function computeEnglishCertificateEligibility(
  lessonsRead: string[],
  attempts: EnglishExamAttempt[],
): EnglishCertificateEligibility {
  const best = bestEnglishAttempt(attempts);
  const bestPercentage = best ? best.percentage : null;
  const missing: string[] = [];
  if (lessonsRead.length < ENGLISH_CERTIFICATE_LESSONS_REQUIRED) {
    missing.push(
      `${ENGLISH_CERTIFICATE_LESSONS_REQUIRED - lessonsRead.length}টি পাঠ এখনো শেষ হয়নি।`,
    );
  }
  if (bestPercentage === null) {
    missing.push('চূড়ান্ত পরীক্ষা এখনো দেওয়া হয়নি।');
  } else if (bestPercentage < ENGLISH_CERTIFICATE_PASS_PERCENT) {
    missing.push(
      `পরীক্ষায় ${ENGLISH_CERTIFICATE_PASS_PERCENT}% নম্বর প্রয়োজন — সেরা ফলাফল ${bestPercentage}%। আবার পরীক্ষা দিন।`,
    );
  }
  return {
    lessonsDone: lessonsRead.length,
    lessonsRequired: ENGLISH_CERTIFICATE_LESSONS_REQUIRED,
    bestPercentage,
    bestAttempt: best,
    eligible: missing.length === 0,
    missing,
  };
}

/** Live eligibility: reads progress + attempts for this learner. */
export async function checkEnglishCertificateEligibility(
  uid: string,
  levelId: EnglishCourseLevelId,
): Promise<EnglishCertificateEligibility> {
  const { listEnglishExamAttempts } = await import('./englishExamAttempts');
  const progress = await readProgress(uid, `english-course-${levelId}`);
  const attempts = await listEnglishExamAttempts(uid, levelId);
  return computeEnglishCertificateEligibility(
    progress?.lessonsRead ?? [],
    attempts,
  );
}

/** Issue (or return the existing) certificate. Caller must have
 *  checked eligibility first; the Firestore rules re-check it. */
export async function issueEnglishCertificate(args: {
  uid: string;
  levelId: EnglishCourseLevelId;
  recipientName: string;
  bestAttempt: EnglishExamAttempt;
}): Promise<EnglishCertificateRecord> {
  const { uid, levelId, recipientName, bestAttempt } = args;
  if (!db) throw new Error('not-configured');
  const firestore = db;
  const docId = `${uid}_${levelId}`;
  const ref = doc(firestore, 'certificates', docId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return existing.data() as EnglishCertificateRecord;
  }
  const certificateId = buildEnglishCertificateId(uid, levelId);
  const record: Omit<EnglishCertificateRecord, 'issuedAt'> & {
    issuedAt: ReturnType<typeof serverTimestamp>;
  } = {
    certificateId,
    userId: uid,
    courseId: 'english',
    levelId,
    attemptId: bestAttempt.id,
    recipientName,
    score: bestAttempt.score,
    totalQuestions: bestAttempt.totalQuestions,
    percentage: bestAttempt.percentage,
    issuedAt: serverTimestamp(),
    verifyUrl: `https://eduvelto.com/english-course/certificate`,
  };
  await setDoc(ref, record);
  const saved = await getDoc(ref);
  return saved.data() as EnglishCertificateRecord;
}

/** The learner's own certificate record, if issued. */
export async function getEnglishCertificate(
  uid: string,
  levelId: EnglishCourseLevelId,
): Promise<EnglishCertificateRecord | null> {
  if (!db) return null;
  const ref = doc(db, 'certificates', `${uid}_${levelId}`);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as EnglishCertificateRecord) : null;
}

/** The plain-language unofficial line shown on the certificate
 *  page AND on the certificate itself. */
export const ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_BN =
  'এটি Eduvelto-র দেওয়া একটি অনানুষ্ঠানিক শিক্ষা-সমাপনী সার্টিফিকেট — এটি কোনো সরকারি বা প্রাতিষ্ঠানিক (অফিসিয়াল) সার্টিফিকেট নয়।';
export const ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_EN =
  'This is an unofficial learning completion certificate issued by Eduvelto — it is not an official or academic certificate.';
