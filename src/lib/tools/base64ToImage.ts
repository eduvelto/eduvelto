// Eduvelto — Base64 to Image tool logic (6 Dec 2026, Images batch).
//
// Decodes a pasted data URL or bare Base64 string back into an image
// file. The input may arrive bare, as a full data URL, URL-safe
// Base64, or still inside an <img> tag or CSS rule — line breaks are
// ignored. The real format is read from the file signature (magic
// bytes), not from the label in the data URL, so a PNG mislabelled
// as JPEG still saves as PNG. Pure — no DOM — so it is unit-testable
// in Node.

export const BASE64_MAX_CHARS = 5_000_000;

export type ImageFormatId =
  | 'png' | 'jpeg' | 'gif' | 'webp' | 'bmp' | 'ico' | 'tiff' | 'avif' | 'heic' | 'svg';

export interface DetectedImageFormat {
  format: ImageFormatId;
  mime: string;
  extension: string;
}

const FORMATS: Record<ImageFormatId, { mime: string; extension: string }> = {
  png: { mime: 'image/png', extension: 'png' },
  jpeg: { mime: 'image/jpeg', extension: 'jpg' },
  gif: { mime: 'image/gif', extension: 'gif' },
  webp: { mime: 'image/webp', extension: 'webp' },
  bmp: { mime: 'image/bmp', extension: 'bmp' },
  ico: { mime: 'image/x-icon', extension: 'ico' },
  tiff: { mime: 'image/tiff', extension: 'tiff' },
  avif: { mime: 'image/avif', extension: 'avif' },
  heic: { mime: 'image/heic', extension: 'heic' },
  svg: { mime: 'image/svg+xml', extension: 'svg' },
};

/** Pull a data URL out of pasted text (bare, or inside HTML/CSS). */
export function extractDataUrl(text: string): { mimeHint: string | null; base64: string } | null {
  if (typeof text !== 'string') return null;
  // A data URL that is NOT base64 (e.g. percent-encoded SVG,
  // data:image/svg+xml,%3Csvg...) must not be silently truncated at
  // the first % and decoded as garbage — reject it honestly.
  // Parameters before ;base64 (charset etc.) are allowed, and line
  // breaks inside the payload are ignored as promised.
  const dataUrl = text.match(/data:([^,]*),([\s\S]*)/i);
  if (dataUrl) {
    const header = dataUrl[1];
    const parts = header.split(';').map((p) => p.trim().toLowerCase());
    if (!parts.includes('base64')) return null;
    const mimeHint = parts[0] || null;
    // Payload runs to the first quote/bracket that ends an HTML/CSS
    // snippet; whitespace inside it is line wrapping, not the end.
    const payload = dataUrl[2].split(/["')\]}>]/)[0].replace(/\s+/g, '');
    if (!/^[A-Za-z0-9+/=_-]+$/.test(payload)) return null;
    return { mimeHint, base64: payload };
  }
  const cleaned = text.replace(/\s+/g, '');
  if (cleaned.length === 0) return null;
  // Bare Base64: only the Base64 alphabet (standard or URL-safe).
  if (!/^[A-Za-z0-9+/=_-]+$/.test(cleaned)) return null;
  return { mimeHint: null, base64: cleaned };
}

/** Base64 (standard or URL-safe, padding optional) -> bytes. Pure. */
export function decodeBase64ToBytes(base64: string): Uint8Array {
  if (typeof base64 !== 'string') {
    throw new Error('Nothing to decode — paste a Base64 string or data URL');
  }
  const cleaned = base64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (cleaned.length === 0) throw new Error('Nothing to decode — paste a Base64 string or data URL');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) || cleaned.replace(/=+$/, '').length % 4 === 1) {
    // A lone trailing character (length % 4 === 1) can never be
    // valid Base64 — it means the string was truncated.
    throw new Error('This does not look like Base64 — check for stray characters');
  }
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Map<string, number>();
  for (let i = 0; i < alphabet.length; i += 1) lookup.set(alphabet[i], i);
  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  const out: number[] = [];
  for (let i = 0; i < padded.length; i += 4) {
    const a = lookup.get(padded[i]);
    const b = lookup.get(padded[i + 1]);
    const c = padded[i + 2] === '=' ? 0 : lookup.get(padded[i + 2]);
    const d = padded[i + 3] === '=' ? 0 : lookup.get(padded[i + 3]);
    if (a === undefined || b === undefined || c === undefined || d === undefined) {
      throw new Error('This does not look like Base64 — check for stray characters');
    }
    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    out.push((triple >> 16) & 0xff);
    if (padded[i + 2] !== '=') out.push((triple >> 8) & 0xff);
    if (padded[i + 3] !== '=') out.push(triple & 0xff);
  }
  return new Uint8Array(out);
}

function startsWith(bytes: Uint8Array, prefix: number[]): boolean {
  return prefix.every((b, i) => bytes[i] === b);
}

function asciiAt(bytes: Uint8Array, offset: number, text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * Identify an image from its file signature, not from any label.
 * Returns null when the bytes are not a recognised image — the
 * decoded text may be a PDF, a font, or plain text that was Base64
 * encoded. SVG has no binary signature: it is recognised from its
 * text start (`<svg` or an XML declaration followed by `<svg`).
 */
export function detectImageFormat(bytes: Uint8Array): DetectedImageFormat | null {
  const id = (format: ImageFormatId): DetectedImageFormat => ({
    format,
    mime: FORMATS[format].mime,
    extension: FORMATS[format].extension,
  });
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return id('png');
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return id('jpeg');
  if (asciiAt(bytes, 0, 'GIF87a') || asciiAt(bytes, 0, 'GIF89a')) return id('gif');
  if (bytes.length >= 12 && asciiAt(bytes, 0, 'RIFF') && asciiAt(bytes, 8, 'WEBP')) return id('webp');
  if (startsWith(bytes, [0x42, 0x4d])) return id('bmp');
  if (startsWith(bytes, [0x00, 0x00, 0x01, 0x00])) return id('ico');
  if (
    startsWith(bytes, [0x49, 0x49, 0x2a, 0x00]) ||
    startsWith(bytes, [0x4d, 0x4d, 0x00, 0x2a])
  ) return id('tiff');
  // ISO-BMFF: "ftyp" box at offset 4, brand at offset 8.
  if (bytes.length >= 12 && asciiAt(bytes, 4, 'ftyp')) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === 'avif' || brand === 'avis') return id('avif');
    if (brand === 'heic' || brand === 'heix' || brand === 'hevc' || brand === 'hevx' || brand === 'mif1' || brand === 'msf1') return id('heic');
  }
  // SVG: text that starts with <svg, or an XML declaration / comment before it.
  const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, Math.min(bytes.length, 1024)));
  const stripped = head
    .replace(/^\uFEFF/, '')
    .replace(/^\s*(<\?xml[^?]*\?>\s*)?(<!DOCTYPE[^>]*>\s*)?(<!--[\s\S]*?-->\s*)?/i, '');
  if (/^<svg[\s>]/i.test(stripped)) return id('svg');
  return null;
}

/** "my-icon" + png -> "my-icon.png". */
export function imageFileName(stem: string, format: DetectedImageFormat): string {
  // Never "image.undefined": the extension must be a known one.
  const known = Object.prototype.hasOwnProperty.call(FORMATS, format?.format)
    ? FORMATS[format.format]
    : null;
  const extension = known ? known.extension : 'bin';
  const clean = (typeof stem === 'string' ? stem : '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^\.+/, '')
    .replace(/\.+$/, '')
    .slice(0, 100)
    .trim() || 'image';
  return `${clean}.${extension}`;
}
