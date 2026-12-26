// Eduvelto — Library section order (owner order 26 Dec 2026):
// website library like the Eduvelto Books app — NCTB textbooks FIRST
// (credit: National Curriculum and Textbook Board), Eduvelto Guide
// Book BELOW, then every other book (Madrasa/Technical/…) so nothing
// that is live today disappears.
import { isNctbBook, type DirectoryRow } from './content';

export type LibrarySectionKind = 'nctb' | 'guide' | 'other';

/** Class levels whose Eduvelto originals are the Guide Book. */
const GUIDE_CLASS_LEVELS = new Set([
  'Class 1', 'Class 2', 'Class 3', 'Class 4',
  'Class 5', 'Class 6', 'Class 7', 'Class 8',
  'SSC', 'HSC',
]);

const CLASS_ORDER: Record<string, number> = {
  'Class 1': 1, 'Class 2': 2, 'Class 3': 3, 'Class 4': 4,
  'Class 5': 5, 'Class 6': 6, 'Class 7': 7, 'Class 8': 8,
  SSC: 9, HSC: 10,
};

export function librarySectionOf(row: DirectoryRow): LibrarySectionKind {
  if (isNctbBook(row)) return 'nctb';
  if (GUIDE_CLASS_LEVELS.has(row.classLevel)) return 'guide';
  return 'other';
}

const SECTION_ORDER: Record<LibrarySectionKind, number> = {
  nctb: 0,
  guide: 1,
  other: 2,
};

/** Section first, then class (1→8, SSC, HSC), then subject/title. */
export function compareLibraryRows(a: DirectoryRow, b: DirectoryRow): number {
  return (
    SECTION_ORDER[librarySectionOf(a)] - SECTION_ORDER[librarySectionOf(b)] ||
    (CLASS_ORDER[a.classLevel] ?? 99) - (CLASS_ORDER[b.classLevel] ?? 99) ||
    a.classLevel.localeCompare(b.classLevel) ||
    a.subject.localeCompare(b.subject) ||
    a.title.localeCompare(b.title)
  );
}

export function splitLibrarySections(rows: DirectoryRow[]): Record<LibrarySectionKind, DirectoryRow[]> {
  const out: Record<LibrarySectionKind, DirectoryRow[]> = { nctb: [], guide: [], other: [] };
  for (const row of [...rows].sort(compareLibraryRows)) {
    out[librarySectionOf(row)].push(row);
  }
  return out;
}

/** Search haystack — "nctb" / "guide" / "গাইড" find their section. */
export function librarySearchText(row: DirectoryRow): string {
  const kind = librarySectionOf(row);
  const keywords =
    kind === 'nctb'
      ? 'nctb পাঠ্যবই textbook'
      : kind === 'guide'
        ? 'eduvelto গাইড বই guide book প্রশ্নব্যাংক question bank'
        : 'eduvelto বই book';
  return `${row.title} ${row.paperCode} ${row.department} ${row.subject} ${row.classLevel} ${keywords}`.toLowerCase();
}
