// Eduvelto — File to Base64 logic (6 Dec 2026, Files batch).
//
// Turns any file into Base64 text, a data URL, a CSS url() or an
// HTML img tag — mirroring the PrintxPDF File to Base64 page.
// Base64 uses four characters for every three bytes, so the text
// is about a third larger than the file. The MIME type in the data
// URL comes from the browser's report for the file, or from the
// file's first bytes when the browser does not know. Pure (the
// encoder is hand-rolled, no atob/btoa dependency), unit-testable
// in Node. No file-size cap (22 Dec 2026): any size is attempted;
// a file too large for the device fails with an honest error.

export type Base64OutputFormat = 'plain' | 'data-url' | 'css' | 'html';

/** Hand-rolled Base64 encoder — works in the browser and in Node. */
export function bytesToBase64(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (b0 << 16) | (b1 << 8) | b2;
    out += alphabet[(triple >> 18) & 0x3f];
    out += alphabet[(triple >> 12) & 0x3f];
    out += i + 1 < bytes.length ? alphabet[(triple >> 6) & 0x3f] : '=';
    out += i + 2 < bytes.length ? alphabet[triple & 0x3f] : '=';
  }
  return out;
}

/** Wrap Base64 at `width` characters per line (76, as email expects). */
export function wrapBase64(base64: string, width = 76): string {
  if (!Number.isInteger(width) || width <= 0) return base64;
  const lines: string[] = [];
  for (let i = 0; i < base64.length; i += width) {
    lines.push(base64.slice(i, i + width));
  }
  return lines.join('\n');
}

export function buildDataUrl(mime: string, base64: string): string {
  // Only a plain type/subtype may be interpolated into the snippet.
  const safeMime = /^[\w.+-]+\/[\w.+-]+$/.test(mime.trim()) ? mime.trim() : 'application/octet-stream';
  return `data:${safeMime};base64,${base64}`;
}

export function buildCssUrl(mime: string, base64: string): string {
  return `url("${buildDataUrl(mime, base64)}")`;
}

export function buildImgTag(mime: string, base64: string, fileName: string): string {
  const alt = fileName.split(/[\\/]/).pop() ?? 'image';
  const safeAlt = alt
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return `<img src="${buildDataUrl(mime, base64)}" alt="${safeAlt}">`;
}

/** Build the chosen output from raw Base64 and a MIME type. */
export function formatBase64Output(
  base64: string,
  mime: string,
  format: Base64OutputFormat,
  fileName: string,
  wrapAt76: boolean,
): string {
  const text = wrapAt76 && format === 'plain' ? wrapBase64(base64) : base64;
  switch (format) {
    case 'data-url':
      return buildDataUrl(mime, base64);
    case 'css':
      return buildCssUrl(mime, base64);
    case 'html':
      return buildImgTag(mime, base64, fileName);
    default:
      return text;
  }
}

/** Roughly how large the Base64 text will be for a file of this size. */
export function base64OutputSize(bytes: number): number {
  return Math.ceil(bytes / 3) * 4;
}
