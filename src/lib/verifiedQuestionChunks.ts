// Eduvelto — lazy-loaded verified-question chunks (Phase 3, 29 Nov 2026).
//
// The verified pool (208 questions: 35 owner-verified BCS English
// Batch-1 + 173 verified 46th BCS Preliminary PYQs) is published as
// ONE JSON FILE PER SUBJECT under /verified-questions/ — generated
// from the canonical TS pool by scripts/generate-verified-question-
// chunks.mjs, never hand-written. Pages fetch only the subject chunk
// they need, on demand; nothing ships the whole pool up front.
//
// The small subject metadata below (names + the rulesConfig subject
// name) is hardcoded and pinned by test against the canonical
// PUBLIC_BCS_PYQ_SUBJECTS — this module must NOT import the big
// question arrays, or the lazy loading would be undone.
import type { MockQuestion } from './jobAdmissionPrep';

/** A verified question as served from a chunk. `kind` tells which
 *  verified set it came from; `topic` is the Batch-1 topic slug or
 *  the PYQ's own free-text topic; `paperQno` is set for PYQs only. */
export type ChunkQuestion = MockQuestion & {
  kind: 'batch1' | 'pyq';
  topic: string;
  paperQno?: number;
};

export interface VerifiedChunk {
  subject: string;
  subjectBn: string;
  subjectEn: string;
  source: string;
  questions: ChunkQuestion[];
}

export interface VerifiedChunkSubject {
  slug: string;
  nameBn: string;
  nameEn: string;
  /** The matching subject name in the verified BCS pattern. */
  rulesSubjectNameEn: string;
}

/** The 10 BCS subjects, in official pattern order. */
export const VERIFIED_CHUNK_SUBJECTS: VerifiedChunkSubject[] = [
  { slug: 'bangla', nameBn: 'বাংলা ভাষা ও সাহিত্য', nameEn: 'Bangla Language & Literature', rulesSubjectNameEn: 'Bangla Language & Literature' },
  { slug: 'english', nameBn: 'ইংরেজি ভাষা ও সাহিত্য', nameEn: 'English Language & Literature', rulesSubjectNameEn: 'English Language & Literature' },
  { slug: 'bangladesh-affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs', rulesSubjectNameEn: 'Bangladesh Affairs' },
  { slug: 'international-affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs', rulesSubjectNameEn: 'International Affairs' },
  { slug: 'geography', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography, Environment & Disaster Management', rulesSubjectNameEn: 'Geography, Environment & Disaster Management' },
  { slug: 'general-science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science', rulesSubjectNameEn: 'General Science' },
  { slug: 'ict', nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', nameEn: 'Computer & ICT', rulesSubjectNameEn: 'Computer & ICT' },
  { slug: 'mathematics', nameBn: 'গাণিতিক যুক্তি', nameEn: 'Mathematical Reasoning', rulesSubjectNameEn: 'Mathematical Reasoning' },
  { slug: 'mental-ability', nameBn: 'মানসিক দক্ষতা', nameEn: 'Mental Ability', rulesSubjectNameEn: 'Mental Ability' },
  { slug: 'ethics', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics, Values & Good Governance', rulesSubjectNameEn: 'Ethics, Values & Good Governance' },
];

/** Chunk slug for a rulesConfig subject name (null when the subject
 *  has no chunk — i.e. it is not a BCS subject). */
export function chunkSlugForSubject(subjectNameEn: string): string | null {
  return VERIFIED_CHUNK_SUBJECTS.find((s) => s.rulesSubjectNameEn === subjectNameEn)?.slug ?? null;
}

const cache = new Map<string, Promise<VerifiedChunk>>();

/** Fetch one subject chunk (cached in memory per session). Throws
 *  on network/parse failure — callers show an honest retry message. */
export function loadVerifiedChunk(subjectSlug: string): Promise<VerifiedChunk> {
  const hit = cache.get(subjectSlug);
  if (hit) return hit;
  const p = fetch(`/verified-questions/bcs-${subjectSlug}.json`).then(async (res) => {
    if (!res.ok) throw new Error(`chunk ${subjectSlug} failed: HTTP ${res.status}`);
    const chunk = (await res.json()) as VerifiedChunk;
    if (!Array.isArray(chunk.questions)) throw new Error(`chunk ${subjectSlug} has no questions`);
    return chunk;
  });
  // A failed fetch must not poison the cache — drop it so a retry
  // can run.
  p.catch(() => {
    cache.delete(subjectSlug);
  });
  cache.set(subjectSlug, p);
  return p;
}

/** Fetch every subject chunk in parallel (the bundle page). */
export function loadAllVerifiedChunks(): Promise<VerifiedChunk[]> {
  return Promise.all(VERIFIED_CHUNK_SUBJECTS.map((s) => loadVerifiedChunk(s.slug)));
}
