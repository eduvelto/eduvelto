// Eduvelto — JSON Diff logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic: compare two JSON documents by structure,
// not by text, and list every added, removed and changed value with
// its path (e.g. $.address.city, $.items[2].price). Key order and
// formatting differences are ignored. Arrays are compared item by
// item, by position. 1 and 1.0 parse to the same number, so no change
// is reported.

import { parseJsonStrict } from './jsonStrict';

export type DiffKind = 'added' | 'removed' | 'changed';

export interface JsonDiffEntry {
  path: string;
  kind: DiffKind;
  oldValue?: unknown;
  newValue?: unknown;
}

export interface DiffJsonResult {
  entries: JsonDiffEntry[];
  added: number;
  removed: number;
  changed: number;
}

function valueLabel(value: unknown): string {
  if (value === undefined) return '';
  return JSON.stringify(value) ?? String(value);
}

function diffValues(oldValue: unknown, newValue: unknown, path: string, out: JsonDiffEntry[]): void {
  if (oldValue === newValue) return;
  if (
    oldValue !== null &&
    newValue !== null &&
    typeof oldValue === 'object' &&
    typeof newValue === 'object'
  ) {
    if (Array.isArray(oldValue) && Array.isArray(newValue)) {
      const max = Math.max(oldValue.length, newValue.length);
      for (let i = 0; i < max; i += 1) {
        const p = `${path}[${i}]`;
        if (i >= oldValue.length) out.push({ path: p, kind: 'added', newValue: newValue[i] });
        else if (i >= newValue.length) out.push({ path: p, kind: 'removed', oldValue: oldValue[i] });
        else diffValues(oldValue[i], newValue[i], p, out);
      }
      return;
    }
    if (!Array.isArray(oldValue) && !Array.isArray(newValue)) {
      const oldObj = oldValue as Record<string, unknown>;
      const newObj = newValue as Record<string, unknown>;
      const keys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
      for (const key of keys) {
        const childPath = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
        // Own-property checks: `key in obj` is true for inherited names
        // like "__proto__" / "constructor", which mislabels additions.
        const inOld = Object.prototype.hasOwnProperty.call(oldObj, key);
        const inNew = Object.prototype.hasOwnProperty.call(newObj, key);
        if (!inOld) out.push({ path: childPath, kind: 'added', newValue: newObj[key] });
        else if (!inNew) out.push({ path: childPath, kind: 'removed', oldValue: oldObj[key] });
        else diffValues(oldObj[key], newObj[key], childPath, out);
      }
      return;
    }
  }
  out.push({ path, kind: 'changed', oldValue, newValue });
}

export function diffJsonDocuments(oldText: string, newText: string): DiffJsonResult {
  if (oldText.trim() === '') throw new Error('Empty input — paste the original JSON first.');
  if (newText.trim() === '') throw new Error('Empty input — paste the changed JSON first.');
  let oldParsed: unknown;
  let newParsed: unknown;
  try {
    oldParsed = parseJsonStrict(oldText);
  } catch (err) {
    throw new Error(`Original JSON: ${err instanceof Error ? err.message : 'Invalid JSON.'}`);
  }
  try {
    newParsed = parseJsonStrict(newText);
  } catch (err) {
    throw new Error(`Changed JSON: ${err instanceof Error ? err.message : 'Invalid JSON.'}`);
  }
  const entries: JsonDiffEntry[] = [];
  diffValues(oldParsed, newParsed, '$', entries);
  return {
    entries,
    added: entries.filter((e) => e.kind === 'added').length,
    removed: entries.filter((e) => e.kind === 'removed').length,
    changed: entries.filter((e) => e.kind === 'changed').length,
  };
}

/** The change list as CSV (path, change, old value, new value). */
export function jsonDiffToCsv(result: DiffJsonResult): string {
  const esc = (v: string): string => {
    // Spreadsheet formula injection: a cell starting = + - @ (after any
    // leading spaces/tabs) can run as a formula in Excel/Sheets.
    const guarded = /^[\s]*[=+\-@|%]/.test(v) && !/^-\d+(\.\d+)?$/.test(v.trim()) ? `'${v}` : v;
    return /[",\n\r]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
  };
  const lines = ['path,change,old value,new value'];
  for (const e of result.entries) {
    lines.push(
      [
        esc(e.path),
        e.kind,
        esc(e.kind === 'added' ? '' : valueLabel(e.oldValue)),
        esc(e.kind === 'removed' ? '' : valueLabel(e.newValue)),
      ].join(','),
    );
  }
  return lines.join('\r\n');
}
