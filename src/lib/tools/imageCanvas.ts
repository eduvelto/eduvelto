// Eduvelto — shared image-canvas helpers for the pi7 image-tools build (5 Dec 2026).
//
// Pure functions (unit/DPI/ICO/pixelate) are unit-testable in Node with no
// DOM. The DOM helpers (loadImageFromFile / canvasToBlob / downloadBlob)
// run in the browser only — components must call them from event handlers,
// never during render. All processing stays in the browser; files are
// never uploaded anywhere.

export type LengthUnit = 'px' | 'cm' | 'mm' | 'in';

import { downloadBlobInApp } from '../nativeFileDownload';
import { isNativeApp } from '../isNativeApp';

/** Convert a length in the given unit to pixels at the given DPI. Pure. */
export function unitToPx(value: number, unit: LengthUnit, dpi: number): number {
  if (!Number.isFinite(value) || value <= 0) throw new Error('Size must be above 0');
  if (!Number.isFinite(dpi) || dpi <= 0) throw new Error('DPI must be above 0');
  switch (unit) {
    case 'px':
      return Math.round(value);
    case 'in':
      return Math.round(value * dpi);
    case 'cm':
      return Math.round((value / 2.54) * dpi);
    case 'mm':
      return Math.round((value / 25.4) * dpi);
    default:
      throw new Error('Unknown unit');
  }
}

/** Convert pixels back to the given unit at the given DPI. Pure. */
export function pxToUnit(px: number, unit: LengthUnit, dpi: number): number {
  if (!Number.isFinite(px) || px < 0) throw new Error('Pixels must be 0 or more');
  if (!Number.isFinite(dpi) || dpi <= 0) throw new Error('DPI must be above 0');
  switch (unit) {
    case 'px':
      return px;
    case 'in':
      return px / dpi;
    case 'cm':
      return (px / dpi) * 2.54;
    case 'mm':
      return (px / dpi) * 25.4;
    default:
      throw new Error('Unknown unit');
  }
}

/** Human file size, e.g. 194.9 KB. Pure. */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

// ---------------------------------------------------------------------------
// JPEG DPI — read/write the JFIF APP0 density fields. Pure (Uint8Array in,
// Uint8Array out). Returns null when no JFIF density is present. Setting DPI
// only rewrites header bytes; the pixels are untouched.
// ---------------------------------------------------------------------------

interface JpegSegment { marker: number; start: number; dataStart: number; end: number }

/**
 * Header segments of a JPEG, in order, stopping at SOS (start of scan)
 * or EOI — entropy-coded data after SOS is never parsed. Pure.
 * Markers with no length field (RSTn, SOI, EOI, TEM) are skipped.
 */
function jpegHeaderSegments(bytes: Uint8Array): JpegSegment[] {
  const segments: JpegSegment[] = [];
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return segments;
  let pos = 2;
  while (pos + 4 <= bytes.length) {
    if (bytes[pos] !== 0xff) break;
    // Skip padding 0xFF bytes before the marker code.
    let markerPos = pos;
    while (markerPos + 1 < bytes.length && bytes[markerPos + 1] === 0xff) markerPos += 1;
    const marker = bytes[markerPos + 1];
    if (marker === 0xda || marker === 0xd9) break; // SOS / EOI: header ends
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      pos = markerPos + 2; // standalone marker, no length
      continue;
    }
    const len = (bytes[markerPos + 2] << 8) | bytes[markerPos + 3];
    if (len < 2 || markerPos + 2 + len > bytes.length) break;
    segments.push({ marker, start: markerPos, dataStart: markerPos + 4, end: markerPos + 2 + len });
    pos = markerPos + 2 + len;
  }
  return segments;
}

function isJfifSegment(bytes: Uint8Array, seg: JpegSegment): boolean {
  return (
    seg.marker === 0xe0 &&
    seg.end - seg.dataStart >= 12 &&
    bytes[seg.dataStart] === 0x4a && bytes[seg.dataStart + 1] === 0x46 &&
    bytes[seg.dataStart + 2] === 0x49 && bytes[seg.dataStart + 3] === 0x46 &&
    bytes[seg.dataStart + 4] === 0x00
  );
}

