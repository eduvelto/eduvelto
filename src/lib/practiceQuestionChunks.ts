// Eduvelto — lazy-loaded PRACTICE-question chunks (29 Nov 2026,
// owner order "sob live koro").
//
// The full Job + Admission draft banks are published as ONE JSON
// FILE PER EXAM+SUBJECT under /practice-questions/ — generated from
// banks/job-questions-drafts/ + banks/admission-questions-drafts/
// by scripts/generate-practice-question-chunks.mjs, never
// hand-written. Pages fetch the small manifest first, then only the
// group chunk the user opens; nothing ships the whole bank up front.
//
// PRACTICE, NEVER VERIFIED: every question here is a draft
// (NEEDS-REVIEW / mirror-excluded / owner-unverified). The chunks
// carry kind:'practice' only — no verdict field, no "যাচাইকৃত" /
// "Verified" label anywhere — and the UI must always render the
// Practice badge + "মানুষের যাচাই চলছে" caveat. The Verified badge stays
// ONLY on the 208-question verified pool
// (src/lib/verifiedQuestionChunks.ts) and the 309-question quiz pool.
// ONE exception (30 Nov 2026, owner order 07:08): a question that
// PASSED the strict AI check carries an optional `aiCheck`
// {status:'ai-checked', aiName, checkedAt} — the UI renders the
// DISTINCT teal "AI-যাচাইকৃত" badge from it, never the Verified badge.
// Live counts (pinned by test against the manifest): Job 7,768
// (7,878 bank − 110 mirror drafts still with no explanation),
// Admission 1,097 (977 + 120 Nursing drafts, BNMC 29 Nov 2026) —
// 8,865 practice questions in 105 groups.
export interface PracticeChunkQuestion {
  id: string;
  questionText: string;
  options: Array<{ letter: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctLetter: 'A' | 'B' | 'C' | 'D';
  /** Explanation as written in the bank. Never invented; served as-is. */
  explanation: string;
  topic: string;
  difficulty: string;
  /** Syllabus/source note as recorded in the bank (may be ''). */
  source: string;
  /**
   * AI-checked status (30 Nov 2026, owner order 07:08). Present ONLY
   * on questions that PASSED the strict AI check (see
   * src/lib/aiCheckedStatus.ts passesAiCheck). NEVER 'verified' and
   * never the "যাচাইকৃত" label — the UI renders the DISTINCT teal
   * "AI-যাচাইকৃত" badge from this field. A failing/unparsed check
   * leaves the question without this field (plain Practice).
   */
  aiCheck?: { status: 'ai-checked'; aiName: string; checkedAt: string };
}

export interface PracticeChunk {
  slug: string;
  bank: 'job' | 'admission';
  kind: 'practice';
  exam: string;
  examBn: string;
  subject: string;
  subjectBn: string;
  count: number;
  questions: PracticeChunkQuestion[];
}

export interface PracticeGroupMeta {
  slug: string;
  bank: 'job' | 'admission';
  exam: string;
  examBn: string;
  subject: string;
  subjectBn: string;
  count: number;
  file: string;
}

export interface PracticeManifest {
  generatedAt: string;
  generator: string;
  jobTotal: number;
  admissionTotal: number;
  total: number;
  jobGroups: number;
  admissionGroups: number;
  /** AI-checked questions carrying aiCheck in THIS generation (30 Nov 2026). */
  aiCheckedTotal?: number;
  groups: PracticeGroupMeta[];
}

/** Pinned live counts — must match the generated manifest exactly.
 * 3 Dec 2026: 199 disputed questions removed by owner order
 * ("সেগুলো বাদ দিয়ে দাও") — Job 7,768 → 7,607, Admission 1,097 → 1,094.
 * 3 Dec 2026: 458 Scribd "Recent Job Solution 2026" English questions added
 * (PYQ-SCRIBD-ENG-001..458) — Job 7,607 → 8,065. */
export const PRACTICE_LIVE = {
  job: 8065,
  admission: 1094,
  total: 9159,
  jobGroups: 49,
  admissionGroups: 56,
} as const;

let manifestPromise: Promise<PracticeManifest> | null = null;

/** Fetch the practice manifest (cached in memory per session). */
export function loadPracticeManifest(): Promise<PracticeManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch('/practice-questions/manifest.json').then(async (res) => {
      if (!res.ok) throw new Error(`practice manifest failed: HTTP ${res.status}`);
      const m = (await res.json()) as PracticeManifest;
      if (!Array.isArray(m.groups)) throw new Error('practice manifest has no groups');
      return m;
    });
    manifestPromise.catch(() => {
      manifestPromise = null;
    });
  }
  return manifestPromise;
}

const chunkCache = new Map<string, Promise<PracticeChunk>>();

/** Fetch one group chunk (cached in memory per session). Throws on
 *  network/parse failure — callers show an honest retry message. */
export function loadPracticeChunk(slug: string): Promise<PracticeChunk> {
  const hit = chunkCache.get(slug);
  if (hit) return hit;
  const p = fetch(`/practice-questions/${slug}.json`).then(async (res) => {
    if (!res.ok) throw new Error(`practice chunk ${slug} failed: HTTP ${res.status}`);
    const chunk = (await res.json()) as PracticeChunk;
    if (chunk.kind !== 'practice' || !Array.isArray(chunk.questions)) {
      throw new Error(`practice chunk ${slug} is not a practice chunk`);
    }
    return chunk;
  });
  // A failed fetch must not poison the cache — drop it so a retry
  // can run.
  p.catch(() => {
    chunkCache.delete(slug);
  });
  chunkCache.set(slug, p);
  return p;
}

/** Groups of one bank, in manifest order. */
export function practiceGroupsFor(manifest: PracticeManifest, bank: 'job' | 'admission'): PracticeGroupMeta[] {
  return manifest.groups.filter((g) => g.bank === bank);
}
