// Eduvelto — JSON Diff tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { diffJsonDocuments, jsonDiffToCsv } from '../../tools/jsonDiff';

describe('diffJsonDocuments', () => {
  it('reports added, removed and changed values with paths', () => {
    const r = diffJsonDocuments(
      '{"name": "Ana", "age": 31, "address": {"city": "Dhaka", "zip": "1200"}}',
      '{"name": "Ana", "age": 32, "address": {"city": "Chittagong"}, "email": "ana@example.com"}',
    );
    expect(r.changed).toBe(2);
    expect(r.removed).toBe(1);
    expect(r.added).toBe(1);
    const paths = r.entries.map((e) => e.path);
    expect(paths).toContain('$.age');
    expect(paths).toContain('$.address.city');
    expect(paths).toContain('$.address.zip');
    expect(paths).toContain('$.email');
  });
  it('ignores key order and formatting', () => {
    const r = diffJsonDocuments('{\n  "a": 1,\n  "b": 2\n}', '{"b": 2, "a": 1}');
    expect(r.entries).toHaveLength(0);
  });
  it('compares arrays by position', () => {
    const r = diffJsonDocuments('{"items": [{"price": 10}, {"price": 20}]}', '{"items": [{"price": 10}, {"price": 25}]}');
    expect(r.entries).toHaveLength(1);
    expect(r.entries[0].path).toBe('$.items[1].price');
    expect(r.entries[0].newValue).toBe(25);
  });
  it('treats 1 and 1.0 as the same number', () => {
    expect(diffJsonDocuments('{"a": 1}', '{"a": 1.0}').entries).toHaveLength(0);
  });
  it('reports a changed type and a whole added subtree', () => {
    const r = diffJsonDocuments('{"a": 1}', '{"a": "x", "b": {"c": [1, 2]}}');
    expect(r.changed).toBe(1);
    expect(r.added).toBe(1);
    expect(r.entries.find((e) => e.path === '$.b')?.newValue).toEqual({ c: [1, 2] });
  });
  it('says which document is invalid', () => {
    expect(() => diffJsonDocuments('{bad', '{}')).toThrow(/Original JSON/);
    expect(() => diffJsonDocuments('{}', '{bad')).toThrow(/Changed JSON/);
  });
  it('exports the change list as CSV', () => {
    const r = diffJsonDocuments('{"a": 1}', '{"a": 2, "b": 3}');
    const csv = jsonDiffToCsv(r);
    expect(csv.split('\r\n')[0]).toBe('path,change,old value,new value');
    expect(csv).toContain('$.a,changed,1,2');
    expect(csv).toContain('$.b,added,,3');
  });
});