/**
 * DPI from an EXIF APP1 segment (phone photos often carry EXIF first
 * and no JFIF at all): TIFF IFD0 tags XResolution (0x011A, rational)
 * and ResolutionUnit (0x0128; 2 = inch, 3 = cm). Pure; null when the
 * segment is not EXIF or carries no usable resolution.
 */
function readExifDpi(bytes: Uint8Array, seg: JpegSegment): number | null {
  const d = seg.dataStart;
  // 'Exif\0\0' then TIFF header.
  if (seg.end - d < 14) return null;
  if (bytes[d] !== 0x45 || bytes[d + 1] !== 0x78 || bytes[d + 2] !== 0x69 ||
      bytes[d + 3] !== 0x66 || bytes[d + 4] !== 0 || bytes[d + 5] !== 0) return null;
  const tiff = d + 6;
  const little = bytes[tiff] === 0x49 && bytes[tiff + 1] === 0x49;
  const big = bytes[tiff] === 0x4d && bytes[tiff + 1] === 0x4d;
  if (!little && !big) return null;
  const u16 = (off: number) => (little ? bytes[off] | (bytes[off + 1] << 8) : (bytes[off] << 8) | bytes[off + 1]);
  const u32 = (off: number) =>
    (little
      ? bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)
      : (bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
  if (tiff + 8 > seg.end || u16(tiff + 2) !== 42) return null;
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > seg.end) return null;
  const count = u16(ifd);
  let xRes: number | null = null;
  let unit = 2; // EXIF default when the tag is absent
  for (let i = 0; i < count; i += 1) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > seg.end) break;
    const tag = u16(entry);
    const type = u16(entry + 2);
    if (tag === 0x011a && type === 5) {
      const valueOff = tiff + u32(entry + 8);
      if (valueOff + 8 <= seg.end) {
        const num = u32(valueOff);
        const den = u32(valueOff + 4);
        if (den > 0 && num > 0) xRes = num / den;
      }
    } else if (tag === 0x0128 && type === 3) {
      unit = u16(entry + 8);
    }
  }
  if (xRes === null) return null;
  if (unit === 2) return Math.round(xRes);
  if (unit === 3) return Math.round(xRes * 2.54); // per cm -> dpi
  return null;
}

/**
 * Rewrite EXIF X/YResolution in place (when present) so EXIF-preferring
 * readers do not keep seeing the old DPI after a JFIF rewrite. The
 * ResolutionUnit tag is kept; the rational is converted to match it.
 * Mutates `bytes`; no-op without a usable EXIF segment. Pure apart
 * from the mutation of the caller's copy.
 */
