// Eduvelto — File Type Detector logic (6 Dec 2026, Files batch).
//
// Identifies a file's real type from its first bytes (magic bytes),
// not from its name — mirroring the PrintxPDF File Type Detector
// page, which recognises over 60 formats. ZIP-based formats (DOCX,
// XLSX, PPTX, EPUB, JAR, APK, ODT…) are all ZIP archives inside,
// so they are told apart by the names in the archive's central
// directory (shared parser in zipExtract.ts). Text is recognised
// from a byte-order mark or from valid UTF-8. Pure, no DOM, so it
// is unit-testable in Node. Nothing is uploaded; only the start of
// each file is read.

import { inspectZip } from './zipExtract';

export interface DetectedFileType {
  /** Short id, e.g. "pdf". */
  id: string;
  /** Display name, e.g. "PDF document". */
  label: string;
  mime: string;
  /** Usual extensions, first one is the canonical one. */
  extensions: string[];
  /** Broad family for the result tiles. */
  category: 'image' | 'audio' | 'video' | 'document' | 'archive' | 'executable' | 'font' | 'data' | 'text';
}

export interface FileTypeResult {
  detected: DetectedFileType | null;
  /** Hex of the first bytes, for the "show details" option. */
  hexPreview: string;
  /** How the file's own extension compares with the detected type. */
  match: 'match' | 'mismatch' | 'no-extension' | 'unknown';
}

interface Signature {
  id: string;
  label: string;
  mime: string;
  extensions: string[];
  category: DetectedFileType['category'];
  /** Bytes that must match at `offset` (0 by default). */
  bytes: number[];
  offset?: number;
  /** Plain-text prefix that must match at `textOffset` (defaults to just after `bytes`). */
  text?: string;
  textOffset?: number;
}

const S: (bytes: number[], rest: Omit<Signature, 'bytes'>) => Signature = (bytes, rest) => ({
  bytes,
  ...rest,
});

