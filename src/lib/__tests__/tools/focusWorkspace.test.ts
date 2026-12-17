// Eduvelto — Focus Workspace pure logic tests (17 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  FOCUS_NOTES_STORAGE_KEY,
  FOCUS_PRESETS,
  FOCUS_TASKS_STORAGE_KEY,
  MAX_NOTES_LENGTH,
  MAX_TASKS,
  addTask,
  clearDoneTasks,
  matchPreset,
  parseNotes,
  parseTasks,
  removeTask,
  serializeNotes,
  serializeTasks,
  toggleTask,
  type FocusTask,
} from '../../tools/focusWorkspace';

const sample: FocusTask[] = [
  { id: 'a', text: 'Read chapter 4', done: false },
  { id: 'b', text: 'Revise notes', done: true },
];

describe('FOCUS_PRESETS', () => {
  it('offers exactly the 25/5 and 50/10 presets', () => {
    expect(FOCUS_PRESETS).toEqual([
      { id: '25-5', focusMin: 25, breakMin: 5 },
      { id: '50-10', focusMin: 50, breakMin: 10 },
    ]);
  });

  it('matches a preset only on exact focus and break minutes', () => {
    expect(matchPreset(25, 5)?.id).toBe('25-5');
    expect(matchPreset(50, 10)?.id).toBe('50-10');
    expect(matchPreset(25, 10)).toBeNull();
    expect(matchPreset(30, 5)).toBeNull();
  });
});

describe('parseTasks / serializeTasks', () => {
  it('round-trips a valid list', () => {
    expect(parseTasks(serializeTasks(sample))).toEqual(sample);
  });

  it('falls back to an empty list for missing or corrupt data', () => {
    expect(parseTasks(null)).toEqual([]);
    expect(parseTasks(undefined)).toEqual([]);
    expect(parseTasks('')).toEqual([]);
    expect(parseTasks('{not json')).toEqual([]);
    expect(parseTasks('"just a string"')).toEqual([]);
    expect(parseTasks('{"id":"a"}')).toEqual([]);
    expect(parseTasks('42')).toEqual([]);
  });

  it('keeps only valid entries and drops duplicates', () => {
    const raw = JSON.stringify([
      { id: 'a', text: '  Keep me  ', done: true },
      { id: 'a', text: 'Duplicate id', done: false },
      { id: '', text: 'No id', done: false },
      { id: 'c', text: '   ', done: false },
      { id: 'd', text: 42, done: false },
      'not an object',
      null,
      { id: 'e', text: 'Done flag missing' },
    ]);
    expect(parseTasks(raw)).toEqual([
      { id: 'a', text: 'Keep me', done: true },
      { id: 'e', text: 'Done flag missing', done: false },
    ]);
  });

  it('caps the stored list length', () => {
    const many = Array.from({ length: MAX_TASKS + 25 }, (_, i) => ({
      id: `t${i}`,
      text: `Task ${i}`,
      done: false,
    }));
    expect(parseTasks(JSON.stringify(many))).toHaveLength(MAX_TASKS);
    expect(parseTasks(serializeTasks(many))).toHaveLength(MAX_TASKS);
  });
});

describe('parseNotes / serializeNotes', () => {
  it('round-trips plain text, including Bangla and new lines', () => {
    const notes = 'অধ্যায় ৪\n- মূল সূত্র মনে রাখা';
    expect(parseNotes(serializeNotes(notes))).toBe(notes);
  });

  it('reads missing data as empty and caps very long notes', () => {
    expect(parseNotes(null)).toBe('');
    expect(parseNotes(undefined)).toBe('');
    expect(parseNotes('x'.repeat(MAX_NOTES_LENGTH + 10))).toHaveLength(MAX_NOTES_LENGTH);
    expect(serializeNotes('y'.repeat(MAX_NOTES_LENGTH + 10))).toHaveLength(MAX_NOTES_LENGTH);
  });
});

describe('task list operations', () => {
  it('adds a trimmed task and ignores blank text', () => {
    expect(addTask(sample, '  New task  ', 'c')).toEqual([
      ...sample,
      { id: 'c', text: 'New task', done: false },
    ]);
    expect(addTask(sample, '   ', 'c')).toEqual(sample);
    expect(addTask(sample, 'Duplicate id', 'a')).toEqual(sample);
  });

  it('toggles, removes and clears done tasks without mutating the input', () => {
    const toggled = toggleTask(sample, 'a');
    expect(toggled[0].done).toBe(true);
    expect(sample[0].done).toBe(false);
    expect(toggleTask(sample, 'missing')).toEqual(sample);
    expect(removeTask(sample, 'a')).toEqual([sample[1]]);
    expect(clearDoneTasks(sample)).toEqual([sample[0]]);
  });
});

describe('storage keys', () => {
  it('uses distinct versioned keys for tasks and notes', () => {
    expect(FOCUS_TASKS_STORAGE_KEY).not.toBe(FOCUS_NOTES_STORAGE_KEY);
    expect(FOCUS_TASKS_STORAGE_KEY).toContain('focusWorkspace');
    expect(FOCUS_NOTES_STORAGE_KEY).toContain('focusWorkspace');
  });
});