function rewriteExifDpi(bytes: Uint8Array, dpi: number): void {
  for (const seg of jpegHeaderSegments(bytes)) {
    if (seg.marker !== 0xe1) continue;
    const d = seg.dataStart;
    if (seg.end - d < 14) continue;
    if (bytes[d] !== 0x45 || bytes[d + 1] !== 0x78 || bytes[d + 2] !== 0x69 ||
        bytes[d + 3] !== 0x66 || bytes[d + 4] !== 0 || bytes[d + 5] !== 0) continue;
    const tiff = d + 6;
    const little = bytes[tiff] === 0x49 && bytes[tiff + 1] === 0x49;
    const big = bytes[tiff] === 0x4d && bytes[tiff + 1] === 0x4d;
    if (!little && !big) continue;
    const u16 = (off: number) => (little ? bytes[off] | (bytes[off + 1] << 8) : (bytes[off] << 8) | bytes[off + 1]);
    const u32 = (off: number) =>
      (little
        ? bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)
        : (bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
    const put32 = (off: number, v: number) => {
      if (little) { bytes[off] = v & 0xff; bytes[off + 1] = (v >> 8) & 0xff; bytes[off + 2] = (v >> 16) & 0xff; bytes[off + 3] = (v >> 24) & 0xff; }
      else { bytes[off] = (v >> 24) & 0xff; bytes[off + 1] = (v >> 16) & 0xff; bytes[off + 2] = (v >> 8) & 0xff; bytes[off + 3] = v & 0xff; }
    };
    if (tiff + 8 > seg.end || u16(tiff + 2) !== 42) continue;
    const ifd = tiff + u32(tiff + 4);
    if (ifd + 2 > seg.end) continue;
    const count = u16(ifd);
    let unit = 2;
    const resOffsets: number[] = [];
    for (let i = 0; i < count; i += 1) {
      const entry = ifd + 2 + i * 12;
      if (entry + 12 > seg.end) break;
      const tag = u16(entry);
      const type = u16(entry + 2);
      if ((tag === 0x011a || tag === 0x011b) && type === 5) {
        const valueOff = tiff + u32(entry + 8);
        if (valueOff + 8 <= seg.end) resOffsets.push(valueOff);
      } else if (tag === 0x0128 && type === 3) {
        unit = u16(entry + 8);
      }
    }
    // Rational with denominator 100 keeps cm conversion accurate.
    const numerator = unit === 3 ? Math.round((dpi / 2.54) * 100) : dpi * 100;
    for (const off of resOffsets) {
      put32(off, numerator);
      put32(off + 4, 100);
    }
    return;
  }
}

export function readJpegDpi(bytes: Uint8Array): number | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  // Scan every header segment (18 Dec 2026): EXIF-first phone JPEGs
  // have APP1 before (or instead of) the JFIF APP0, so checking only
  // bytes 2-3 reported "not written" for photos that do carry a DPI.
  let exifDpi: number | null = null;
  for (const seg of jpegHeaderSegments(bytes)) {
    if (isJfifSegment(bytes, seg)) {
      const units = bytes[seg.dataStart + 7];
      const xDensity = (bytes[seg.dataStart + 8] << 8) | bytes[seg.dataStart + 9];
      if (xDensity === 0) continue;
      if (units === 1) return xDensity; // dots per inch
      if (units === 2) return Math.round(xDensity * 2.54); // dots per cm -> dpi
      continue; // units 0 = aspect ratio only, no density
    }
    if (seg.marker === 0xe1 && exifDpi === null) exifDpi = readExifDpi(bytes, seg);
  }
  return exifDpi;
}

export function setJpegDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (!Number.isFinite(dpi) || dpi < 1 || dpi > 65535) throw new Error('DPI must be between 1 and 65535');
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Not a JPEG file');
  const d = Math.round(dpi);
  const jfif = jpegHeaderSegments(bytes).find((seg) => isJfifSegment(bytes, seg));
  if (jfif) {
    const out = new Uint8Array(bytes);
    out[jfif.dataStart + 7] = 1; // units: dots per inch
    out[jfif.dataStart + 8] = (d >> 8) & 0xff;
    out[jfif.dataStart + 9] = d & 0xff;
    out[jfif.dataStart + 10] = (d >> 8) & 0xff;
    out[jfif.dataStart + 11] = d & 0xff;
    rewriteExifDpi(out, d);
    return out;
  }
  // No JFIF header (typical EXIF-only phone JPEG): insert a standard
  // 18-byte JFIF APP0 segment right after SOI instead of failing.
  // Pixels and every existing segment stay byte-for-byte.
  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, // APP0, length 16
    0x4a, 0x46, 0x49, 0x46, 0x00, // 'JFIF\0'
    0x01, 0x01, // version 1.1
    0x01, // units: dots per inch
    (d >> 8) & 0xff, d & 0xff, // X density
    (d >> 8) & 0xff, d & 0xff, // Y density
    0x00, 0x00, // no thumbnail
  ]);
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.subarray(2), 2 + app0.length);
  rewriteExifDpi(out, d);
  return out;
}

/** Pixel dimensions from a JPEG SOF0/1/2 segment, or null. Pure. */
export function readJpegPixelSize(bytes: Uint8Array): { width: number; height: number } | null {
  for (const seg of jpegHeaderSegments(bytes)) {
    if (seg.marker !== 0xc0 && seg.marker !== 0xc1 && seg.marker !== 0xc2) continue;
    if (seg.end - seg.dataStart < 5) return null;
    const height = (bytes[seg.dataStart + 1] << 8) | bytes[seg.dataStart + 2];
    const width = (bytes[seg.dataStart + 3] << 8) | bytes[seg.dataStart + 4];
    return width > 0 && height > 0 ? { width, height } : null;
  }
  return null;
}

