// Eduvelto — Increase Image Size (KB) pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Plans the stepwise upscale ladder (1.25x, 1.5x, 2x, 3x). Encoded size
// grows roughly with pixel count, so the estimate for a scale is
// currentKb × scale². Honest note carried by the UI: upscaling adds
// pixels, not detail.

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
