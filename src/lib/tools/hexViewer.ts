// Eduvelto — Hex Viewer logic (6 Dec 2026, Files batch).
//
// Classic hex dump in the `hexdump -C` layout: offset, sixteen
// bytes in two groups of eight, and the readable characters between
// bars — mirroring the PrintxPDF Hex Viewer page. It shows 64 KB at
// a time from any starting byte, so a large file is walked through
// by moving the start position. Read-only: it never changes the
// file. Pure, no DOM, unit-testable in Node.

import { normalizeBanglaDigits } from './banglaDigits';

export const HEX_VIEW_BYTES = 64 * 1024;
export const HEX_VIEW_LINE_BYTES = 16;

export interface HexDumpResult {
  /** The dump text, one line per 16 bytes. */
  text: string;
  /** Offset of the first byte shown. */
  start: number;
  /** Offset one past the last byte shown. */
  end: number;
  /** Total size of the file, for the "showing X of Y" note. */
  total: number;
}

function byteHex(b: number): string {
  return b.toString(16).padStart(2, '0');
}

function byteChar(b: number): string {
  return b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.';
}

/** One dump line: "00000010  89 50 … 0a  |................|" */
export function hexDumpLine(bytes: Uint8Array, lineStart: number): string {
  const offset = lineStart.toString(16).padStart(8, '0');
  const cells: string[] = [];
  for (let i = 0; i < HEX_VIEW_LINE_BYTES; i += 1) {
    const idx = lineStart + i;
    cells.push(idx < bytes.length ? byteHex(bytes[idx]) : '  ');
  }
  const hexPart = `${cells.slice(0, 8).join(' ')}  ${cells.slice(8).join(' ')}`;
  let ascii = '';
  for (let i = 0; i < HEX_VIEW_LINE_BYTES; i += 1) {
    const idx = lineStart + i;
    ascii += idx < bytes.length ? byteChar(bytes[idx]) : ' ';
  }
  return `${offset}  ${hexPart}  |${ascii}|`;
}

/**
 * Dump `length` bytes from `start` (default 64 KB from the start).
 * `start` is clamped into the file; `length` is clamped to what
 * remains. A start past the end of the file yields an empty dump.
 */
export function hexDump(
  bytes: Uint8Array,
  start = 0,
  length = HEX_VIEW_BYTES,
): HexDumpResult {
  const safeStart = Number.isFinite(start) ? Math.max(0, Math.floor(start)) : 0;
  const safeLength = Number.isFinite(length) ? Math.max(0, Math.floor(length)) : HEX_VIEW_BYTES;
  const end = Math.min(bytes.length, safeStart + safeLength);
  const lines: string[] = [];
  for (let line = safeStart; line < end; line += HEX_VIEW_LINE_BYTES) {
    lines.push(hexDumpLine(bytes, line));
  }
  return { text: lines.join('\n'), start: safeStart, end, total: bytes.length };
}

/**
 * Parse the "start at byte" field. Accepts plain decimals and
 * 0x-prefixed hex. Returns null when the text is not a number.
 */
export function parseStartOffset(text: string): number | null {
  const trimmed = normalizeBanglaDigits(text.trim());
  if (trimmed.length === 0) return 0;
  if (/^0x[0-9a-fA-F]+$/.test(trimmed)) {
    const value = Number.parseInt(trimmed, 16);
    return Number.isSafeInteger(value) ? value : null;
  }
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(value) ? value : null;
}
