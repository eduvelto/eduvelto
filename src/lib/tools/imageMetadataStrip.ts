// Eduvelto — Remove AI Metadata tool logic (6 Dec 2026, Images batch).
//
// A canvas re-encode keeps only the visible pixels: EXIF, IPTC, XMP
// and embedded C2PA / Content Credentials (JUMBF) records are left
// behind, because the new file is written from decoded pixels, not
// copied from the source bytes. The re-encode itself is DOM work
// (loadImageFromFile / canvasToBlob in imageCanvas.ts); this file
// holds the pure, Node-testable parts: marker detection on raw bytes
// (so the UI can say what was found), input validation and output
// naming. The original file is never changed.

export const STRIP_MAX_MB = 10;

export type StripFormat = 'png' | 'jpeg' | 'webp';

export interface MetadataMarkers {
  /** JPEG APP1 EXIF block, or a TIFF header. */
  exif: boolean;
  /** Adobe XMP packet. */
  xmp: boolean;
  /** C2PA / Content Credentials JUMBF box. */
  jumbf: boolean;
  /** Photoshop IPTC / IRB block. */
  iptc: boolean;
}

function bytesContain(bytes: Uint8Array, needle: string): boolean {
  const n = needle.length;
  if (n === 0 || bytes.length < n) return false;
  outer: for (let i = 0; i <= bytes.length - n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (bytes[i + j] !== needle.charCodeAt(j)) continue outer;
    }
    return true;
  }
  return false;
}

function hasExif(bytes: Uint8Array): boolean {
  // JPEG APP1 "Exif\0\0" right after SOI, or a bare TIFF header.
  if (bytesContain(bytes, 'Exif\0\0')) return true;
  if (bytes.length >= 4) {
    const little = bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0x00;
    const big = bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2a;
    if (little || big) return true;
  }
  return false;
}

/**
 * Scan raw file bytes for the metadata blocks a canvas re-encode
 * drops. Pure — no DOM. Only the first 256 KB are scanned: every
 * marker here lives in a file header, never in the pixel data.
 */
export function detectMetadataMarkers(bytes: Uint8Array): MetadataMarkers {
  const head = bytes.subarray(0, Math.min(bytes.length, 256 * 1024));
  return {
    exif: hasExif(head),
    xmp: bytesContain(head, 'http://ns.adobe.com/xap/1.0/') || bytesContain(head, '<x:xmpmeta'),
    jumbf: bytesContain(head, 'jumbf') || bytesContain(head, 'c2pa'),
    iptc: bytesContain(head, '8BIM') || bytesContain(head, 'Photoshop 3.0'),
  };
}

export function hasAnyMetadata(markers: MetadataMarkers): boolean {
  return markers.exif || markers.xmp || markers.jumbf || markers.iptc;
}

export function metadataSummary(markers: MetadataMarkers): string[] {
  const found: string[] = [];
  if (markers.exif) found.push('EXIF');
  if (markers.iptc) found.push('IPTC');
  if (markers.xmp) found.push('XMP');
  if (markers.jumbf) found.push('C2PA');
  return found;
}

/** Canvas-decodable image types (HEIC is not decodable by canvas in most browsers). */
export function isSupportedStripImage(file: Blob, name?: string): boolean {
  if (['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp'].includes(file.type)) return true;
  return typeof name === 'string' && /\.(png|jpe?g|webp|gif|bmp)$/i.test(name);
}

export function validateStripFormat(format: string): asserts format is StripFormat {
  if (format !== 'png' && format !== 'jpeg' && format !== 'webp') {
    throw new Error('Output format must be PNG, JPG or WebP');
  }
}

/** "photo.heic" -> "photo-clean.png"; strips directories too. */
export function stripOutputName(fileName: string, format: StripFormat): string {
  validateStripFormat(format);
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.[^.]+$/, '') || 'image';
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `${stem.replace(/[\\/:*?"<>|]/g, '_')}-clean.${ext}`;
}

export function stripMime(format: StripFormat): string {
  return format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';
}