/** Offset is in bytes from the start of the file. */
const SIGNATURES: Signature[] = [
  // --- Images ---
  S([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], { id: 'png', label: 'PNG image', mime: 'image/png', extensions: ['png'], category: 'image' }),
  S([0xff, 0xd8, 0xff], { id: 'jpeg', label: 'JPEG image', mime: 'image/jpeg', extensions: ['jpg', 'jpeg'], category: 'image' }),
  S([0x47, 0x49, 0x46, 0x38], { id: 'gif', label: 'GIF image', mime: 'image/gif', extensions: ['gif'], category: 'image' }),
  S([0x52, 0x49, 0x46, 0x46], { id: 'webp', label: 'WebP image', mime: 'image/webp', extensions: ['webp'], category: 'image', text: 'WEBP', textOffset: 8 }),
  S([0x42, 0x4d], { id: 'bmp', label: 'BMP image', mime: 'image/bmp', extensions: ['bmp'], category: 'image' }),
  S([0x00, 0x00, 0x01, 0x00], { id: 'ico', label: 'Windows icon', mime: 'image/x-icon', extensions: ['ico'], category: 'image' }),
  S([0x49, 0x49, 0x2a, 0x00], { id: 'tiff', label: 'TIFF image', mime: 'image/tiff', extensions: ['tif', 'tiff'], category: 'image' }),
  S([0x4d, 0x4d, 0x00, 0x2a], { id: 'tiff', label: 'TIFF image', mime: 'image/tiff', extensions: ['tif', 'tiff'], category: 'image' }),
  S([0x38, 0x42, 0x50, 0x53], { id: 'psd', label: 'Photoshop document', mime: 'image/vnd.adobe.photoshop', extensions: ['psd'], category: 'image' }),
  S([0x44, 0x44, 0x53, 0x20], { id: 'dds', label: 'DirectDraw surface', mime: 'image/vnd.ms-dds', extensions: ['dds'], category: 'image' }),
  S([0xff, 0x0a], { id: 'jxl', label: 'JPEG XL image', mime: 'image/jxl', extensions: ['jxl'], category: 'image' }),
  S([0x00, 0x00, 0x00, 0x0c, 0x4a, 0x58, 0x4c, 0x20, 0x0d, 0x0a, 0x87, 0x0a], { id: 'jxl', label: 'JPEG XL image', mime: 'image/jxl', extensions: ['jxl'], category: 'image' }),
  S([0x76, 0x2f, 0x31, 0x01], { id: 'exr', label: 'OpenEXR image', mime: 'image/x-exr', extensions: ['exr'], category: 'image' }),
  // ISO-BMFF brands live at offset 4 ("ftyp" box); brand at offset 8.
  S([0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66], { id: 'avif', label: 'AVIF image', mime: 'image/avif', extensions: ['avif'], category: 'image', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63], { id: 'heic', label: 'HEIC image', mime: 'image/heic', extensions: ['heic'], category: 'image', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x6d, 0x69, 0x66, 0x31], { id: 'heic', label: 'HEIC image', mime: 'image/heic', extensions: ['heic'], category: 'image', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x76, 0x63], { id: 'heic', label: 'HEIC image', mime: 'image/heic', extensions: ['heic'], category: 'image', offset: 4 }),
  // --- Audio ---
  S([0x49, 0x44, 0x33], { id: 'mp3', label: 'MP3 audio', mime: 'audio/mpeg', extensions: ['mp3'], category: 'audio' }),
  S([0xff, 0xfb], { id: 'mp3', label: 'MP3 audio', mime: 'audio/mpeg', extensions: ['mp3'], category: 'audio' }),
  S([0xff, 0xf3], { id: 'mp3', label: 'MP3 audio', mime: 'audio/mpeg', extensions: ['mp3'], category: 'audio' }),
  S([0xff, 0xf2], { id: 'mp3', label: 'MP3 audio', mime: 'audio/mpeg', extensions: ['mp3'], category: 'audio' }),
  S([0x52, 0x49, 0x46, 0x46], { id: 'wav', label: 'WAV audio', mime: 'audio/wav', extensions: ['wav'], category: 'audio', text: 'WAVE', textOffset: 8 }),
  S([0x66, 0x4c, 0x61, 0x43], { id: 'flac', label: 'FLAC audio', mime: 'audio/flac', extensions: ['flac'], category: 'audio' }),
  S([0x4f, 0x67, 0x67, 0x53], { id: 'ogg', label: 'Ogg audio', mime: 'audio/ogg', extensions: ['ogg', 'oga', 'opus'], category: 'audio' }),
  S([0x4d, 0x54, 0x68, 0x64], { id: 'midi', label: 'MIDI music', mime: 'audio/midi', extensions: ['mid', 'midi'], category: 'audio' }),
  S([0x4d, 0x41, 0x43, 0x20], { id: 'ape', label: 'Monkey\u2019s Audio', mime: 'audio/ape', extensions: ['ape'], category: 'audio' }),
  // --- Video ---
  S([0x1a, 0x45, 0xdf, 0xa3], { id: 'mkv', label: 'Matroska video', mime: 'video/x-matroska', extensions: ['mkv', 'webm'], category: 'video' }),
  S([0x52, 0x49, 0x46, 0x46], { id: 'avi', label: 'AVI video', mime: 'video/x-msvideo', extensions: ['avi'], category: 'video', text: 'AVI ', textOffset: 8 }),
  S([0x46, 0x4c, 0x56, 0x01], { id: 'flv', label: 'Flash video', mime: 'video/x-flv', extensions: ['flv'], category: 'video' }),
  S([0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d], { id: 'mp4', label: 'MP4 video', mime: 'video/mp4', extensions: ['mp4'], category: 'video', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x56, 0x20], { id: 'mp4', label: 'MP4 video', mime: 'video/mp4', extensions: ['mp4', 'm4v'], category: 'video', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x41, 0x20], { id: 'm4a', label: 'M4A audio', mime: 'audio/mp4', extensions: ['m4a'], category: 'audio', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20], { id: 'mov', label: 'QuickTime video', mime: 'video/quicktime', extensions: ['mov'], category: 'video', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x33, 0x67, 0x70, 0x35], { id: '3gp', label: '3GP video', mime: 'video/3gpp', extensions: ['3gp'], category: 'video', offset: 4 }),
  S([0x66, 0x74, 0x79, 0x70, 0x33, 0x67, 0x70, 0x34], { id: '3gp', label: '3GP video', mime: 'video/3gpp', extensions: ['3gp'], category: 'video', offset: 4 }),
  S([0x30, 0x26, 0xb2, 0x75, 0x8e, 0x66, 0xcf, 0x11], { id: 'wmv', label: 'Windows Media video', mime: 'video/x-ms-wmv', extensions: ['wmv', 'wma', 'asf'], category: 'video' }),
  // --- Documents ---
  S([0x25, 0x50, 0x44, 0x46, 0x2d], { id: 'pdf', label: 'PDF document', mime: 'application/pdf', extensions: ['pdf'], category: 'document' }),
  S([0x7b, 0x5c, 0x72, 0x74, 0x66], { id: 'rtf', label: 'Rich Text document', mime: 'application/rtf', extensions: ['rtf'], category: 'document' }),
  S([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], { id: 'doc', label: 'Word document (old format)', mime: 'application/msword', extensions: ['doc', 'xls', 'ppt'], category: 'document' }),
  // --- Archives & compression ---
  S([0x50, 0x4b, 0x03, 0x04], { id: 'zip', label: 'ZIP archive', mime: 'application/zip', extensions: ['zip'], category: 'archive' }),
  S([0x50, 0x4b, 0x05, 0x06], { id: 'zip', label: 'ZIP archive (empty)', mime: 'application/zip', extensions: ['zip'], category: 'archive' }),
  S([0x50, 0x4b, 0x07, 0x08], { id: 'zip', label: 'ZIP archive (spanned)', mime: 'application/zip', extensions: ['zip'], category: 'archive' }),
  S([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00], { id: 'rar', label: 'RAR archive', mime: 'application/vnd.rar', extensions: ['rar'], category: 'archive' }),
  S([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00], { id: 'rar', label: 'RAR archive', mime: 'application/vnd.rar', extensions: ['rar'], category: 'archive' }),
  S([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c], { id: '7z', label: '7-Zip archive', mime: 'application/x-7z-compressed', extensions: ['7z'], category: 'archive' }),
  S([0x1f, 0x8b], { id: 'gz', label: 'gzip archive', mime: 'application/gzip', extensions: ['gz'], category: 'archive' }),
  S([0x42, 0x5a, 0x68], { id: 'bz2', label: 'bzip2 archive', mime: 'application/x-bzip2', extensions: ['bz2'], category: 'archive' }),
  S([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00], { id: 'xz', label: 'XZ archive', mime: 'application/x-xz', extensions: ['xz'], category: 'archive' }),
  S([0x28, 0xb5, 0x2f, 0xfd], { id: 'zst', label: 'Zstandard archive', mime: 'application/zstd', extensions: ['zst'], category: 'archive' }),
  S([0x75, 0x73, 0x74, 0x61, 0x72], { id: 'tar', label: 'TAR archive', mime: 'application/x-tar', extensions: ['tar'], category: 'archive', offset: 257 }),
  S([0x4d, 0x53, 0x43, 0x46], { id: 'cab', label: 'Cabinet archive', mime: 'application/vnd.ms-cab-compressed', extensions: ['cab'], category: 'archive' }),
  S([0x43, 0x44, 0x30, 0x30, 0x31], { id: 'iso', label: 'Disc image (ISO)', mime: 'application/x-iso9660-image', extensions: ['iso'], category: 'archive', offset: 32769 }),
  // --- Executables & code ---
  S([0x4d, 0x5a], { id: 'exe', label: 'Windows program', mime: 'application/x-msdownload', extensions: ['exe', 'dll', 'sys'], category: 'executable' }),
  S([0x7f, 0x45, 0x4c, 0x46], { id: 'elf', label: 'Linux program', mime: 'application/x-executable', extensions: ['elf', 'so', 'bin'], category: 'executable' }),
  S([0xfe, 0xed, 0xfa, 0xce], { id: 'macho', label: 'macOS program', mime: 'application/x-mach-binary', extensions: ['dylib'], category: 'executable' }),
  S([0xfe, 0xed, 0xfa, 0xcf], { id: 'macho', label: 'macOS program (64-bit)', mime: 'application/x-mach-binary', extensions: ['dylib'], category: 'executable' }),
  S([0xca, 0xfe, 0xba, 0xbe], { id: 'macho-fat', label: 'macOS universal binary', mime: 'application/x-mach-binary', extensions: ['dylib'], category: 'executable' }),
  S([0x64, 0x65, 0x78, 0x0a], { id: 'dex', label: 'Android Dalvik executable', mime: 'application/x-dex', extensions: ['dex'], category: 'executable' }),
  S([0x00, 0x61, 0x73, 0x6d], { id: 'wasm', label: 'WebAssembly module', mime: 'application/wasm', extensions: ['wasm'], category: 'executable' }),
  // --- Fonts ---
  S([0x00, 0x01, 0x00, 0x00, 0x00], { id: 'ttf', label: 'TrueType font', mime: 'font/ttf', extensions: ['ttf'], category: 'font' }),
  S([0x4f, 0x54, 0x54, 0x4f], { id: 'otf', label: 'OpenType font', mime: 'font/otf', extensions: ['otf'], category: 'font' }),
  S([0x77, 0x4f, 0x46, 0x46], { id: 'woff', label: 'WOFF font', mime: 'font/woff', extensions: ['woff'], category: 'font' }),
  S([0x77, 0x4f, 0x46, 0x32], { id: 'woff2', label: 'WOFF2 font', mime: 'font/woff2', extensions: ['woff2'], category: 'font' }),
  // --- Data ---
  S([0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00], { id: 'sqlite', label: 'SQLite database', mime: 'application/vnd.sqlite3', extensions: ['db', 'sqlite', 'sqlite3'], category: 'data' }),
  S([0x50, 0x41, 0x52, 0x31], { id: 'parquet', label: 'Parquet data file', mime: 'application/vnd.apache.parquet', extensions: ['parquet'], category: 'data' }),
  // --- Other ---
  S([0x46, 0x57, 0x53], { id: 'swf', label: 'Flash file', mime: 'application/x-shockwave-flash', extensions: ['swf'], category: 'data' }),
  S([0x43, 0x57, 0x53], { id: 'swf', label: 'Flash file (compressed)', mime: 'application/x-shockwave-flash', extensions: ['swf'], category: 'data' }),
  S([0x25, 0x21, 0x50, 0x53], { id: 'eps', label: 'Encapsulated PostScript', mime: 'application/postscript', extensions: ['eps'], category: 'document' }),
  S([0x49, 0x49, 0x2a, 0x00, 0x10, 0x00, 0x00, 0x00, 0x43, 0x52], { id: 'cr2', label: 'Canon RAW image', mime: 'image/x-canon-cr2', extensions: ['cr2'], category: 'image' }),
];

