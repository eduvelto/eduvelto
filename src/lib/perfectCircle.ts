// Draw a Perfect Circle — AI Mode code (2 Dec 2026, second link, turn 15).
//
// Variance-based scoring (NOT the least-squares fit of the older
// /games/circle game, which stays live untouched): the score comes
// from how much the stroke's radius varies around its own mean,
// minus a gap penalty for not closing the loop. All thresholds,
// colours and messages are the code's own, verbatim.
//
// localStorage key is the code's own: 'eduvelto_circle_best' — a
// raw float string (parseFloat on load), NOT a JSON object.

export interface PerfectCirclePoint {
  x: number;
  y: number;
}

export type PerfectCircleOutcome =
  | { status: 'too-short' }
  | { status: 'too-small' }
  | { status: 'incomplete' }
  | { status: 'scored'; score: number; avgRadius: number; variance: number; gapPenalty: number };

export const PERFECT_CIRCLE_MIN_POINTS = 20;
export const PERFECT_CIRCLE_MIN_RADIUS = 35;
export const PERFECT_CIRCLE_MIN_ANGLE = Math.PI * 1.65;

/**
 * Score a freehand stroke around (cx, cy), exactly as the code:
 * score = max(0, 100 − (variance/avgRadius)×180 − gapPenalty),
 * gapPenalty = min(15, (startEndDist/avgRadius)×20).
 * variance is the MEAN ABSOLUTE deviation of the radii (not the
 * squared variance — the code's own formula).
 */
export function scorePerfectCircle(
  points: readonly PerfectCirclePoint[],
  cx: number,
  cy: number,
): PerfectCircleOutcome {
  if (points.length < PERFECT_CIRCLE_MIN_POINTS) return { status: 'too-short' };
  const radii = points.map((p) => Math.hypot(p.x - cx, p.y - cy));
  const avgRadius = radii.reduce((a, b) => a + b, 0) / radii.length;
  if (avgRadius < PERFECT_CIRCLE_MIN_RADIUS) return { status: 'too-small' };
  let totalAngle = 0;
  for (let i = 1; i < points.length; i++) {
    const a1 = Math.atan2(points[i - 1].y - cy, points[i - 1].x - cx);
    const a2 = Math.atan2(points[i].y - cy, points[i].x - cx);
    let da = a2 - a1;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    totalAngle += da;
  }
  if (Math.abs(totalAngle) < PERFECT_CIRCLE_MIN_ANGLE) return { status: 'incomplete' };
  const startEndDist = Math.hypot(
    points[0].x - points[points.length - 1].x,
    points[0].y - points[points.length - 1].y,
  );
  const variance = radii.reduce((acc, r) => acc + Math.abs(r - avgRadius), 0) / radii.length;
  const gapPenalty = Math.min(15, (startEndDist / avgRadius) * 20);
  const score = Math.max(0, 100 - (variance / avgRadius) * 180 - gapPenalty);
  return { status: 'scored', score, avgRadius, variance, gapPenalty };
}

/** Live stroke colour while drawing, by radius deviation from the first point. */
export function perfectCircleStrokeColor(diff: number): string {
  if (diff < 0.08) return '#22c55e';
  if (diff < 0.18) return '#eab308';
  return '#ef4444';
}

/** Result message bands — the code's own English, plus faithful Bangla. */
export function perfectCircleMessage(score: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    if (score >= 97) return '🏆 অবিশ্বাস্য! আপনি কি মানুষ কম্পাস?!';
    if (score >= 92) return '🔥 অসাধারণ নিখুঁত! সেরা ৫%-এর মধ্যে!';
    if (score >= 80) return '👍 বেশ ভালো বৃত্ত! ৯৫% ছুঁতে পারবেন?';
    return '😅 আলুর মতো দেখাচ্ছে! আবার চেষ্টা করুন!';
  }
  if (score >= 97) return '🏆 Godlike! Are you a human compass?!';
  if (score >= 92) return '🔥 Insane precision! Top 5% of players!';
  if (score >= 80) return '👍 Pretty solid circle! Can you hit 95%?';
  return '😅 Looks more like a potato! Try again!';
}

export const PERFECT_CIRCLE_BEST_KEY = 'eduvelto_circle_best';

export function loadPerfectCircleBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    return parseFloat(window.localStorage.getItem(PERFECT_CIRCLE_BEST_KEY) ?? '') || 0;
  } catch {
    return 0;
  }
}

export function savePerfectCircleBest(best: number): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(PERFECT_CIRCLE_BEST_KEY, String(best));
  } catch {
    // Storage full / private mode — the game still works.
  }
}

export function perfectCircleShareText(score: number, best: number, lang: 'bn' | 'en'): string {
  const s = score.toFixed(1);
  const b = best.toFixed(1);
  if (lang === 'bn') {
    return `⭕ Eduvelto নিখুঁত বৃত্ত — আমি হাতে ${s}% নিখুঁত বৃত্ত এঁকেছি!\nআমার সেরা: ${b}%\nআপনি কি আমাকে হারাতে পারবেন? eduvelto.com/games/perfect-circle`;
  }
  return `⭕ I drew a ${s}% perfect circle freehand on Eduvelto!\nCan you beat my precision? Try free: https://eduvelto.com/games/perfect-circle`;
}
