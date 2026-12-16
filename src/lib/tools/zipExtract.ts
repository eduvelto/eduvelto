// Eduvelto — Extract ZIP tool logic (6 Dec 2026, Files batch).
//
// Lists the contents of a ZIP archive from its central directory
// (pure, no dependency) and extracts entries with JSZip. The
// central-directory parse is what lets the UI mark locked files,
// ZIP64 archives and unusual compression methods BEFORE any
// extraction is attempted — matching the PrintxPDF Extract ZIP page:
// password-protected files are listed but cannot be unpacked, ZIP64
// and split archives are refused, and only the store/deflate
// methods are supported. File names that try to escape their folder
// (Zip-Slip, "../" or absolute paths) are sanitised on download.
// Pure except for the JSZip extraction calls; nothing is uploaded.

export interface ZipEntryInfo {
  /** Name inside the archive, as stored (folders end with "/"). */
  name: string;
  /** Uncompressed size in bytes. */
  size: number;
  /** Compressed size in bytes. */
  compressedSize: number;
  /** True for folder entries (name ends with "/"). */
  isDirectory: boolean;
  /** General-purpose bit 0: the entry is encrypted. */
  encrypted: boolean;
  /** Compression method: 0 = store, 8 = deflate, anything else unsupported. */
  method: number;
  /** True when the entry needs ZIP64 (sizes stored as 0xFFFFFFFF). */
  zip64: boolean;
  /** True when the method is one this tool can unpack (store/deflate). */
  extractable: boolean;
}

export interface ZipArchiveInfo {
  entries: ZipEntryInfo[];
  /** The archive itself needs ZIP64 (entry count or directory offset overflowed). */
  isZip64: boolean;
  /** True when the bytes do not look like a ZIP at all. */
  notAZip: boolean;
}

function u16(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function u32(bytes: Uint8Array, offset: number): number {
  return (
    bytes[offset] |
    (bytes[offset + 1] << 8) |
    (bytes[offset + 2] << 16) |
    (bytes[offset + 3] << 24)
  ) >>> 0;
}

const EOCD_SIG = 0x06054b50;
const CENTRAL_SIG = 0x02014b50;

/**
 * Find the End of Central Directory record. The comment after it may
 * be up to 65,535 bytes, so the record can sit that far from the end.
 */
function findEocd(bytes: Uint8Array): number {
  const min = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= min; i -= 1) {
    if (u32(bytes, i) === EOCD_SIG) return i;
  }
  return -1;
}

/**
 * Read the archive's central directory. Pure — no JSZip — so the
 * list, the locked flags and the ZIP64/method verdicts are all
 * unit-testable, and so a damaged central directory fails fast with
 * a clear message instead of a JSZip stack trace.
 */
export function inspectZip(bytes: Uint8Array): ZipArchiveInfo {
  const eocd = findEocd(bytes);
  if (eocd < 0) return { entries: [], isZip64: false, notAZip: true };
  const totalEntries = u16(bytes, eocd + 10);
  const cdOffset = u32(bytes, eocd + 16);
  const isZip64 = totalEntries === 0xffff || cdOffset === 0xffffffff;
  if (isZip64) return { entries: [], isZip64: true, notAZip: false };
  const entries: ZipEntryInfo[] = [];
  let pos = cdOffset;
  for (let i = 0; i < totalEntries; i += 1) {
    if (pos + 46 > bytes.length || u32(bytes, pos) !== CENTRAL_SIG) break;
    const flags = u16(bytes, pos + 8);
    const method = u16(bytes, pos + 10);
    const compressedSize = u32(bytes, pos + 20);
    const size = u32(bytes, pos + 24);
    const nameLen = u16(bytes, pos + 28);
    const extraLen = u16(bytes, pos + 30);
    const commentLen = u16(bytes, pos + 32);
    const nameStart = pos + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > bytes.length) break;
    const name = new TextDecoder('utf-8', { fatal: false }).decode(
      bytes.subarray(nameStart, nameEnd),
    );
    const zip64 = compressedSize === 0xffffffff || size === 0xffffffff;
    const isDirectory = name.endsWith('/');
    const encrypted = (flags & 0x0001) === 0x0001;
    entries.push({
      name,
      size,
      compressedSize,
      isDirectory,
      encrypted,
      method,
      zip64,
      extractable: !isDirectory && !encrypted && !zip64 && (method === 0 || method === 8),
    });
    pos = nameEnd + extraLen + commentLen;
  }
  return { entries, isZip64: false, notAZip: false };
}

/**
 * Entry names as stored in the central directory, folders included.
 * Shared with the file-type detector, which tells ZIP-based formats
 * (DOCX, XLSX, APK, EPUB, JAR) apart by their contents.
 */
export function centralDirectoryNames(bytes: Uint8Array): string[] {
  return inspectZip(bytes).entries.map((e) => e.name);
}

/** Zip-Slip guard: keep only the base name, never a path escape. */
export function safeZipEntryName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const cleaned = base.replace(/[\x00-\x1f\x7f]/g, '').trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') return 'file';
  return cleaned;
}

/** "report.zip" -> "report"; strips a trailing .zip. */
export function zipStem(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  return base.replace(/\.zip$/i, '').trim() || 'archive';
}

/**
 * Extract one entry as a Blob. JSZip throws on encrypted entries,
 * which the UI never offers (they are marked, not extracted).
 */
export async function extractZipEntry(data: ArrayBuffer, entryName: string): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(data);
  // JSZip resolves "../" segments away when loading, so a traversal
  // entry is stored under its resolved path.
  const resolved = entryName.split(/[\\/]/).filter((seg) => seg !== '' && seg !== '.' && seg !== '..').join('/');
  const entry = zip.file(entryName) ?? (resolved ? zip.file(resolved) : null);
  if (!entry) throw new Error('That file is no longer in the archive — load the ZIP again');
  return entry.async('blob');
}

/**
 * Extract every extractable entry and repack them into a new ZIP
 * that keeps the folder layout. Returns the Blob for the download.
 */
export async function extractAllToZip(
  data: ArrayBuffer,
  entries: ZipEntryInfo[],
): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(data);
  const out = new JSZip();
  const used = new Set<string>();
  for (const entry of entries) {
    if (!entry.extractable) continue;
    const resolved = entry.name.split(/[\\/]/).filter((seg) => seg !== '' && seg !== '.' && seg !== '..').join('/');
    const file = zip.file(entry.name) ?? (resolved ? zip.file(resolved) : null);
    if (!file) continue;
    // Keep the folder layout but strip traversal segments ("../",
    // absolute roots) so the repacked archive cannot carry a
    // Zip-Slip path onward; duplicate names get a suffix instead of
    // silently overwriting each other.
    const safePath =
      entry.name
        .split(/[\\/]/)
        .filter((seg) => seg !== '' && seg !== '.' && seg !== '..')
        .join('/') || 'file';
    let candidate = safePath;
    let n = 2;
    while (used.has(candidate)) {
      const dot = safePath.lastIndexOf('.');
      candidate = dot > 0 ? `${safePath.slice(0, dot)} (${n})${safePath.slice(dot)}` : `${safePath} (${n})`;
      n += 1;
    }
    used.add(candidate);
    out.file(candidate, await file.async('uint8array'));
  }
  return out.generateAsync({ type: 'blob' });
}