function matchesSignature(bytes: Uint8Array, sig: Signature): boolean {
  const offset = sig.offset ?? 0;
  if (bytes.length < offset + sig.bytes.length) return false;
  for (let i = 0; i < sig.bytes.length; i += 1) {
    if (bytes[offset + i] !== sig.bytes[i]) return false;
  }
  if (sig.text) {
    const textOffset = sig.textOffset ?? offset + sig.bytes.length;
    for (let i = 0; i < sig.text.length; i += 1) {
      if (bytes[textOffset + i] !== sig.text.charCodeAt(i)) return false;
    }
  }
  return true;
}

/**
 * ZIP-based formats all start with PK\x03\x04 — tell them apart by
 * the names inside the archive. Returns a ZIP entry when nothing
 * more specific matches.
 */
function detectZipContainer(bytes: Uint8Array): DetectedFileType | null {
  const info = inspectZip(bytes);
  if (info.notAZip || info.entries.length === 0) return null;
  const names = info.entries.map((e) => e.name);
  const has = (needle: string): boolean => names.some((n) => n === needle || n.startsWith(needle));
  const type = (id: string, label: string, mime: string, extensions: string[]): DetectedFileType => ({
    id, label, mime, extensions, category: 'document',
  });
  if (has('word/document.xml')) return type('docx', 'Word document', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ['docx']);
  if (has('xl/workbook.xml')) return type('xlsx', 'Excel spreadsheet', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ['xlsx']);
  if (has('ppt/presentation.xml')) return type('pptx', 'PowerPoint presentation', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ['pptx']);
  if (names.includes('mimetype') && has('META-INF/container.xml')) return type('epub', 'EPUB ebook', 'application/epub+zip', ['epub']);
  if (names.includes('AndroidManifest.xml')) return { id: 'apk', label: 'Android app package', mime: 'application/vnd.android.package-archive', extensions: ['apk'], category: 'executable' };
  if (names.includes('META-INF/MANIFEST.MF') && names.some((n) => n.endsWith('.class'))) return { id: 'jar', label: 'Java archive', mime: 'application/java-archive', extensions: ['jar'], category: 'executable' };
  if (has('content.xml') && has('META-INF/manifest.xml')) {
    if (has('meta.xml')) return type('odt', 'OpenDocument text', 'application/vnd.oasis.opendocument.text', ['odt']);
    return type('odt', 'OpenDocument file', 'application/vnd.oasis.opendocument.text', ['odt', 'ods', 'odp']);
  }
  return null;
}

