// Eduvelto — Missing Word Submission System (Master Spec).
//
// A visitor whose word is not in the dictionary can submit it. A
// submission is a QUEUE item — reviewed, verified and approved by an
// admin (AdminDictionaryPage) BEFORE it can become an official entry.
// NOTHING submitted here ever appears as a dictionary entry on its
// own, and no submission is ever auto-published.
//
// Collections (Firestore rules must be added by the integrator — see
// dictionary-world/INTEGRATION-NOTE.md; until then writes fail with a
// permission error and the UI says so honestly):
//   - `dictionarySubmissions/{id}` — the queue.
//   - `dictionaryRevisions/{id}` — append-only review log (who decided
//     what, when, and why).
//
// No deletes anywhere in this module: rejected submissions stay in the
// queue with status 'rejected' (audit trail).

import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

/** Firestore not configured — callers show the honest reason instead of crashing. */
function requireDb(): NonNullable<typeof db> {
  if (!db) throw new Error('Firebase is not configured.');
  return db;
}

export type SubmissionStatus = 'pending' | 'under-review' | 'approved' | 'rejected';

export const SUBMISSION_STATUSES: readonly SubmissionStatus[] = [
  'pending',
  'under-review',
  'approved',
  'rejected',
];

export interface DictionarySubmission {
  id: string;
  /** The requested word, lowercase. */
  word: string;
  /** What the submitter thinks it means (their own words). */
  suggestedMeaning?: string;
  /** Optional example sentence from the submitter. */
  example?: string;
  /** Optional language the word is from (default 'en'). */
  language?: string;
  /** Submitter uid, or 'anonymous' for a signed-out visitor. */
  submitterUid: string;
  /** Optional display name the submitter gave. */
  submitterName?: string;
  status: SubmissionStatus;
  /** Admin note recorded at decision time. */
  reviewNote?: string;
  /** Uid of the admin who decided. */
  reviewedBy?: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface NewSubmission {
  word: string;
  suggestedMeaning?: string;
  example?: string;
  language?: string;
  submitterName?: string;
}

/** File a missing-word submission. Throws on validation or on a
 *  Firestore permission error — the page reports the honest reason. */
export async function submitMissingWord(
  input: NewSubmission,
  submitterUid: string,
): Promise<string> {
  const word = input.word.trim().toLowerCase();
  if (!word || word.length > 60) {
    throw new Error('A word of 1–60 characters is required.');
  }
  if (!/^[a-z][a-z '-]*$/.test(word)) {
    throw new Error('Please submit an English word (letters, spaces, hyphens only).');
  }
  const ref = await addDoc(collection(requireDb(), 'dictionarySubmissions'), {
    word,
    suggestedMeaning: input.suggestedMeaning?.trim() || null,
    example: input.example?.trim() || null,
    language: input.language?.trim() || 'en',
    submitterUid,
    submitterName: input.submitterName?.trim() || null,
    status: 'pending',
    reviewNote: null,
    reviewedBy: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/** List queue items for the admin review list (newest first). */
export async function listDictionarySubmissions(
  status: SubmissionStatus | 'all' = 'all',
  pageSize = 50,
): Promise<DictionarySubmission[]> {
  const constraints = [orderBy('createdAt', 'desc'), limit(pageSize)];
  const q =
    status === 'all'
      ? query(collection(requireDb(), 'dictionarySubmissions'), ...constraints)
      : query(
          collection(requireDb(), 'dictionarySubmissions'),
          where('status', '==', status),
          ...constraints,
        );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DictionarySubmission, 'id'>) }));
}

/** Decide a submission (approve / reject) + write the audit log entry.
 *  Approving does NOT create a dictionary entry by itself — it only
 *  marks the request approved; the entry itself is added by an admin
 *  through the admin editor (a deliberate human step). 'under-review'
 *  is NOT a decision — use markSubmissionUnderReview for that. */
export async function reviewDictionarySubmission(
  submissionId: string,
  status: Exclude<SubmissionStatus, 'pending' | 'under-review'>,
  reviewerUid: string,
  reviewNote?: string,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'dictionarySubmissions', submissionId), {
    status,
    reviewedBy: reviewerUid,
    reviewNote: reviewNote?.trim() || null,
    updatedAt: serverTimestamp(),
  });
  await addDoc(collection(requireDb(), 'dictionaryRevisions'), {
    kind: 'submission-review',
    submissionId,
    status,
    actorUid: reviewerUid,
    note: reviewNote?.trim() || null,
    createdAt: serverTimestamp(),
  });
}

