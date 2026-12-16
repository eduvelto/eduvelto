/**
 * Shared target-size helper for the compressor tools (PDF, image).
 *
 * Safety margin (Pi7 model, 7 Dec 2026): target-size tools aim 2 KB
 * UNDER the named target (or 2%, whichever is smaller) so a form that
 * counts KB differently never rejects a file sitting exactly at its
 * limit. The margin is internal — the result still reports the user's
 * named target and targetMet against it.
 */
export function effectiveTargetBytes(targetBytes: number): number {
  if (!Number.isFinite(targetBytes) || targetBytes <= 0) {
    throw new Error(`targetBytes must be a positive number, got ${targetBytes}`);
  }
  return Math.max(1, targetBytes - Math.min(2048, Math.floor(targetBytes * 0.02)));
}

/** Parse an optional max-KB field: blank = no target, garbage = invalid. */
export function parseMaxKbInput(raw: string): { kb: number | null; invalid: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { kb: null, invalid: false };
  // Bangla digits (০-৯) are common on BD job forms — accept them.
  const ascii = trimmed.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const value = Number(ascii);
  if (!Number.isFinite(value) || value <= 0) return { kb: null, invalid: true };
  return { kb: value, invalid: false };
}

export interface EncodeUnderTargetResult {
  blob: Blob;
  /** JPEG quality the delivered encode used. */
  quality: number;
  /** True when the delivered blob is at or under the named target. */
  met: boolean;
  /** How many encodes ran. */
  attempts: number;
}

/**
 * Exact-KB targeting at FIXED pixel dimensions (17 Dec 2026 depth
 * slice): job/exam portals demand exact px AND a max KB, so unlike
 * the image resizer's target mode this never shrinks dimensions —
 * it steps JPEG quality down from `startQuality` to `minQuality`
 * and delivers the highest-quality encode that fits (aiming at the
 * shared safety margin under the named target). When nothing fits,
 * the smallest encode is delivered with `met: false` — the caller
 * must say so honestly. `encode` is injected so this stays testable
 * without a canvas; it must honour the quality argument (JPEG/WebP —
 * PNG ignores quality, so callers must not use this for PNG).
 */
export async function encodeUnderTarget(
  encode: (quality: number) => Promise<Blob>,
  targetBytes: number,
  options: { startQuality?: number; minQuality?: number; step?: number } = {},
): Promise<EncodeUnderTargetResult> {
  const effective = effectiveTargetBytes(targetBytes);
  const start = options.startQuality ?? 0.92;
  const min = options.minQuality ?? 0.3;
  const step = options.step ?? 0.05;
  if (!Number.isFinite(start) || start <= 0 || start > 1) {
    throw new Error(`startQuality must be between 0 (exclusive) and 1, got ${start}`);
  }
  if (!Number.isFinite(min) || min <= 0 || min > start) {
    throw new Error(`minQuality must be between 0 (exclusive) and startQuality, got ${min}`);
  }
  if (!Number.isFinite(step) || step <= 0) {
    throw new Error(`step must be a positive number, got ${step}`);
  }
  let attempts = 0;
  let smallest: { blob: Blob; quality: number } | null = null;
  for (let q = start; ; q = Math.round((q - step) * 100) / 100) {
    const quality = Math.max(min, q);
    const blob = await encode(quality);
    attempts += 1;
    if (!smallest || blob.size < smallest.blob.size) smallest = { blob, quality };
    if (blob.size <= effective) {
      return { blob, quality, met: blob.size <= targetBytes, attempts };
    }
    if (quality <= min) break;
  }
  const winner = smallest as { blob: Blob; quality: number };
  return { blob: winner.blob, quality: winner.quality, met: winner.blob.size <= targetBytes, attempts };
}
