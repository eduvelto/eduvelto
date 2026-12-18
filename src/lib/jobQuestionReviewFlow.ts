// Eduvelto — Job MCQ review actions (Phase 3.5 batch 2).
//
// Approve / return / reject for jobQuestions sitting in
// 'Under Review', written ONLY with fields the existing
// firestore.rules moderator-update allow already permits
// (status, reviewStatus, reviewerId, verifiedBy, verifiedAt,
// rejectionReason, updatedAt) — no rules change, no new
// collection. The rules' second-eye + transition guards stay
// the authority: publish only from 'Under Review', verifiedBy
// must be the caller and never the author, reject needs a
// reason of 10+ chars, publish needs no duplicate candidates.
// This lib mirrors those guards client-side so the admin gets
// a clear message instead of a raw permission-denied.

import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export type JobReviewAction = 'approve' | 'return' | 'reject';

export interface JobReviewTarget {
  docId: string;
  authorId: string | null;
  duplicateCount: number;
  reviewStatus: string;
}

/** Why this action cannot run, or null when it can. Pure. */
export function jobReviewBlocker(
  action: JobReviewAction,
  target: JobReviewTarget,
  uid: string,
  note: string,
): string | null {
  if (!uid) return 'সাইন-ইন করা নেই।';
  if (target.reviewStatus !== 'Under Review') {
    return 'শুধু যাচাইয়ের অপেক্ষায় থাকা প্রশ্নে এই কাজ করা যায়।';
  }
  if (action === 'approve') {
    if (target.authorId && target.authorId === uid) {
      return 'নিজের লেখা প্রশ্ন নিজে অনুমোদন করা যায় না — অন্য যাচাইকারীকে দিন।';
    }
    if (target.duplicateCount > 0) {
      return 'ডুপ্লিকেট প্রার্থী অমীমাংসিত — আগে ডুপ্লিকেট পর্যালোচনা শেষ করুন।';
    }
  }
  if (action === 'reject' && note.trim().length < 10) {
    return 'প্রত্যাখ্যানের কারণ কমপক্ষে ১০ অক্ষরের হতে হবে।';
  }
  if (action === 'return' && note.trim().length < 10) {
    return 'ফেরত পাঠানোর কারণ কমপক্ষে ১০ অক্ষরের হতে হবে, যাতে লেখক বুঝতে পারেন কী ঠিক করতে হবে।';
  }
  return null;
}

/** The exact update payload per action (serverTimestamp markers
 *  are injected by the caller so this stays pure/testable). */
export function jobReviewPayload(
  action: JobReviewAction,
  uid: string,
  note: string,
  now: unknown,
): Record<string, unknown> {
  if (action === 'approve') {
    return {
      status: 'published',
      reviewStatus: 'Published',
      reviewerId: uid,
      verifiedBy: uid,
      verifiedAt: now,
      rejectionReason: null,
      updatedAt: now,
    };
  }
  if (action === 'return') {
    return {
      status: 'draft',
      reviewStatus: 'Not Started',
      reviewerId: uid,
      verifiedBy: null,
      rejectionReason: note.trim(),
      updatedAt: now,
    };
  }
  return {
    status: 'draft',
    reviewStatus: 'Rejected',
    reviewerId: uid,
    verifiedBy: null,
    verifiedAt: null,
    rejectionReason: note.trim(),
    updatedAt: now,
  };
}

/** Apply one review action. Throws with a Bangla message when
 *  blocked; Firestore/rules errors propagate unchanged. */
export async function applyJobQuestionReview(
  action: JobReviewAction,
  target: JobReviewTarget,
  uid: string,
  note: string,
): Promise<void> {
  const blocker = jobReviewBlocker(action, target, uid, note);
  if (blocker) throw new Error(blocker);
  if (!db) throw new Error('Firestore is not available.');
  await updateDoc(
    doc(db, 'jobQuestions', target.docId),
    jobReviewPayload(action, uid, note, serverTimestamp()),
  );
}
