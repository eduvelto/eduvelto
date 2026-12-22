// Eduvelto — Split File logic (6 Dec 2026, Files batch).
//
// Cuts a large file into numbered parts of the size you choose —
// mirroring the PrintxPDF Split File page. The file is cut into
// consecutive pieces with nothing added or removed, so put back
// together in order the parts are identical to the original. Each
// part keeps the full original name plus .001, .002 and so on, the
// convention most joining tools understand. Up to 999 parts can be
// made. The actual cutting is Blob.slice in the page; this module
// holds the plan, the names and the validation so it is
// unit-testable in Node. Nothing is uploaded.

import { normalizeBanglaDigits } from './banglaDigits';

// KEPT (22 Dec 2026): output-format sanity — parts are named
// .001-.999, the convention joining tools recognise.
export const SPLIT_MAX_PARTS = 999;
export const SPLIT_MIN_PART_BYTES = 1;

export type SplitMode = { kind: 'size'; partSizeBytes: number } | { kind: 'count'; count: number };

export interface SplitPart {
  index: number;
  /** 1-based part number. */
  number: number;
  start: number;
  end: number;
  size: number;
  name: string;
}

export interface SplitPlan {
  parts: SplitPart[];
  totalBytes: number;
  partCount: number;
}

/** "video.mp4" + part 1 -> "video.mp4.001" (zero-padded to 3). */
export function partFileName(baseName: string, partNumber: number): string {
  return `${baseName}.${String(partNumber).padStart(3, '0')}`;
}

/** Parse the "part size in MB" field. Returns bytes, or null. */
export function parsePartSizeMB(text: string): number | null {
  const normalized = normalizeBanglaDigits(text.trim());
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  const bytes = Math.round(value * 1024 * 1024);
  // A size so small it rounds to 0 bytes is not a usable part size.
  return bytes >= 1 ? bytes : null;
}

/**
 * Plan the split. By size: parts of `partSizeBytes`, the last one
 * shorter. By count: parts as equal as possible, the first ones
 * one byte longer when it does not divide evenly.
 */
export function splitPlan(fileName: string, fileSize: number, mode: SplitMode): SplitPlan {
  if (!Number.isInteger(fileSize) || fileSize <= 0) {
    throw new Error('Choose a non-empty file first');
  }
  let partCount: number;
  let partSize: number;
  if (mode.kind === 'size') {
    if (!Number.isInteger(mode.partSizeBytes) || mode.partSizeBytes < SPLIT_MIN_PART_BYTES) {
      throw new Error('The part size must be at least 1 byte');
    }
    partCount = Math.ceil(fileSize / mode.partSizeBytes);
    partSize = mode.partSizeBytes;
  } else {
    if (!Number.isInteger(mode.count) || mode.count < 1) {
      throw new Error('Split into at least 1 part');
    }
    partCount = mode.count;
    partSize = Math.ceil(fileSize / mode.count);
  }
  if (partCount > SPLIT_MAX_PARTS) {
    throw new Error(`That would make more than ${SPLIT_MAX_PARTS} parts — choose a larger part size or fewer parts`);
  }
  const parts: SplitPart[] = [];
  for (let i = 0; i < partCount; i += 1) {
    const start = i * partSize;
    const end = Math.min(fileSize, start + partSize);
    if (start >= end) break;
    parts.push({
      index: i,
      number: i + 1,
      start,
      end,
      size: end - start,
      name: partFileName(fileName, i + 1),
    });
  }
  return { parts, totalBytes: fileSize, partCount: parts.length };
}
