// Eduvelto — Base64 to File logic (6 Dec 2026, Files batch).
//
// Decodes Base64 text or a data URL back into the original file —
// mirroring the PrintxPDF Base64 to File page. The real type is
// detected from the decoded bytes (fileTypeDetector.ts), so the
// file gets the right extension even when the text gives no hint.
// Accepts standard or URL-safe Base64, with or without padding and
// line breaks; data URLs without ";base64" hold percent-encoded
// text and are decoded too. Pure except for the file-type sniffing
// it reuses; unit-testable in Node. Nothing is uploaded.

import { decodeBase64ToBytes } from './base64ToImage';
import { detectFileType, type DetectedFileType } from './fileTypeDetector';

export const BASE64_TO_FILE_MAX_CHARS = 5_000_000;

export interface DecodedFile {
  bytes: Uint8Array;
  detected: DetectedFileType | null;
  /** MIME from the data URL label, when one was given. */
  mimeHint: string | null;
  suggestedName: string;
}

/** Position of the first character outside the Base64 alphabet, or -1. */
export function findInvalidBase64Char(text: string): number {
  const cleaned = text.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (/[A-Za-z0-9+/]/.test(ch)) continue;
    if (ch === '=' && i >= cleaned.length - 2) continue;
    return i;
  }
  return -1;
}

/**
 * Pull the Base64 payload out of pasted text. Handles a full data
 * URL (with or without ";base64"), a data URL still inside an HTML
 * or CSS snippet, and bare Base64. Returns null when no payload
 * can be found.
 */
export function extractBase64Payload(text: string): { mimeHint: string | null; base64: string; isText: boolean } | null {
  // Base64 data URL — capture only the Base64 alphabet, so a data
  // URL still inside an <img> tag or CSS rule stops at the quote.
  // Parameters such as ;charset=utf-8 may sit before ;base64 / the comma.
  const b64Url = text.match(/data:([^;,]*)(?:;[^,]*?)?;base64,([A-Za-z0-9+/=_-]+)/i);
  if (b64Url) return { mimeHint: b64Url[1] || null, base64: b64Url[2], isText: false };
  // Non-base64 data URL: percent-encoded text up to a quote. Spaces
  // are part of the text when the URL stands on its own.
  const textUrl = text.match(/data:([^;,]*)(?:;[^,]*?)?,([^"']*)/i);
  if (textUrl) return { mimeHint: textUrl[1] || null, base64: '', isText: true };
  const cleaned = text.replace(/\s+/g, '');
  if (cleaned.length === 0) return null;
  // Bare text: hand it through even with stray characters — the
  // decoder reports the position of the first bad one.
  return { mimeHint: null, base64: cleaned, isText: false };
}

/** "my file" -> "my_file"; never empty. */
export function sanitizeFileStem(stem: string): string {
  const clean = stem.trim().replace(/[\\/:*?"<>|]/g, '_') || 'decoded';
  return clean;
}

/**
 * Decode pasted text into a file. When the text is a non-base64
 * data URL (percent-encoded text), the text itself is returned as
 * UTF-8 bytes. Throws a plain-language error naming the position
 * of the first bad character when the text is not Base64.
 */
export function decodeBase64ToFile(text: string, fileStem = ''): DecodedFile {
  const trimmed = text.trim();
  if (trimmed.length === 0) throw new Error('Paste a Base64 string or data URL first');
  if (trimmed.length > BASE64_TO_FILE_MAX_CHARS) {
    throw new Error('The text is too long — keep it under 5,000,000 characters');
  }
  const extracted = extractBase64Payload(trimmed);
  if (!extracted) throw new Error('No Base64 found in this text — check the pasted text');
  let bytes: Uint8Array;
  if (extracted.isText) {
    // Non-base64 data URL: the payload is percent-encoded text.
    const dataUrl = trimmed.match(/data:([^;,]*)(?:;[^,]*?)?,([^"']*)/i);
    let decoded: string;
    try {
      decoded = decodeURIComponent(dataUrl?.[2]?.trim() ?? '');
    } catch {
      throw new Error('The data URL has a broken % escape — check the pasted text');
    }
    bytes = new TextEncoder().encode(decoded);
  } else {
    const badAt = findInvalidBase64Char(extracted.base64);
    if (badAt >= 0) {
      throw new Error(`Character ${badAt + 1} is not part of Base64 — check for a stray quote or comma`);
    }
    try {
      bytes = decodeBase64ToBytes(extracted.base64);
    } catch {
      throw new Error('This does not look like Base64 — check for stray characters');
    }
  }
  const { detected } = detectFileType(bytes);
  const extension = detected?.extensions[0] ?? 'bin';
  const stem = sanitizeFileStem(fileStem);
  return {
    bytes,
    detected,
    mimeHint: extracted.mimeHint,
    suggestedName: `${stem}.${extension}`,
  };
}