/** SVG has no binary signature: recognise it from its text start. */
function looksLikeSvg(bytes: Uint8Array): boolean {
  const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, Math.min(bytes.length, 512)));
  const stripped = head.replace(/^\s*(<\?xml[^?]*\?>\s*)?(<!--[\s\S]*?-->\s*)?/, '');
  return /^<svg[\s>]/.test(stripped);
}

/** BOMs and valid UTF-8 text. Returns null when the bytes are binary. */
function detectText(bytes: Uint8Array): DetectedFileType | null {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { id: 'text', label: 'Plain text (UTF-8)', mime: 'text/plain', extensions: ['txt'], category: 'text' };
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { id: 'text', label: 'Plain text (UTF-16 LE)', mime: 'text/plain', extensions: ['txt'], category: 'text' };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { id: 'text', label: 'Plain text (UTF-16 BE)', mime: 'text/plain', extensions: ['txt'], category: 'text' };
  }
  if (bytes.length === 0) return null;
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
  // Valid UTF-8, but a file full of control characters is binary data.
  const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
  let controls = 0;
  for (const b of sample) {
    if ((b < 0x09) || (b > 0x0d && b < 0x20) || b === 0x7f) controls += 1;
  }
  if (controls / sample.length > 0.02) return null;
  return { id: 'text', label: 'Plain text (UTF-8)', mime: 'text/plain', extensions: ['txt', 'md', 'csv', 'json', 'log'], category: 'text' };
}