// ---------------------------------------------------------------------------
// PNG DPI — read/write the pHYs chunk (pixels per metre). Pure. Setting DPI
// inserts a pHYs chunk after IHDR when none exists, or rewrites it in
// place. CRCs are recomputed (CRC-32, IEEE). Pixels untouched.
// ---------------------------------------------------------------------------

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function isPng(bytes: Uint8Array): boolean {
  return bytes.length >= 8 && PNG_SIGNATURE.every((b, i) => bytes[i] === b);
}

function pngChunks(bytes: Uint8Array): Array<{ type: string; start: number; dataStart: number; dataEnd: number; end: number }> {
  const chunks: Array<{ type: string; start: number; dataStart: number; dataEnd: number; end: number }> = [];
  let pos = 8;
  while (pos + 8 <= bytes.length) {
    const len = (bytes[pos] << 24) | (bytes[pos + 1] << 16) | (bytes[pos + 2] << 8) | bytes[pos + 3];
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    const dataStart = pos + 8;
    const dataEnd = dataStart + len;
    const end = dataEnd + 4; // CRC
    if (dataEnd > bytes.length) break;
    chunks.push({ type, start: pos, dataStart, dataEnd, end });
    pos = end;
    if (type === 'IEND') break;
  }
  return chunks;
}

/** Pixel dimensions from a PNG IHDR chunk, or null. Pure. */
export function readPngPixelSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (!isPng(bytes)) return null;
  const ihdr = pngChunks(bytes).find((c) => c.type === 'IHDR');
  if (!ihdr || ihdr.dataEnd - ihdr.dataStart < 8) return null;
  const u32 = (off: number) =>
    ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
  const width = u32(ihdr.dataStart);
  const height = u32(ihdr.dataStart + 4);
  return width > 0 && height > 0 ? { width, height } : null;
}

export function readPngDpi(bytes: Uint8Array): number | null {
  if (!isPng(bytes)) return null;
  for (const chunk of pngChunks(bytes)) {
    if (chunk.type !== 'pHYs') continue;
    if (chunk.dataEnd - chunk.dataStart < 9) return null;
    const unit = bytes[chunk.dataStart + 8];
    if (unit !== 1) return null; // 0 = unknown unit
    const ppm = (bytes[chunk.dataStart] << 24) | (bytes[chunk.dataStart + 1] << 16) | (bytes[chunk.dataStart + 2] << 8) | bytes[chunk.dataStart + 3];
    if (ppm <= 0) return null;
    return Math.round(ppm * 0.0254);
  }
  return null;
}

export function setPngDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (!Number.isFinite(dpi) || dpi < 1 || dpi > 10000) throw new Error('DPI must be between 1 and 10000');
  if (!isPng(bytes)) throw new Error('Not a PNG file');
  const ppm = Math.round(dpi / 0.0254);
  const data = new Uint8Array(9);
  data[0] = (ppm >>> 24) & 0xff;
  data[1] = (ppm >>> 16) & 0xff;
  data[2] = (ppm >>> 8) & 0xff;
  data[3] = ppm & 0xff;
  data[4] = data[0];
  data[5] = data[1];
  data[6] = data[2];
  data[7] = data[3];
  data[8] = 1; // unit: metre
  const typeBytes = new Uint8Array([0x70, 0x48, 0x59, 0x73]); // 'pHYs'
  const crcInput = new Uint8Array(4 + 9);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, 4);
  const crc = crc32(crcInput);
  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  chunk[0] = 0;
  chunk[1] = 0;
  chunk[2] = 0;
  chunk[3] = 9;
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);
  chunk[17] = (crc >>> 24) & 0xff;
  chunk[18] = (crc >>> 16) & 0xff;
  chunk[19] = (crc >>> 8) & 0xff;
  chunk[20] = crc & 0xff;

  const chunks = pngChunks(bytes);
  const phys = chunks.find((c) => c.type === 'pHYs');
  if (phys) {
    // Rewrite in place (same 21-byte chunk shape).
    const out = new Uint8Array(bytes);
    out.set(chunk, phys.start);
    return out;
  }
  const ihdr = chunks.find((c) => c.type === 'IHDR');
  if (!ihdr) throw new Error('PNG has no IHDR chunk');
  const out = new Uint8Array(bytes.length + chunk.length);
  out.set(bytes.subarray(0, ihdr.end), 0);
  out.set(chunk, ihdr.end);
  out.set(bytes.subarray(ihdr.end), ihdr.end + chunk.length);
  return out;
}

