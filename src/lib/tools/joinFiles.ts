// Eduvelto — Join Files logic (6 Dec 2026, Files batch).
//
// Puts split parts such as video.mp4.001 and video.mp4.002 back
// together into the original file — mirroring the PrintxPDF Join
// Files page. Parts are sorted in natural order, so part 2 comes
// before part 10, and a missing part is reported before anything
// is joined. The parts are placed end to end, byte for byte, in
// order; if they came from a plain split, the result is identical
// to the file that was split. Only plain byte splits can be joined
// — multi-volume archives made by WinRAR or 7-Zip have their own
// structure and must be opened with those programs. Pure,
// unit-testable in Node. Nothing is uploaded.

export type JoinOrder = 'name' | 'added';

export interface JoinPartInput {
  name: string;
  size: number;
  /** Position in the order the files were added. */
  addedIndex: number;
}

export interface JoinPlan {
  /** Parts in the order they will be joined. */
  parts: JoinPartInput[];
  /** Missing part numbers from 1 up to the highest found. */
  missing: number[];
  /** Part numbers supplied more than once. */
  duplicates: number[];
  /** The name the joined file will be saved as. */
  outputName: string;
  totalBytes: number;
}

/**
 * Compare two strings in natural order: runs of digits compare as
 * numbers, so "file.2" sorts before "file.10", which plain
 * alphabetical sorting gets wrong.
 */
export function naturalCompare(a: string, b: string): number {
  const chunks = (s: string): (string | number)[] =>
    s.split(/(\d+)/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  const ac = chunks(a);
  const bc = chunks(b);
  const len = Math.max(ac.length, bc.length);
  for (let i = 0; i < len; i += 1) {
    const x = ac[i];
    const y = bc[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (typeof x === 'number' && typeof y === 'number') {
      if (x !== y) return x - y;
    } else if (x !== y) {
      return String(x).localeCompare(String(y));
    }
  }
  return 0;
}

/** "video.mp4.002" -> 2; "notes.txt" -> null. */
export function parsePartNumber(name: string): number | null {
  const match = name.match(/\.(\d+)$/);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isSafeInteger(value) ? value : null;
}

/** "video.mp4.002" -> "video.mp4"; "notes.txt" -> "notes.txt". */
export function joinedFileName(firstPartName: string): string {
  return firstPartName.replace(/\.(\d+)$/, '') || 'joined-file';
}

/** Numbers in the sequence that no part covers, e.g. [4] for 1,2,3,5; [1] for 2,3. */
export function findMissingParts(numbers: number[]): number[] {
  if (numbers.length === 0) return [];
  const have = new Set(numbers);
  const max = Math.max(...numbers);
  const missing: number[] = [];
  for (let n = 1; n <= max; n += 1) {
    if (!have.has(n)) missing.push(n);
  }
  return missing;
}

/**
 * Order the parts and check the sequence. "name" order sorts by
 * the file names in natural order; "added" keeps the order the
 * files were dropped in. The output name comes from the first part
 * in join order.
 */
export function joinPlan(files: JoinPartInput[], order: JoinOrder): JoinPlan {
  if (files.length === 0) throw new Error('Add the split parts first');
  const parts = [...files];
  if (order === 'name') parts.sort((a, b) => naturalCompare(a.name, b.name));
  else parts.sort((a, b) => a.addedIndex - b.addedIndex);
  const numbers = parts.map((p) => parsePartNumber(p.name)).filter((n): n is number => n !== null);
  const missing = findMissingParts(numbers);
  const duplicates = [...new Set(numbers.filter((n, i) => numbers.indexOf(n) !== i))].sort((a, b) => a - b);
  return {
    parts,
    missing,
    duplicates,
    outputName: joinedFileName(parts[0].name),
    totalBytes: parts.reduce((sum, p) => sum + p.size, 0),
  };
}
