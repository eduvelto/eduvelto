// Eduvelto — CSV engine tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { csvOverview, detectDelimiter, inferColumnType, parseCsv, serializeCsv, summarizeColumns } from '../../tools/csvData';

describe('detectDelimiter', () => {
  it('detects comma, semicolon, tab and pipe', () => {
    expect(detectDelimiter('a,b,c\n1,2,3')).toBe(',');
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectDelimiter('a\tb\tc\n1\t2\t3')).toBe('\t');
    expect(detectDelimiter('a|b|c\n1|2|3')).toBe('|');
  });
  it('ignores delimiters inside quotes', () => {
    expect(detectDelimiter('a,b\n"x,y",2')).toBe(',');
  });
});

describe('parseCsv', () => {
  it('parses a header plus rows', () => {
    const t = parseCsv('name,age\nAna,31\nBen,27');
    expect(t.headers).toEqual(['name', 'age']);
    expect(t.rows).toEqual([['Ana', '31'], ['Ben', '27']]);
    expect(t.delimiter).toBe(',');
  });
  it('handles quoted fields, doubled quotes and embedded newlines', () => {
    const t = parseCsv('a,b\n"say ""hi""",2\n"line1\nline2",3', { hasHeader: true });
    expect(t.rows[0]).toEqual(['say "hi"', '2']);
    expect(t.rows[1]).toEqual(['line1\nline2', '3']);
  });
  it('handles CRLF and pads ragged rows', () => {
    const t = parseCsv('a,b,c\r\n1,2\r\n3,4,5');
    expect(t.rows[0]).toEqual(['1', '2', '']);
    expect(t.rows[1]).toEqual(['3', '4', '5']);
  });
  it('works without a header', () => {
    const t = parseCsv('1,2\n3,4', { hasHeader: false });
    expect(t.headers).toEqual([]);
    expect(t.rows).toEqual([['1', '2'], ['3', '4']]);
  });
  it('parses semicolon data', () => {
    const t = parseCsv('a;b\n1;2');
    expect(t.delimiter).toBe(';');
    expect(t.rows).toEqual([['1', '2']]);
  });
});

describe('serializeCsv', () => {
  it('quotes fields that need it and round-trips', () => {
    const csv = serializeCsv(['name', 'note'], [['Ana', 'has, comma'], ['Ben', 'say "hi"']]);
    expect(csv).toBe('name,note\r\nAna,"has, comma"\r\nBen,"say ""hi"""');
    const back = parseCsv(csv);
    expect(back.rows).toEqual([['Ana', 'has, comma'], ['Ben', 'say "hi"']]);
  });
});

describe('inferColumnType', () => {
  it('needs every filled cell to fit', () => {
    expect(inferColumnType(['1', '2', ''])).toBe('integer');
    expect(inferColumnType(['1.5', '2'])).toBe('number');
    expect(inferColumnType(['2024-03-02', '2024-03-05'])).toBe('date');
    expect(inferColumnType(['true', 'False'])).toBe('boolean');
    expect(inferColumnType(['1', 'two'])).toBe('text');
    expect(inferColumnType(['', ''])).toBe('text');
    expect(inferColumnType(['2024-13-02'])).toBe('text');
  });
});

describe('summarizeColumns and csvOverview', () => {
  const t = parseCsv('name,email,age\nAna,ana@example.com,31\nBen,ben@example.com,27\nAna,ana@example.com,31\nClara,,29');
  it('summarizes each column', () => {
    const s = summarizeColumns(t);
    expect(s[0].distinct).toBe(3);
    expect(s[1].empty).toBe(1);
    expect(s[2].kind).toBe('integer');
  });
  it('counts overview figures', () => {
    const o = csvOverview(t);
    expect(o.rows).toBe(4);
    expect(o.columns).toBe(3);
    expect(o.emptyCells).toBe(1);
    expect(o.duplicateRows).toBe(1);
    expect(o.raggedRows).toBe(0);
  });
});
