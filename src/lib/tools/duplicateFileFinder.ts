// Eduvelto — Duplicate File Finder logic (6 Dec 2026, Files batch).
//
// Finds files with exactly the same content, whatever their names,
// by comparing SHA-256 fingerprints — mirroring the PrintxPDF
// Duplicate File Finder page. Only files of equal size are
// fingerprinted, so it stays quick; results are grouped, and the
// tool only reports — it never deletes anything. A photo saved at
// a different size or quality is a different file: only
// byte-for-byte copies are grouped. Hashing uses SubtleCrypto
// (SHA-256), which is available in browsers and in Node 19+.
// Nothing is uploaded; files are read and hashed in the browser.

export interface DuplicateInput {
  name: string;
  size: number;
  bytes: Uint8Array;
}

export interface DuplicateGroup {
  /** SHA-256 fingerprint, 64 hex characters. */
  hash: string;
  size: number;
  files: { name: string; size: number }[];
}

/** SHA-256 of the bytes, as 64 lowercase hex characters. */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('This browser cannot compute SHA-256 hashes');
  const digest = await subtle.digest('SHA-256', bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Group inputs by size — only same-size files can be duplicates. */
export function groupBySize(files: DuplicateInput[]): DuplicateInput[][] {
  const bySize = new Map<number, DuplicateInput[]>();
  for (const file of files) {
    const group = bySize.get(file.size) ?? [];
    group.push(file);
    bySize.set(file.size, group);
  }
  return Array.from(bySize.values()).filter((g) => g.length > 1);
}

/**
 * Find the duplicate groups. Files are fingerprinted only when
 * another file shares their size; a lone file is never hashed.
 * Groups are ordered by size, largest first.
 */
export async function findDuplicates(files: DuplicateInput[]): Promise<DuplicateGroup[]> {
  const groups: DuplicateGroup[] = [];
  for (const sizeGroup of groupBySize(files)) {
    const byHash = new Map<string, { name: string; size: number }[]>();
    for (const file of sizeGroup) {
      const hash = await sha256Hex(file.bytes);
      const list = byHash.get(hash) ?? [];
      list.push({ name: file.name, size: file.size });
      byHash.set(hash, list);
    }
    for (const [hash, dupes] of byHash) {
      if (dupes.length > 1) {
        groups.push({ hash, size: sizeGroup[0].size, files: dupes });
      }
    }
  }
  groups.sort((a, b) => b.size - a.size);
  return groups;
}

/** "hash,size,name" CSV of the groups, for the download-list option. */
export function duplicatesCsv(groups: DuplicateGroup[]): string {
  const lines = ['sha256,size,files'];
  for (const group of groups) {
    const names = group.files.map((f) => `"${f.name.replace(/"/g, '""')}"`).join('; ');
    lines.push(`${group.hash},${group.size},${names}`);
  }
  return lines.join('\n');
}
