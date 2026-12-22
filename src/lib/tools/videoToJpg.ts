/**
 * Video to JPG — pure logic (pi7 image-tools build, 5 Dec 2026).
 *
 * Frame timestamps for extracting stills from a video: either N evenly
 * spaced frames (1–100) or a custom comma-separated list of seconds.
 * The actual seeking/drawing lives in the UI (a <video> element +
 * canvas); this module only computes and validates the timestamps, so
 * it is unit-testable in Node with no DOM.
 */

import { normalizeBanglaDigits } from './banglaDigits';

export const MIN_FRAME_COUNT = 1;
export const MAX_FRAME_COUNT = 100;

/**
 * N evenly spaced frame times across the video, using the midpoint of
 * each slice so the first frame is never a black 0.00s frame and the
 * last never lands past the end. Pure.
 *
 * Hand-checks: 60s, 1 frame -> [30]; 60s, 2 frames -> [15, 45];
 * 60s, 4 frames -> [7.5, 22.5, 37.5, 52.5].
 */
export function computeEvenTimestamps(durationSeconds: number, count: number): number[] {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error(`Video duration must be above 0 seconds, got ${durationSeconds}`);
  }
  if (!Number.isInteger(count) || count < MIN_FRAME_COUNT || count > MAX_FRAME_COUNT) {
    throw new Error(`Frame count must be a whole number from ${MIN_FRAME_COUNT} to ${MAX_FRAME_COUNT}, got ${count}`);
  }
  return Array.from({ length: count }, (_, i) => {
    const exact = (durationSeconds * (i + 0.5)) / count;
    const t = Math.round(exact * 100) / 100;
    // A sub-10ms video rounded its last frame to/past the end, where a
    // seek can land on no frame; fall back to the exact midpoint then.
    return t < durationSeconds ? t : exact;
  });
}

/**
 * Parse a comma-separated list of seconds ("1, 2.5, 10") into sorted,
 * de-duplicated timestamps inside the video. Throws on anything that
 * is not a usable time: empty input, non-numbers, negatives, or times
 * at/after the end of the video. Pure.
 */
export function parseTimestamps(input: string, durationSeconds: number): number[] {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error(`Video duration must be above 0 seconds, got ${durationSeconds}`);
  }
  if (typeof input !== 'string' || input.trim() === '') {
    throw new Error('Enter at least one time in seconds, e.g. "1, 2.5, 10"');
  }
  const times: number[] = [];
  for (const part of normalizeBanglaDigits(input).split(',')) {
    const text = part.trim();
    if (text === '') {
      throw new Error('Empty time in the list — remove the extra comma');
    }
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) {
      throw new Error(`"${text}" is not a number of seconds — use digits like "2.5"`);
    }
    const value = Number(text);
    if (!Number.isFinite(value)) {
      throw new Error(`"${text}" is not a number of seconds — use digits like "2.5"`);
    }
    if (value < 0) {
      throw new Error(`Time ${value}s is before the start of the video`);
    }
    if (value >= durationSeconds) {
      throw new Error(
        `Time ${value}s is past the end of the video (${durationSeconds}s long) — use a smaller time`,
      );
    }
    times.push(Math.round(value * 100) / 100);
  }
  if (times.length === 0) {
    throw new Error('Enter at least one time in seconds, e.g. "1, 2.5, 10"');
  }
  const unique = [...new Set(times)].sort((a, b) => a - b);
  if (unique.length > MAX_FRAME_COUNT) {
    throw new Error(`At most ${MAX_FRAME_COUNT} frames at a time — you listed ${unique.length}`);
  }
  return unique;
}

/** "clip.mp4" + frame 1 at 2.5s -> "clip-frame-01-2.50s.jpg". Pure. */
export function frameFilename(originalName: string, index: number, timeSeconds: number): string {
  if (!Number.isInteger(index) || index < 0 || !Number.isFinite(timeSeconds) || timeSeconds < 0) {
    throw new Error('Frame index and time must be non-negative numbers');
  }
  const base =
    originalName.replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]/g, '_').trim() || 'video';
  const n = String(index + 1).padStart(2, '0');
  return `${base}-frame-${n}-${timeSeconds.toFixed(2)}s.jpg`;
}
