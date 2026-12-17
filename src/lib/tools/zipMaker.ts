// Eduvelto — ZIP maker helpers (3 Dec 2026, missing world-top
// tools batch 2).
//
// Pure helpers for the browser ZIP maker. The actual zipping lives
// in the component (JSZip); this module holds only what can be
// unit-tested without files: entry-name sanitising, duplicate
// handling, and the default archive name.

/**
 * Make a file name safe as a flat ZIP entry: keep only the base
 * name (no folders, no `..` traversal), drop control characters,
 * and never return an empty name.
 */
export function sanitizeZipEntryName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const cleaned = base.replace(/[\x00-\x1F\x7F]/g, '').trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') return 'file';
  if (cleaned.startsWith('.') && cleaned.length > 1 && !cleaned.includes('.', 1)) {
    // A bare dotfile like ".env" would hide on some systems — keep it
    // readable by prefixing it.
    return `file${cleaned}`;
  }
  return cleaned;
}

function splitExt(name: string): { stem: string; ext: string } {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return { stem: name, ext: '' };
  return { stem: name.slice(0, dot), ext: name.slice(dot) };
}

/**
 * Make a list of entry names unique, keeping the first occurrence
 * as-is and suffixing later duplicates with " (2)", " (3)", ...
 * before the extension: ["a.txt", "a.txt"] -> ["a.txt", "a (2).txt"].
 */
export function dedupeEntryNames(names: string[]): string[] {
  // Track final names so ["a.txt", "a.txt", "a (2).txt"] cannot
  // produce two entries both called "a (2).txt".
  const used = new Set<string>();
  return names.map((raw) => {
    const name = sanitizeZipEntryName(raw);
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
    // Keep counting up until the suffixed name is free too — a plain
    // per-name counter collides when "a (2).txt" was already an input.
    const { stem, ext } = splitExt(name);
    let n = 2;
    let candidate = `${stem} (${n})${ext}`;
    while (used.has(candidate)) {
      n += 1;
      candidate = `${stem} (${n})${ext}`;
    }
    used.add(candidate);
    return candidate;
  });
}

/** Safe download name for the archive: strips path separators and
 *  illegal characters, keeps one .zip ending (any case). */
export function safeZipFileName(raw: string): string {
  const base = (raw.split(/[\\/]/).pop() ?? '').replace(/[\x00-\x1F\x7F\\/:*?"<>|]/g, '_').trim();
  const stem = base.replace(/\.zip$/i, '').trim();
  return `${stem || 'files'}.zip`;
}

/** Default archive name for today, e.g. "eduvelto-files-2026-12-03.zip". */
export function defaultZipName(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `eduvelto-files-${y}-${m}-${d}.zip`;
}