/** "report.PDF" -> "pdf"; "download" -> "". */
export function fileExtension(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return '';
  return base.slice(dot + 1).toLowerCase();
}

/** First `count` bytes as spaced hex, e.g. "89 50 4e 47". */
export function firstBytesHex(bytes: Uint8Array, count = 64): string {
  const shown = bytes.subarray(0, Math.min(bytes.length, count));
  return Array.from(shown, (b) => b.toString(16).padStart(2, '0')).join(' ');
}

/**
 * Identify a file from its bytes. ZIP containers are resolved by
 * their contents; SVG and text are recognised from their text.
 * `fileName` is only used for the extension match verdict — never
 * for the detection itself.
 */
export function detectFileType(bytes: Uint8Array, fileName?: string): FileTypeResult {
  const hexPreview = firstBytesHex(bytes, 64);
  let detected: DetectedFileType | null = null;
  for (const sig of SIGNATURES) {
    if (matchesSignature(bytes, sig)) {
      // CA FE BA BE is shared by Java class files and macOS fat
      // binaries. A class file's next four bytes are 00 00 + a major
      // version >= 45 (0x2d); a fat binary's are a small arch count.
      if (sig.id === 'macho-fat' && bytes.length >= 8 && bytes[6] === 0x00 && bytes[7] >= 0x2d) {
        detected = { id: 'class', label: 'Java class file', mime: 'application/java-vm', extensions: ['class'], category: 'executable' };
      } else {
        detected = {
          id: sig.id,
          label: sig.label,
          mime: sig.mime,
          extensions: sig.extensions,
          category: sig.category,
        };
      }
      break;
    }
  }
  // A plain ZIP signature means "some ZIP" — resolve the container.
  if (detected?.id === 'zip') {
    detected = detectZipContainer(bytes) ?? detected;
  }
  if (!detected && looksLikeSvg(bytes)) {
    detected = { id: 'svg', label: 'SVG image', mime: 'image/svg+xml', extensions: ['svg'], category: 'image' };
  }
  if (!detected) detected = detectText(bytes);

  const ext = fileName ? fileExtension(fileName) : '';
  let match: FileTypeResult['match'] = 'unknown';
  if (detected) {
    if (!ext) match = 'no-extension';
    else match = detected.extensions.includes(ext) ? 'match' : 'mismatch';
  }
  return { detected, hexPreview, match };
}

/** How many formats the table knows — for the UI's format list. */
export function knownFormatCount(): number {
  return new Set(SIGNATURES.map((s) => s.id)).size + 9; // + zip containers, svg, text
}
