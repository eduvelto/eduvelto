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
// PRACTICE: every question here is a draft. No card, chip, title,
// or count ever labels a question verified or unverified (owner
// rule 3 Dec 2026, 22:01: no verification-status label on ANY
// question — neither "যাচাইকৃত/Verified" nor "যাচাই ছাড়া/
// NEEDS-REVIEW"). The chunks carry kind:'practice' only. The AI-
// check data (`aiCheck`, 30 Nov 2026) stays in the chunk/manifest
// for internal use only and is never displayed — no badge, no label,
// no count.
// Live counts (pinned by test against the manifest): Job 11,522,
// Admission 11,948 — 23,470 practice questions in 132 groups
// (aiChecked 3,118, internal only, never displayed).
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
   * AI-checked status (30 Nov 2026). Present ONLY on questions that
   * PASSED the strict AI check (see src/lib/aiCheckedStatus.ts
   * passesAiCheck). INTERNAL ONLY — never rendered: no badge, no
   * label, no count (owner rule 3 Dec 2026, 22:01). A failing/
   * unparsed check leaves the question without this field.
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
 * (PYQ-SCRIBD-ENG-001..458) — Job 7,607 → 8,065.
 * 4 Dec 2026: 14,052 PYQ-parse questions merged (Job 3,278 +
 * Admission 10,774) — Job 8,244 → 11,522, Admission 1,174 → 11,948.
 * 4 Dec 2026: PYQ-parse batch 2 — 17th NTRCA School (97) + College (98)
 * — Job 11,522 → 11,717.
 * 11 Dec 2026: +185 Medical Science Set-4 2026 questions (owner order;
 * JOBQ-T### under bcs/medical-science) — Job 12,072 → 12,257.
 * 12 Dec 2026: +15 DU Science unit 2026-27 English MCQs
 * (PYQ-DU-936..950, owner-supplied paper) — Admission 11,948 → 11,963. */
export const PRACTICE_LIVE = {
  // 23 Dec 2026: 6 exact duplicates removed (see generator).
  job: 17902,
  admission: 11958,
  total: 29860,
  jobGroups: 66,
  admissionGroups: 67,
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
  const fetchChunk = async (url: string): Promise<PracticeChunk> => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`practice chunk ${slug} failed: HTTP ${res.status}`);
    const chunk = (await res.json()) as PracticeChunk;
    if (chunk.kind !== 'practice' || !Array.isArray(chunk.questions)) {
      throw new Error(`practice chunk ${slug} is not a practice chunk`);
    }
    return chunk;
  };
  // One cache-busting retry: during a deploy (or with a stale
  // service-worker entry) the first fetch can return the SPA shell
  // or a 404 for a chunk that exists — the retry bypasses caches.
  const p = fetchChunk(`/practice-questions/${slug}.json`).catch(() =>
    fetchChunk(`/practice-questions/${slug}.json?retry=${Date.now()}`),
  );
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
