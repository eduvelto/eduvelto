// Eduvelto — Weakness Radar (Phase 5, 29 Nov 2026).
//
// Client-side only, computed from THAT student's own results in the
// attempt just finished — never from other students, never from a
// server, and never presented as an official assessment. It takes
// the Phase 3 per-topic stats the result screen already computed
// (attempted + correct per topic) and extends them into a radar:
// per-topic percentages, weakest-first ordering, and the weakest
// topics with an advice level per topic. It does NOT recompute the
// per-topic counts — the caller passes them in.
//
// No percentile, no rank, no "you will pass" promise: the only
// claims are the student's own correct/attempted counts in this
// attempt.

/** One per-topic row from the Phase 3 scorecard. */
export interface TopicStatInput {
  topic: string;
  attempted: number;
  correct: number;
}

export type WeaknessAdviceLevel = 'low' | 'moderate';

export interface RadarRow extends TopicStatInput {
  /** Correct rate for this topic in this attempt (0–100). */
  pct: number;
  /** Advice strength for this topic: below 30% is 'low'. */
  adviceLevel: WeaknessAdviceLevel;
}

export interface WeaknessRadar {
  /** Every topic, weakest first (ties: more attempted first). */
  rows: RadarRow[];
  /** Topics that count as weak: at least 2 attempted and under 50%. */
  weakest: RadarRow[];
  /** Overall correct rate for the attempt, or null if nothing was attempted. */
  overallPct: number | null;
  attempted: number;
  correct: number;
}

/** A topic counts as weak below a 50% correct rate… */
export const WEAK_RATE_THRESHOLD = 0.5;
/** …provided at least this many were attempted (a single miss is not a weakness). */
export const WEAK_MIN_ATTEMPTED = 2;
/** Below 30% the advice is stronger (revise first, then practise). */
export const LOW_RATE_THRESHOLD = 30;

export function buildWeaknessRadar(topicStats: TopicStatInput[]): WeaknessRadar {
  const rows: RadarRow[] = topicStats
    .map((s): RadarRow => {
      const pct = s.attempted === 0 ? 0 : Math.round((s.correct / s.attempted) * 100);
      return {
        ...s,
        pct,
        adviceLevel: pct < LOW_RATE_THRESHOLD ? 'low' : 'moderate',
      };
    })
    .sort((a, b) => a.pct - b.pct || b.attempted - a.attempted);
  const weakest = rows.filter(
    (r) => r.attempted >= WEAK_MIN_ATTEMPTED && r.correct / r.attempted < WEAK_RATE_THRESHOLD,
  );
  const attempted = topicStats.reduce((sum, s) => sum + s.attempted, 0);
  const correct = topicStats.reduce((sum, s) => sum + s.correct, 0);
  return {
    rows,
    weakest,
    overallPct: attempted === 0 ? null : Math.round((correct / attempted) * 100),
    attempted,
    correct,
  };
}
