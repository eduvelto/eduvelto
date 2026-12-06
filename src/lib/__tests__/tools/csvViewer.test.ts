// Eduvelto — CSV Viewer tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { CSV_VIEWER_DISPLAY_LIMIT, viewCsv, viewerTableToCsv } from '../../tools/csvViewer';

describe('viewCsv', () => {
  it('returns table, overview and summaries', () => {
    const r = viewCsv('name,age\nAna,31\nBen,27');
    expect(r.overview.rows).toBe(2);
    expect(r.overview.columns).toBe(2);
    expect(r.summaries[1].kind).toBe('integer');
    expect(r.displayRows).toHaveLength(2);
  });
  it('caps the display at 500 rows', () => {
    const lines = ['x', ...Array.from({ length: 600 }, (_, i) => String(i))];
    const r = viewCsv(lines.join('\n'));
    expect(r.overview.rows).toBe(600);
    expect(r.displayRows).toHaveLength(CSV_VIEWER_DISPLAY_LIMIT);
  });
  it('throws on empty input', () => {
    expect(() => viewCsv('  ')).toThrow('Empty input');
  });
  it('counts duplicates and ragged rows in the overview', () => {
    const r = viewCsv('a,b\n1,2\n1,2\n3');
    expect(r.overview.duplicateRows).toBe(1);
    expect(r.overview.raggedRows).toBe(1);
  });
  it('download keeps every row', () => {
    const lines = ['x', ...Array.from({ length: 600 }, (_, i) => String(i))];
    const r = viewCsv(lines.join('\n'));
    const csv = viewerTableToCsv(r.table);
    expect(csv.split('\r\n')).toHaveLength(601);
  });
});
