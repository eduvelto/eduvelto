// Eduvelto app — Recent Activity: real files only (v0.2.2, 10 Dec 2026).
//
// The Home mockup shows scanned PDFs / edited images / saved words.
// Nothing here is faked: this store records ONLY files the user
// actually exported from the in-app scanner (ScanToPdfTool calls
// recordAppScan() on export, app-only). Saved words come from the
// dictionary vocab store (which already carries savedAt dates).
// The Home screen merges the two by recency, newest first, max 3.
// Local-only (localStorage) — never leaves the device, no login.

export interface AppRecentFile {
  /** File name as downloaded, e.g. "scan.pdf". */
  name: string;
  /** Size in bytes. */
  size: number;
  /** ISO date-time of the export. */
  at: string;
  kind: 'scanned';
}

const KEY = 'eduvelto-app-recent-files';
const MAX_FILES = 10;

export function loadAppRecentFiles(): AppRecentFile[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f): f is AppRecentFile =>
        typeof f === 'object' &&
        f !== null &&
        typeof (f as AppRecentFile).name === 'string' &&
        typeof (f as AppRecentFile).size === 'number' &&
        typeof (f as AppRecentFile).at === 'string',
    );
  } catch {
    return [];
  }
}

/** Record a scanner export. No-op outside /app* (the website scanner
 *  shares the code — its exports must not pollute the app's list). */
export function recordAppScan(name: string, size: number): void {
  try {
    if (typeof window === 'undefined') return;
    if (!window.location.pathname.startsWith('/app')) return;
    const files = loadAppRecentFiles();
    files.unshift({ name, size, at: new Date().toISOString(), kind: 'scanned' });
    localStorage.setItem(KEY, JSON.stringify(files.slice(0, MAX_FILES)));
  } catch {
    // Local-only nicety — never break the export.
  }
}
