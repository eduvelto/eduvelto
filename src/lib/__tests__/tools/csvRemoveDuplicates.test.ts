// Eduvelto — CSV Remove Duplicates tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { removeDuplicateCsvRows } from '../../tools/csvRemoveDuplicates';

const CSV = 'name,email,age\nAna,ana@example.com,31\nBen,ben@example.com,27\nAna,ana@example.com,31';

describe('removeDuplicateCsvRows', () => {
  it('removes exact duplicate rows, keeping the first', () => {
    const r = removeDuplicateCsvRows(CSV);
    expect(r.removed).toBe(1);
    expect(r.kept).toBe(2);
    expect(r.csv).toBe('name,email,age\r\nAna,ana@example.com,31\r\nBen,ben@example.com,27');
  });
  it('compares by column, ignoring case and spaces', () => {
    const r = removeDuplicateCsvRows(
      'name,email\nAna,ANA@example.com \nBen,ana@example.com',
      { mode: 'column', column: 'email', ignoreCase: true, ignoreSpaces: true },
    );
    expect(r.removed).toBe(1);
    expect(r.kept).toBe(1);
  });
  it('keeps rows exactly as they were when ignoring case', () => {
    const r = removeDuplicateCsvRows('name,email\nAna,ANA@example.com\nBen,ben@example.com', {
      mode: 'column', column: 'email', ignoreCase: true,
    });
    expect(r.csv).toContain('ANA@example.com');
  });
  it('compares by column number without a header', () => {
    const r = removeDuplicateCsvRows('Ana,ana@example.com\nBen,ana@example.com', {
      hasHeader: false, mode: 'column', column: '2',
    });
    expect(r.removed).toBe(1);
    expect(r.csv).toBe('Ana,ana@example.com');
  });
  it('reports an unknown column name', () => {
    expect(() => removeDuplicateCsvRows(CSV, { mode: 'column', column: 'nope' })).toThrow(/No column named/);
  });
  it('throws on empty input', () => {
    expect(() => removeDuplicateCsvRows('')).toThrow('Empty input');
  });
});
