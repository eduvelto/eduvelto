// Eduvelto — Focus Workspace pure logic (17 Dec 2026, global Focus
// Room completion). Presets + the no-login to-do list / quick notes
// storage shape. Pure functions only: no DOM, no localStorage access
// here — the tool component reads/writes storage and passes raw
// strings in, so corrupt saved data can be tested without a browser.

export interface FocusPreset {
  id: string;
  focusMin: number;
  breakMin: number;
}

/** One-tap timer presets shown above the custom minute inputs. */
export const FOCUS_PRESETS: readonly FocusPreset[] = [
  { id: '25-5', focusMin: 25, breakMin: 5 },
  { id: '50-10', focusMin: 50, breakMin: 10 },
];

/** The preset matching the current custom values, or null. */
export function matchPreset(focusMin: number, breakMin: number): FocusPreset | null {
  return FOCUS_PRESETS.find((p) => p.focusMin === focusMin && p.breakMin === breakMin) ?? null;
}

export interface FocusTask {
  id: string;
  text: string;
  done: boolean;
}

export const FOCUS_TASKS_STORAGE_KEY = 'eduvelto.focusWorkspace.tasks.v1';
export const FOCUS_NOTES_STORAGE_KEY = 'eduvelto.focusWorkspace.notes.v1';

// Raised generously (22 Dec 2026: 100/200/10,000 -> below). Kept at
// all only because tasks/notes persist in localStorage (~5 MB quota
// per origin); the caps stop one tool from filling that quota.
export const MAX_TASKS = 1000;
export const MAX_TASK_TEXT_LENGTH = 1000;
export const MAX_NOTES_LENGTH = 100000;

function sanitizeTask(value: unknown): FocusTask | null {
  if (typeof value !== 'object' || value === null) return null;
  const rec = value as Record<string, unknown>;
  if (typeof rec.id !== 'string' || rec.id.trim() === '') return null;
  if (typeof rec.text !== 'string') return null;
  const text = rec.text.trim().slice(0, MAX_TASK_TEXT_LENGTH);
  if (text === '') return null;
  return { id: rec.id, text, done: rec.done === true };
}

/**
 * Parse the saved to-do list. Anything unreadable — missing value,
 * broken JSON, wrong shape, invalid entries — falls back to the
 * valid entries only (or an empty list), never throws.
 */
export function parseTasks(raw: string | null | undefined): FocusTask[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const tasks: FocusTask[] = [];
  for (const entry of parsed) {
    const task = sanitizeTask(entry);
    if (!task || seen.has(task.id)) continue;
    seen.add(task.id);
    tasks.push(task);
    if (tasks.length >= MAX_TASKS) break;
  }
  return tasks;
}

/** Serialize tasks for storage, dropping anything invalid first. */
export function serializeTasks(tasks: readonly FocusTask[]): string {
  const clean: FocusTask[] = [];
  for (const task of tasks) {
    const valid = sanitizeTask(task);
    if (valid) clean.push(valid);
    if (clean.length >= MAX_TASKS) break;
  }
  return JSON.stringify(clean);
}

/** Notes are stored as plain text; missing data reads as empty. */
export function parseNotes(raw: string | null | undefined): string {
  if (typeof raw !== 'string') return '';
  return raw.slice(0, MAX_NOTES_LENGTH);
}

export function serializeNotes(notes: string): string {
  return notes.slice(0, MAX_NOTES_LENGTH);
}

/**
 * Append a task. Blank text and a full list leave the list unchanged.
 * The caller supplies the id so this stays deterministic in tests.
 */
export function addTask(tasks: readonly FocusTask[], text: string, id: string): FocusTask[] {
  const clean = text.trim().slice(0, MAX_TASK_TEXT_LENGTH);
  if (clean === '' || id.trim() === '' || tasks.length >= MAX_TASKS) return [...tasks];
  if (tasks.some((task) => task.id === id)) return [...tasks];
  return [...tasks, { id, text: clean, done: false }];
}

export function toggleTask(tasks: readonly FocusTask[], id: string): FocusTask[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function removeTask(tasks: readonly FocusTask[], id: string): FocusTask[] {
  return tasks.filter((task) => task.id !== id);
}

export function clearDoneTasks(tasks: readonly FocusTask[]): FocusTask[] {
  return tasks.filter((task) => !task.done);
}