// ---------------------------------------------------------------------------
// PNG -> ICO. Pure: embeds the PNG bytes as the ICO image data (Vista+
// PNG-compressed ICO entries). `sizes` lists the icon sizes to include;
// each entry re-uses the same PNG bytes (browsers scale). Throws when the
// input is not a PNG.
// ---------------------------------------------------------------------------

export function pngToIco(pngBytes: Uint8Array, sizes: number[] = [16, 32, 48]): Uint8Array {
  if (pngBytes.length < 8 || !PNG_SIGNATURE.every((b, i) => pngBytes[i] === b)) {
    throw new Error('Not a PNG file — an ICO can only be built from a PNG here');
  }
  const clean = sizes.filter((s) => Number.isInteger(s) && s >= 1 && s <= 256);
  if (clean.length === 0) throw new Error('At least one icon size is required');
  const headerLen = 6 + clean.length * 16;
  const out = new Uint8Array(headerLen + clean.length * pngBytes.length);
  out[0] = 0;
  out[1] = 0;
  out[2] = 1; // ICO type
  out[3] = 0;
  out[4] = clean.length & 0xff;
  out[5] = (clean.length >> 8) & 0xff;
  clean.forEach((size, i) => {
    const off = 6 + i * 16;
    out[off] = size >= 256 ? 0 : size; // 0 means 256
    out[off + 1] = size >= 256 ? 0 : size;
    out[off + 2] = 0; // colour count
    out[off + 3] = 0; // reserved
    out[off + 4] = 1; // planes
    out[off + 5] = 0;
    out[off + 6] = 32; // bits per pixel
    out[off + 7] = 0;
    const len = pngBytes.length;
    out[off + 8] = len & 0xff;
    out[off + 9] = (len >> 8) & 0xff;
    out[off + 10] = (len >> 16) & 0xff;
    out[off + 11] = (len >> 24) & 0xff;
    const dataOff = headerLen + i * pngBytes.length;
    out[off + 12] = dataOff & 0xff;
    out[off + 13] = (dataOff >> 8) & 0xff;
    out[off + 14] = (dataOff >> 16) & 0xff;
    out[off + 15] = (dataOff >> 24) & 0xff;
    out.set(pngBytes, dataOff);
  });
  return out;
}

// ---------------------------------------------------------------------------
// Pixelate an ImageData in place (pure pixel math, no DOM). Each block of
// blockPx x blockPx is filled with its top-left pixel's colour.
// ---------------------------------------------------------------------------

export function pixelateImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  blockPx: number,
): void {
  const block = Math.max(2, Math.floor(blockPx));
  for (let y = 0; y < height; y += block) {
    for (let x = 0; x < width; x += block) {
      const src = (y * width + x) * 4;
      const r = data[src];
      const g = data[src + 1];
      const b = data[src + 2];
      const a = data[src + 3];
      const yEnd = Math.min(y + block, height);
      const xEnd = Math.min(x + block, width);
      for (let yy = y; yy < yEnd; yy += 1) {
        for (let xx = x; xx < xEnd; xx += 1) {
          const i = (yy * width + xx) * 4;
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
          data[i + 3] = a;
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Browser-only DOM helpers.
// ---------------------------------------------------------------------------

/** Load an image file into a real HTMLImageElement (valid drawImage source). */
export function loadImageFromFile(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this image — it may be corrupt or in an unsupported format'));
    };
    img.src = url;
  });
}

/** Canvas -> Blob (JPEG/WebP/PNG). */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode the image — try a different format'));
    }, type, quality);
  });
}

/**
 * Trigger a browser download for a Blob; returns the object URL for reuse.
 *
 * v0.2.7 (A1): inside the Capacitor app a WebView cannot download
 * blob: URLs, so the anchor click below would silently do nothing.
 * In-app the file goes through the native path instead (app cache +
 * system share sheet) and the anchor click is skipped — the object
 * URL is still created and returned, because callers may reuse it
 * (preview). The browser keeps the anchor download.
 */
export function downloadBlob(blob: Blob, filename: string): string {
  const url = URL.createObjectURL(blob);
  if (isNativeApp()) {
    void downloadBlobInApp(blob, filename);
    return url;
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return url;
}
