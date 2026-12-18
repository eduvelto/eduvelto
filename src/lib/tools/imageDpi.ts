// Eduvelto — Image DPI checker tool (pi7 image-tools build, 5 Dec 2026).
//
// Reads the DPI written in a JPG (JFIF APP0) or PNG (pHYs chunk) file
// and rewrites it to a new value. Only the header bytes change — the
// pixels are untouched, so the image looks identical. The byte-level
// read/write lives in imageCanvas.ts; this module is the thin
// dispatch + validation layer (and the unit tests for the byte helpers
// live in src/lib/__tests__/tools/imageDpi.test.ts, importing from
// imageCanvas). WebP/GIF and other types carry no DPI field this tool
// can rewrite, so they get an honest error instead of a fake result.

import { readJpegDpi, readPngDpi, setJpegDpi, setPngDpi, readJpegPixelSize, readPngPixelSize } from './imageCanvas';

export const DPI_PRESETS = [72, 96, 150, 300, 600] as const;

export type DpiFileKind = 'jpeg' | 'png';

/** DPI values the tool accepts (custom input included). */
export function validateDpi(dpi: number): number {
  if (!Number.isFinite(dpi) || !Number.isInteger(dpi) || dpi < 1 || dpi > 10000) {
    throw new Error(`DPI must be a whole number between 1 and 10000, got ${dpi}`);
  }
  return dpi;
}

/** 'jpeg' / 'png' from the file's magic bytes, null for anything else. Pure. */
export function detectDpiFileKind(bytes: Uint8Array): DpiFileKind | null {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpeg';
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

/** True for JPG/PNG files this tool can read and rewrite DPI on. Pure. */
export function isSupportedDpiFile(file: Blob & { name?: string }): boolean {
  if (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg') return true;
  // Some pickers hand over an empty MIME type — fall back to the name.
  if (!file.type && file.name) return /\.(jpe?g|png)$/i.test(file.name.trim());
  return false;
}

/** Current DPI from the file bytes, or null when none is written. Pure. */
export function readDpi(bytes: Uint8Array): number | null {
  const kind = detectDpiFileKind(bytes);
  if (kind === 'jpeg') return readJpegDpi(bytes);
  if (kind === 'png') return readPngDpi(bytes);
  return null;
}

/**
 * Same bytes with the DPI rewritten (pixels untouched). Throws for
 * unsupported types (WebP, GIF, …) — never silently returns the input.
 */
export function setDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const valid = validateDpi(dpi);
  const kind = detectDpiFileKind(bytes);
  if (kind === 'jpeg') return setJpegDpi(bytes, valid);
  if (kind === 'png') return setPngDpi(bytes, valid);
  throw new Error('DPI can only be set on JPG and PNG files — WebP, GIF and other formats carry no DPI field this tool can rewrite');
}

/** 'photo.jpg' + 300 -> 'photo-300dpi.jpg'. Pure. */
export function dpiFileName(name: string, dpi: number, customName?: string): string {
  const valid = validateDpi(dpi);
  const base = (customName?.trim() ? customName : name) ?? '';
  const clean = base.split(/[\\/]/).pop()?.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_').trim() ?? '';
  const dot = clean.lastIndexOf('.');
  const stem = (dot >= 0 ? clean.slice(0, dot) : clean).replace(/^[\s.]+|[\s.]+$/g, '') || 'photo';
  const ext = dot > 0 && /^\.(jpe?g|png)$/i.test(clean.slice(dot)) ? clean.slice(dot).toLowerCase() : '.jpg';
  return `${stem}-${valid}dpi${ext}`;
}

/** Pixel dimensions read from the file header (no decode), or null. Pure. */
export function readPixelSize(bytes: Uint8Array): { width: number; height: number } | null {
  const kind = detectDpiFileKind(bytes);
  if (kind === 'jpeg') return readJpegPixelSize(bytes);
  if (kind === 'png') return readPngPixelSize(bytes);
  return null;
}

export interface PrintSize {
  widthIn: number;
  heightIn: number;
  widthCm: number;
  heightCm: number;
}

/**
 * Print size a pixel size gives at a DPI: inches = px / dpi,
 * cm = inches x 2.54, each rounded to 2 decimals. Pure.
 * Hand-check: 1200x1800 at 300 DPI = 4x6 in = 10.16x15.24 cm.
 */
export function printSizeAtDpi(widthPx: number, heightPx: number, dpi: number): PrintSize {
  if (!Number.isFinite(widthPx) || widthPx <= 0 || !Number.isFinite(heightPx) || heightPx <= 0) {
    throw new Error('Pixel dimensions must be above 0');
  }
  const valid = validateDpi(dpi);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const widthIn = widthPx / valid;
  const heightIn = heightPx / valid;
  return { widthIn: r2(widthIn), heightIn: r2(heightIn), widthCm: r2(widthIn * 2.54), heightCm: r2(heightIn * 2.54) };
}

/**
 * Output validation (18 Dec 2026): re-read the rewritten bytes and
 * confirm the DPI actually stored is the one requested (PNG pHYs
 * stores pixels-per-metre, so allow the rounding that round-trip
 * makes — at most 1 DPI). Pure.
 */
export function verifyDpiWritten(bytes: Uint8Array, dpi: number): boolean {
  const valid = validateDpi(dpi);
  const stored = readDpi(bytes);
  return stored !== null && Math.abs(stored - valid) <= 1;
}