/** Mark a submission as under review (non-final): an admin has picked
 *  it up, but no decision is made yet — reviewedBy / reviewNote stay
 *  unset until approve / reject. The state change is audit-logged. */
export async function markSubmissionUnderReview(
  submissionId: string,
  reviewerUid: string,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'dictionarySubmissions', submissionId), {
    status: 'under-review',
    updatedAt: serverTimestamp(),
  });
  await addDoc(collection(requireDb(), 'dictionaryRevisions'), {
    kind: 'submission-review',
    submissionId,
    status: 'under-review',
    actorUid: reviewerUid,
    note: null,
    createdAt: serverTimestamp(),
  });
}

/** Append a revision-log entry for an admin headword edit. */
export async function logDictionaryRevision(entry: {
  kind: 'entry-create' | 'entry-edit' | 'entry-verify' | 'submission-review';
  word: string;
  actorUid: string;
  note?: string;
  before?: string;
  after?: string;
}): Promise<void> {
  await addDoc(collection(requireDb(), 'dictionaryRevisions'), {
    ...entry,
    note: entry.note ?? null,
    before: entry.before ?? null,
    after: entry.after ?? null,
    createdAt: serverTimestamp(),
  });
}

export interface DictionaryRevision {
  id: string;
  kind: string;
  word?: string;
  submissionId?: string;
  status?: string;
  actorUid?: string;
  note?: string;
  createdAt: unknown;
}

/** Newest revision-log entries (admin audit trail, append-only). */
export async function listDictionaryRevisions(pageSize = 50): Promise<DictionaryRevision[]> {
  const snap = await getDocs(
    query(collection(requireDb(), 'dictionaryRevisions'), orderBy('createdAt', 'desc'), limit(pageSize)),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DictionaryRevision, 'id'>) }));
}

// ---------------------------------------------------------------------------
// Admin custom entries — headwords added/edited by an admin.
//
// These live in `dictionaryCustomEntries/{slug}` (NOT in the seed file)
// so admin edits never touch the shipped 1,000-word data. A custom
// entry is a DRAFT until an admin marks it verified with a source;
// the public pages do not read this collection yet (wiring is an
// integrator step — see dictionary-world/INTEGRATION-NOTE.md).
// ---------------------------------------------------------------------------

export interface DictionaryCustomEntry {
  slug: string;
  word: string;
  pos: string;
  def: string;
  bn: string;
  ex?: string;
  ipa?: string;
  status: 'draft' | 'verified';
  source?: string;
  updatedBy?: string;
  updatedAt: unknown;
}

/** Create or update a custom headword (merge — never deletes). */
export async function saveCustomDictionaryEntry(
  entry: Omit<DictionaryCustomEntry, 'updatedAt'>,
  actorUid: string,
): Promise<void> {
  await setDoc(
    doc(requireDb(), 'dictionaryCustomEntries', entry.slug),
    { ...entry, updatedAt: serverTimestamp() },
    { merge: true },
  );
  await logDictionaryRevision({
    kind: entry.status === 'verified' ? 'entry-verify' : 'entry-edit',
    word: entry.word,
    actorUid,
    note: entry.source ?? undefined,
    after: JSON.stringify({ pos: entry.pos, def: entry.def, bn: entry.bn }),
  });
}

/** List custom headwords (newest first). */
export async function listCustomDictionaryEntries(
  pageSize = 50,
): Promise<DictionaryCustomEntry[]> {
  const snap = await getDocs(
    query(collection(requireDb(), 'dictionaryCustomEntries'), orderBy('updatedAt', 'desc'), limit(pageSize)),
  );
  return snap.docs.map((d) => ({ ...(d.data() as DictionaryCustomEntry) }));
}
