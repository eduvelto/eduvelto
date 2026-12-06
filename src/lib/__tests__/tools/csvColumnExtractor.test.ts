// Eduvelto — CSV Column Extractor tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { extractCsvColumns } from '../../tools/csvColumnExtractor';

const CSV = 'name,email,phone,age\nAna,ana@example.com,555-0101,31\nBen,ben@example.com,555-0102,27';

describe('extractCsvColumns', () => {
  it('picks columns by name in the listed order', () => {
    const r = extractCsvColumns(CSV, 'email, name');
    expect(r.csv).toBe('email,name\r\nana@example.com,Ana\r\nben@example.com,Ben');
    expect(r.picked).toEqual(['email', 'name']);
  });
  it('picks columns by number, 1-based', () => {
    const r = extractCsvColumns(CSV, '3, 1');
    expect(r.csv).toBe('phone,name\r\n555-0101,Ana\r\n555-0102,Ben');
  });
  it('allows a column twice', () => {
    const r = extractCsvColumns(CSV, 'name, name');
    expect(r.csv).toBe('name,name\r\nAna,Ana\r\nBen,Ben');
  });
  it('matches a numeric header by name before position', () => {
    const r = extractCsvColumns('2024,other\n1,2', '2024');
    expect(r.csv).toBe('2024\r\n1');
  });
  it('matches names case-insensitively when there is no exact match', () => {
    const r = extractCsvColumns(CSV, 'EMAIL');
    expect(r.csv).toBe('email\r\nana@example.com\r\nben@example.com');
  });
  it('lists the columns when a name matches none', () => {
    expect(() => extractCsvColumns(CSV, 'nope')).toThrow(/1\. name, 2\. email/);
  });
  it('works without a header, by number', () => {
    const r = extractCsvColumns('a,b,c\n1,2,3', '2', { hasHeader: false });
    expect(r.csv).toBe('b\r\n2');
  });
});
