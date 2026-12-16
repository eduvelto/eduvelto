// Eduvelto — CSV to PDF tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  csvTableHasNonLatin1,
  csvTextHasNonLatin1,
  csvTextToPdfBytes,
  csvTableToPdfBytes,
} from '../../tools/csvToPdf';
import { parseCsv } from '../../tools/csvData';

function pdfHeader(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes.slice(0, 5));
}

describe('csvTextToPdfBytes', () => {
  it('builds a real PDF from CSV text', async () => {
    const bytes = await csvTextToPdfBytes('name,age\nAna,31\nBen,27');
    expect(pdfHeader(bytes)).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(1000);
  });
  it('builds a landscape PDF with a title', async () => {
    const bytes = await csvTextToPdfBytes('a,b\n1,2', { orientation: 'landscape', title: 'Price list' });
    expect(pdfHeader(bytes)).toBe('%PDF-');
  });
  it('paginates long tables', async () => {
    const lines = ['a,b', ...Array.from({ length: 200 }, (_, i) => `${i},${i * 2}`)];
    const bytes = await csvTextToPdfBytes(lines.join('\n'));
    expect(pdfHeader(bytes)).toBe('%PDF-');
    // A 200-row table cannot fit on one A4 page: the PDF must hold
    // several page objects.
    const text = new TextDecoder('latin1').decode(bytes);
    expect((text.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBeGreaterThan(1);
  });
  it('throws on empty input', async () => {
    await expect(csvTextToPdfBytes('')).rejects.toThrow('Empty input');
  });
});

describe('csvTableToPdfBytes', () => {
  it('accepts a parsed table without a header row', async () => {
    const table = parseCsv('1,2\n3,4', { hasHeader: false });
    const bytes = await csvTableToPdfBytes(table);
    expect(pdfHeader(bytes)).toBe('%PDF-');
  });
});

describe('Bangla / non-Latin-1 handling (17 Dec 2026 audit fix)', () => {
  it('detects Bangla in cells, headers and title — and only there', () => {
    expect(csvTextHasNonLatin1('name,age\nAna,31')).toBe(false);
    expect(csvTextHasNonLatin1('নাম,বয়স\nআনা,৩১')).toBe(true);
    expect(csvTextHasNonLatin1('name\nAna', 'দামের তালিকা')).toBe(true);
    expect(csvTableHasNonLatin1(parseCsv('a,b\n1,2', { hasHeader: true }))).toBe(false);
    expect(csvTableHasNonLatin1(parseCsv('a,b\nঢাকা,2', { hasHeader: true }))).toBe(true);
  });

  it('Latin-only tables still build without a canvas (node-safe)', async () => {
    const bytes = await csvTextToPdfBytes('city,pop\nDhaka,100');
    expect(pdfHeader(bytes)).toBe('%PDF-');
  });

  it('Bangla tables fail honestly without a browser canvas, never garble silently', async () => {
    // In the browser these cells are canvas-drawn images (shaped
    // correctly). Without a DOM there is no canvas, so the builder
    // must throw a clear error instead of emitting garbled text.
    await expect(csvTextToPdfBytes('নাম,শহর\nআনা,ঢাকা')).rejects.toThrow(/canvas/);
  });
});
