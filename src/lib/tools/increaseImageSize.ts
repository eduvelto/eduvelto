// Eduvelto — Increase Image Size (KB) pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Plans the stepwise upscale ladder (1.25x, 1.5x, 2x, 3x). Encoded size
// grows roughly with pixel count, so the estimate for a scale is
// currentKb × scale² — but the estimate is WRONG by 27–110% on real
// photos (measured 7 Dec 2026: the re-encode at q=0.95 restores detail
// the source had discarded, so real bytes grow ~1.3× faster than
// scale²). The estimate is therefore only a STARTING ladder — every
// stop/refine decision must use MEASURED bytes (see refineUpscaleScale).
// Honest note carried by the UI: upscaling adds pixels, not detail.

export const UPSCALE_STEPS = [1.25, 1.5, 2, 3] as const;

export interface UpscalePlan {
  /** True when the file already meets/exceeds the target — offer the original. */
  alreadyMet: boolean;
  /** Scales to try, in order (empty when alreadyMet). */
  steps: number[];
  /** True when even 3x is estimated to fall short of the target. */
  reached: boolean;
  /** Estimated KB at the last planned step (current KB when alreadyMet). */
  estimatedKb: number;
}

/**
 * Plan upscale steps from `currentKb` to reach `targetKb`. Pure.
 * Hand-checks: 100→100 already met; 50→100 → [1.25, 1.5] (1.5²×50=112.5);
 * 10→500 → all steps, reached=false (3²×10=90).
 */
export function planUpscaleSteps(currentKb: number, targetKb: number): UpscalePlan {
  if (!Number.isFinite(currentKb) || currentKb <= 0) throw new Error('currentKb must be above 0');
  if (!Number.isFinite(targetKb) || targetKb <= 0) throw new Error('targetKb must be above 0');
  if (currentKb >= targetKb) {
    return { alreadyMet: true, steps: [], reached: true, estimatedKb: currentKb };
  }
  const steps: number[] = [];
  let estimatedKb = currentKb;
  let reached = false;
  for (const scale of UPSCALE_STEPS) {
    steps.push(scale);
    estimatedKb = currentKb * scale * scale;
    if (estimatedKb >= targetKb) {
      reached = true;
      break;
    }
  }
  return { alreadyMet: false, steps, reached, estimatedKb: Math.round(estimatedKb * 10) / 10 };
}

/**
 * Next scale to try when `loScale` measured BELOW the target and
 * `hiScale` measured ABOVE it (measure-and-adjust, 7 Dec 2026).
 *
 * Size grows roughly as scale^α; α is fitted from the two measured
 * points (clamped to [0.5, 4]) and the scale that would land exactly
 * on the target is solved from it. Falls back to the geometric mean
 * when the points are degenerate. The result always lies strictly
 * between the two scales, so every refinement encode makes progress.
 *
 * Pure. Hand-checks: lo 1.0 @ 50 KB, hi 1.25 @ 136 KB, target 100 KB
 * → α = ln(136/50)/ln(1.25) ≈ 4.5 → clamped 4 → 1.0 × 2^(1/4) ≈ 1.19.
 */
export function refineUpscaleScale(
  loScale: number,
  loKb: number,
  hiScale: number,
  hiKb: number,
  targetKb: number,
): number {
  // Strictly-between helper: a refinement scale must always lie
  // between the two measured scales, or the encode makes no progress
  // (a 2-decimal clamp inverts when the interval is narrower than
  // the 2% margins — measured 7 Dec 2026: it returned 0.99, a
  // downscale, inside an Increase tool).
  const between = (value: number): number | null => {
    const rounded = Math.round(value * 1000) / 1000;
    return rounded > loScale && rounded < hiScale ? rounded : null;
  };
  if (
    !Number.isFinite(loScale) ||
    !Number.isFinite(hiScale) ||
    !Number.isFinite(loKb) ||
    !Number.isFinite(hiKb) ||
    !Number.isFinite(targetKb) ||
    loScale <= 0 ||
    hiScale <= loScale ||
    loKb <= 0 ||
    hiKb <= loKb ||
    targetKb <= loKb ||
    targetKb > hiKb
  ) {
    // Unrounded midpoint: rounding to 3 decimals can land exactly on
    // an endpoint when the interval is <= 0.001 wide, breaking the
    // strictly-between guarantee (a repeat encode, no progress).
    return between(Math.sqrt(loScale * hiScale)) ?? (loScale + hiScale) / 2;
  }
  const alpha = Math.min(
    4,
    Math.max(0.5, Math.log(hiKb / loKb) / Math.log(hiScale / loScale)),
  );
  const solved = loScale * Math.pow(targetKb / loKb, 1 / alpha);
  return (
    between(solved) ??
    between(Math.sqrt(loScale * hiScale)) ??
    (loScale + hiScale) / 2
  );
}

/** Largest target the tool accepts: 10 MB in KB (the input limit). */
export const MAX_INCREASE_TARGET_KB = 10240;

/**
 * Validate a target-KB entry (18 Dec 2026). Returns the target in KB
 * or null when invalid: not a number, zero/negative, or above
 * MAX_INCREASE_TARGET_KB — an unbounded target (e.g. 999999) used to
 * run the full 3x ladder and only then report failure. Pure.
 */
export function validateIncreaseTargetKb(value: number): number | null {
  if (!Number.isFinite(value) || value <= 0 || value > MAX_INCREASE_TARGET_KB) return null;
  return value;
}

export interface IncreaseAssessment {
  /** Delivered size reached at least the target. */
  reached: boolean;
  /** Delivered size as a percentage of the target (100 = exact). */
  percentOfTarget: number;
  /** True when reached and within 5% above the target. */
  closeToTarget: boolean;
}

/** Honest result check: actual bytes vs the target asked for. Pure. */
export function assessIncreaseResult(actualBytes: number, targetKb: number): IncreaseAssessment {
  if (!Number.isFinite(actualBytes) || actualBytes < 0) throw new Error('actualBytes must be 0 or more');
  const valid = validateIncreaseTargetKb(targetKb);
  if (valid === null) throw new Error('targetKb must be above 0');
  const actualKb = actualBytes / 1024;
  return {
    reached: actualKb >= valid,
    percentOfTarget: Math.round((actualKb / valid) * 1000) / 10,
    closeToTarget: actualKb >= valid && actualKb <= valid * 1.05,
  };
}
