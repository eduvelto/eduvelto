// Eduvelto — Excel to JSON tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { excelSheetsToJson } from '../../tools/excelToJson';

describe('excelSheetsToJson', () => {
  it('turns the first sheet into objects keyed by the header', () => {
    const out = excelSheetsToJson([
      { name: 'Sheet1', rows: [['name', 'age'], ['Ana', 31], ['Ben', 27]] },
    ]);
    expect(out).toEqual([
      { name: 'Ana', age: 31 },
      { name: 'Ben', age: 27 },
    ]);
  });
  it('converts all sheets keyed by sheet name', () => {
    const out = excelSheetsToJson(
      [
        { name: 'A', rows: [['x'], [1]] },
        { name: 'B', rows: [['y'], [2]] },
      ],
      { sheet: 'all' },
    );
    expect(out).toEqual({ A: [{ x: 1 }], B: [{ y: 2 }] });
  });
  it('returns arrays of arrays without a header', () => {
    const out = excelSheetsToJson([{ name: 'S', rows: [[1, 2], [3, 4]] }], { hasHeader: false });
    expect(out).toEqual([[1, 2], [3, 4]]);
  });
  it('writes dates as ISO text and empty cells as null by default', () => {
    const out = excelSheetsToJson([
      { name: 'S', rows: [['when', 'note'], [new Date('2024-03-02T00:00:00.000Z'), '']] },
    ]);
    expect(out).toEqual([{ when: '2024-03-02T00:00:00.000Z', note: null }]);
  });
  it('keeps empty cells as empty strings when asked', () => {
    const out = excelSheetsToJson(
      [{ name: 'S', rows: [['a', 'b'], ['x', '']] }],
      { emptyAsNull: false },
    );
    expect(out).toEqual([{ a: 'x', b: '' }]);
  });
  it('names blank headers Column N', () => {
    const out = excelSheetsToJson([{ name: 'S', rows: [['', 'b'], [1, 2]] }]);
    expect(out).toEqual([{ 'Column 1': 1, b: 2 }]);
  });
  it('throws when there are no sheets', () => {
    expect(() => excelSheetsToJson([])).toThrow('No sheets');
  });
});
