// Eduvelto — Exam Readiness Score (Phase 6C, 29 Nov 2026).
//
// A 0–100% readiness score for ONE attempt, computed client-side
// from that student's own result — never from other students, never
// from a server. The formula and its weights are disclosed on the
// dashboard, and the grade bands are Eduvelto's own scale, NOT an
// official assessment and NOT a pass prediction.
//
//   Readiness = 50% × Accuracy + 30% × Speed + 20% × Coverage
//   Accuracy  = correct / attempted (answered questions only)
//   Speed     = 100 when the average time per question is at or under
//               the exam's official pace (36 s/question for BCS);
//               falls linearly to 0 at twice the pace (72 s/question)
//   Coverage  = topics attempted / topics in the serving pool
//               (a topic counts as attempted once any of its questions
//               was answered)
//
// Untimed revision (the Mistake Bank test has no timer) has no speed
// component — the weights then become 70% Accuracy + 30% Coverage,
// and the dashboard says so. A score is saved per exam+subject in
// the browser only (localStorage), so the hub can show the latest
// score next to each mock; clearing browser data clears it.

export type ReadinessBand = 'ready' | 'almost' | 'practice' | 'starting';

export interface ReadinessInput {
  correct: number;
  /** Questions the student actually answered (correct + wrong). */
  attempted: number;
  /** Average seconds per answered question, or null for untimed. */
  avgSecondsPerQuestion: number | null;
  /** Official seconds per question for this exam (36 for BCS). */
  paceSecondsPerQuestion: number;
  topicsAttempted: number;
  topicsTotal: number;
}

export interface ReadinessResult {
  /** 0–100, rounded. */
  score: number;
  accuracyPct: number;
  /** Null for untimed attempts (no speed component). */
  speedPct: number | null;
  coveragePct: number;
  band: ReadinessBand;
  /** True when the speed component was skipped (untimed). */
  untimed: boolean;
}

export const READINESS_FORMULA_BN =
  'প্রস্তুতি স্কোর = ৫০% নির্ভুলতা + ৩০% গতি + ২০% সিলেবাস কভারেজ। গতি: অফিসিয়াল গতিতে (৩৬ সেকেন্ড/প্রশ্ন) বা তার চেয়ে দ্রুত হলে ১০০%, দ্বিগুণ সময়ে ০%।';
export const READINESS_FORMULA_EN =
  'Readiness = 50% accuracy + 30% speed + 20% syllabus coverage. Speed: 100% at or under the official pace (36 seconds per question), 0% at twice the pace.';
export const READINESS_FORMULA_UNTIMED_BN =
  'সময়সীমা ছাড়া অনুশীলনে গতির হিসাব হয় না — প্রস্তুতি স্কোর = ৭০% নির্ভুলতা + ৩০% সিলেবাস কভারেজ।';
export const READINESS_FORMULA_UNTIMED_EN =
  'Without a time limit there is no speed component — readiness = 70% accuracy + 30% syllabus coverage.';

export const READINESS_SCALE_NOTE_BN =
  'এই স্কোর ও ধাপ Eduvelto-র নিজস্ব হিসাব — অফিসিয়াল মূল্যায়ন নয়, পাসের নিশ্চয়তা নয়।';
export const READINESS_SCALE_NOTE_EN =
  'This score and its bands are Eduvelto’s own scale — not an official assessment and not a pass guarantee.';

export function readinessBandFor(score: number): ReadinessBand {
  if (score >= 80) return 'ready';
  if (score >= 60) return 'almost';
  if (score >= 40) return 'practice';
  return 'starting';
}

/** Grade-band labels (Eduvelto's own scale — see READINESS_SCALE_NOTE_*). */
export const READINESS_BAND_BN: Record<ReadinessBand, string> = {
  ready: 'প্রস্তুত',
  almost: 'প্রায় প্রস্তুত',
  practice: 'আরও অনুশীলন দরকার',
  starting: 'শুরু করছেন',
};
export const READINESS_BAND_EN: Record<ReadinessBand, string> = {
  ready: 'Ready',
  almost: 'Almost ready',
  practice: 'Needs more practice',
  starting: 'Just starting',
};

export function computeReadiness(input: ReadinessInput): ReadinessResult {
  const accuracyPct =
    input.attempted > 0 ? Math.round((input.correct / input.attempted) * 100) : 0;
  const coveragePct =
    input.topicsTotal > 0
      ? Math.round((input.topicsAttempted / input.topicsTotal) * 100)
      : 0;
  let speedPct: number | null = null;
  let score: number;
  if (input.avgSecondsPerQuestion === null) {
    score = Math.round(0.7 * accuracyPct + 0.3 * coveragePct);
  } else {
    const avg = input.avgSecondsPerQuestion;
    const pace = input.paceSecondsPerQuestion;
    speedPct =
      avg <= pace
        ? 100
        : Math.max(0, Math.round(100 - ((avg - pace) / pace) * 100));
    score = Math.round(0.5 * accuracyPct + 0.3 * speedPct + 0.2 * coveragePct);
  }
  return {
    score: Math.max(0, Math.min(100, score)),
    accuracyPct,
    speedPct,
    coveragePct,
    band: readinessBandFor(score),
    untimed: input.avgSecondsPerQuestion === null,
  };
}

/** localStorage key for the latest readiness per exam+subject. */
export const READINESS_KEY = 'eduvelto-readiness-v1';

export interface SavedReadiness {
  score: number;
  band: ReadinessBand;
  /** ISO timestamp of the attempt. */
  at: string;
}

export type ReadinessStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): ReadinessStorage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function loadAll(storage: ReadinessStorage | null): Record<string, SavedReadiness> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(READINESS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, SavedReadiness>;
  } catch {
    return {};
  }
}

/** Save the latest readiness for one exam+subject (or 'live' for the
 *  Live Model Test). Overwrites the previous attempt for that key. */
export function saveReadiness(
  exam: string,
  subject: string,
  result: ReadinessResult,
  storage: ReadinessStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    const all = loadAll(storage);
    all[`${exam}:${subject}`] = {
      score: result.score,
      band: result.band,
      at: new Date().toISOString(),
    };
    storage.setItem(READINESS_KEY, JSON.stringify(all));
  } catch {
    // The score is a bonus — never break the result screen over it.
  }
}

/** Latest saved readiness for one exam+subject, or null. */
export function loadReadiness(
  exam: string,
  subject: string,
  storage: ReadinessStorage | null = defaultStorage(),
): SavedReadiness | null {
  return loadAll(storage)[`${exam}:${subject}`] ?? null;
}
