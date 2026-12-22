// PDF batch slice 1 — word counter + page counter (5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { countTextStats, countPdfWords } from '../../tools/pdfWordCounter';
import { countPdfPages, pageCountCsv, sheetsFor } from '../../tools/pdfPageCounter';

async function makeTextPdf(lines: string[], pages = 1): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let p = 0; p < pages; p++) {
    const page = doc.addPage([595, 842]);
    lines.forEach((line, i) => {
      page.drawText(line, { x: 50, y: 750 - i * 30, size: 14, font, color: rgb(0, 0, 0) });
    });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'words.pdf', { type: 'application/pdf' });
}

async function makePdf(pages: number, name: string): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Page ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], name, { type: 'application/pdf' });
}

describe('countTextStats', () => {
  it('counts words, chars with/without spaces and sentences', () => {
    const s = countTextStats('Hello world. This is a test!');
    expect(s.words).toBe(6);
    expect(s.characters).toBe(28);
    expect(s.charactersWithoutSpaces).toBe(23);
    expect(s.sentences).toBe(2);
    expect(s.readingMinutes).toBe(1);
  });

  it('empty text -> all zeros', () => {
    expect(countTextStats('   ')).toEqual({
      words: 0,
      characters: 3,
      charactersWithoutSpaces: 0,
      sentences: 0,
      readingMinutes: 0,
    });
  });

  it('reading time uses 238 wpm, rounded up', () => {
    const s = countTextStats(Array(239).fill('word').join(' '));
    expect(s.words).toBe(239);
    expect(s.readingMinutes).toBe(2);
  });
});

describe('countPdfWords', () => {
  it('counts a known-text PDF exactly', async () => {
    const file = await makeTextPdf(['Hello world. This is a test!', 'Second line here.']);
    const r = await countPdfWords(file);
    expect(r.pageCount).toBe(1);
    expect(r.words).toBe(9);
    expect(r.sentences).toBe(3);
    expect(r.hasNoText).toBe(false);
    expect(r.emptyPages).toBe(0);
  });

  it('blank-page PDF -> hasNoText with all pages empty', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    const bytes = await doc.save();
    const file = new File([bytes as BlobPart], 'blank.pdf', { type: 'application/pdf' });
    const r = await countPdfWords(file);
    expect(r.hasNoText).toBe(true);
    expect(r.words).toBe(0);
    expect(r.emptyPages).toBe(2);
  });
});

describe('sheetsFor', () => {
  it('ceil(pages/2)', () => {
    expect(sheetsFor(7)).toBe(4);
    expect(sheetsFor(4)).toBe(2);
    expect(sheetsFor(1)).toBe(1);
  });
});

describe('countPdfPages', () => {
  it('3 fixtures (7, 4, 1) -> rows, sheets 4/2/1, totals 12 / 7', async () => {
    const files = [
      await makePdf(7, 'a.pdf'),
      await makePdf(4, 'b.pdf'),
      await makePdf(1, 'c.pdf'),
    ];
    const r = await countPdfPages(files);
    expect(r.rows.map((row) => row.pages)).toEqual([7, 4, 1]);
    expect(r.rows.map((row) => row.sheets)).toEqual([4, 2, 1]);
    expect(r.totalPages).toBe(12);
    expect(r.totalSheets).toBe(7);
    expect(r.countedFiles).toBe(3);
  });

  it('one corrupt file -> "could not read" row, others still counted', async () => {
    const files = [
      await makePdf(2, 'good.pdf'),
      new File(['not a pdf'], 'bad.pdf', { type: 'application/pdf' }),
    ];
    const r = await countPdfPages(files);
    expect(r.rows[0].pages).toBe(2);
    expect(r.rows[1].pages).toBeNull();
    expect(r.rows[1].error).toMatch(/Could not read/);
    expect(r.totalPages).toBe(2);
    expect(r.countedFiles).toBe(1);
  });

  it('counts more than 100 files (no file-count cap)', async () => {
    const one = await makePdf(2, 'many.pdf');
    const r = await countPdfPages(Array.from({ length: 101 }, () => one));
    expect(r.countedFiles).toBe(101);
    expect(r.totalPages).toBe(202);
  });

  it('CSV parses with the right columns and a total row', async () => {
    const r = await countPdfPages([await makePdf(3, 'x.pdf')]);
    const csv = pageCountCsv(r);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('File,Pages,Double-sided sheets,Size (bytes)');
    expect(lines[1]).toMatch(/^x\.pdf,3,2,\d+$/);
    expect(lines[2]).toMatch(/^Total,3,2,\d+$/);
  });
});
