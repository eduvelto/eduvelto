// Eduvelto — Batch Rename logic (6 Dec 2026, Files batch).
//
// Renames many files at once with a pattern, numbering, dates,
// find and replace and case changes — mirroring the PrintxPDF Batch
// Rename page. Tokens: {name} the old name without its extension,
// {n} a counter, {n:3} the counter padded to three digits, {date}
// the file date as YYYY-MM-DD, {ext} the old extension. Find and
// replace runs on the old name before the pattern is applied, plain
// text by default or a regular expression when asked. The extension
// is kept at the end automatically unless the pattern already uses
// {ext}. Characters Windows and macOS do not allow in names become
// underscores, and a name clash gets " (2)" added, so nothing is
// overwritten. Pure — the page packs the renamed copies into a ZIP;
// the originals are never touched. Nothing is uploaded.

export type RenameOrder = 'added' | 'name' | 'date';
export type CaseChange = 'none' | 'lower' | 'upper' | 'title' | 'capitalize';

export interface RenameOptions {
  pattern: string;
  order: RenameOrder;
  find: string;
  replace: string;
  useRegex: boolean;
  caseChange: CaseChange;
  /** Counter value for the first file. Default 1. */
  startNumber: number;
}

export interface RenameInput {
  name: string;
  /** File last-modified time in ms since epoch. */
  lastModified: number;
}

export interface RenamedFile {
  oldName: string;
  newName: string;
}

export const DEFAULT_RENAME_OPTIONS: RenameOptions = {
  pattern: '{name}-{n:3}',
  order: 'added',
  find: '',
  replace: '',
  useRegex: false,
  caseChange: 'none',
  startNumber: 1,
};

/** "IMG_4821.JPG" -> { stem: "IMG_4821", ext: "JPG" } (ext without the dot). */
export function splitFileName(name: string): { stem: string; ext: string } {
  const base = name.split(/[\\/]/).pop() ?? name;
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return { stem: base, ext: '' };
  return { stem: base.slice(0, dot), ext: base.slice(dot + 1) };
}

/** File date as YYYY-MM-DD in the browser's local time. */
export function fileDateString(lastModified: number): string {
  const d = new Date(lastModified);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function applyCaseChange(text: string, change: CaseChange): string {
  switch (change) {
    case 'lower':
      return text.toLowerCase();
    case 'upper':
      return text.toUpperCase();
    case 'capitalize':
      return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1).toLowerCase();
    case 'title':
      return text.replace(/\S+/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
    default:
      return text;
  }
}

function applyFindReplace(stem: string, options: RenameOptions): string {
  if (!options.find) return stem;
  if (options.useRegex) {
    let re: RegExp;
    try {
      re = new RegExp(options.find, 'g');
    } catch {
      throw new Error('The find pattern is not a valid regular expression');
    }
    return stem.replace(re, options.replace);
  }
  return stem.split(options.find).join(options.replace);
}

/** Characters Windows and macOS do not allow in file names. */
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

export function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, '_').replace(/[\x00-\x1f\x7f]/g, '');
  // Windows also strips trailing dots/spaces and reserves device
  // names (CON, NUL, COM1…) even with an extension.
  const trimmed = cleaned.replace(/^\s+|[\s.]+$/g, '');
  if (!trimmed) return 'file';
  if (WINDOWS_RESERVED.test(trimmed)) {
    const dot = trimmed.indexOf('.');
    return dot > 0 ? `${trimmed.slice(0, dot)}_${trimmed.slice(dot)}` : `${trimmed}_`;
  }
  return trimmed;
}

export function applyPattern(
  pattern: string,
  stem: string,
  ext: string,
  counter: number,
  date: string,
): string {
  // Single pass with function replacers: a stem containing "$&" or
  // a literal "{date}" must survive untouched, and a huge {n:99999}
  // width must not allocate a giant name.
  const withTokens = pattern.replace(
    /\{n(?::(\d+))?\}|\{name\}|\{date\}|\{ext\}/g,
    (token, width: string | undefined) => {
      if (token === '{name}') return stem;
      if (token === '{date}') return date;
      if (token === '{ext}') return ext;
      const w = width ? Math.min(Number(width), 12) : 0;
      return w > 0 ? String(counter).padStart(w, '0') : String(counter);
    },
  );
  const usesExt = /\{ext\}/.test(pattern);
  const base = withTokens.trim();
  if (usesExt) return base;
  return ext ? `${base}.${ext}` : base;
}

/**
 * Rename a list of files. The counter follows `order`: the order
 * added, the old names, or the file dates. Unknown tokens are left
 * in place so a typo is visible in the preview instead of silently
 * vanishing. Clashes get " (2)", " (3)" … before the extension.
 */
export function renameFiles(
  files: RenameInput[],
  options: RenameOptions,
): RenamedFile[] {
  const pattern = options.pattern.trim();
  if (!pattern) throw new Error('Write a rename pattern first, for example trip-{n:3}');
  if (!Number.isInteger(options.startNumber) || options.startNumber < 0) {
    throw new Error('The starting number must be a whole number of 0 or more');
  }
  const ordered = files.map((f, i) => ({ file: f, addedIndex: i }));
  if (options.order === 'name') {
    ordered.sort((a, b) => a.file.name.localeCompare(b.file.name));
  } else if (options.order === 'date') {
    ordered.sort((a, b) => a.file.lastModified - b.file.lastModified);
  }
  const usedNames = new Set<string>();
  const renamed: (RenamedFile & { addedIndex: number })[] = [];
  for (let i = 0; i < ordered.length; i += 1) {
    const { file, addedIndex } = ordered[i];
    const { stem, ext } = splitFileName(file.name);
    const replaced = applyFindReplace(stem, options);
    const cased = applyCaseChange(replaced, options.caseChange);
    // The counter follows the ORDERED position, not the added index.
    const counter = options.startNumber + i;
    const raw = applyPattern(pattern, cased, ext, counter, fileDateString(file.lastModified));
    let candidate = sanitizeFileName(raw);
    // Track FINAL names: "a.txt", "a.txt", "a (2).txt" must not end
    // with two files both called "a (2).txt".
    if (usedNames.has(candidate.toLowerCase())) {
      const { stem: cStem, ext: cExt } = splitFileName(candidate);
      let n = 2;
      let next = cExt ? `${cStem} (${n}).${cExt}` : `${cStem} (${n})`;
      while (usedNames.has(next.toLowerCase())) {
        n += 1;
        next = cExt ? `${cStem} (${n}).${cExt}` : `${cStem} (${n})`;
      }
      candidate = next;
    }
    usedNames.add(candidate.toLowerCase());
    renamed.push({ oldName: file.name, newName: candidate, addedIndex });
  }
  // Return in the order the files were added, not the counter order.
  renamed.sort((a, b) => a.addedIndex - b.addedIndex);
  return renamed.map(({ oldName, newName }) => ({ oldName, newName }));
}
