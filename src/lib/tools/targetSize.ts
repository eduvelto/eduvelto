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
