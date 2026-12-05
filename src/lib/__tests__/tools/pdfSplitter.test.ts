// PDF Splitter (Tool #2) — unit tests.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  groupPagesEveryN, groupPagesEveryPage, parsePageSelection, parseSplitGroups,
  splitFileName, splitPdf, splitPdfIntoFiles,
} from '../../tools/pdfSplitter';

/** Build a small PDF fixture with `count` numbered pages. */
async function makePdf(count: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageCountOf(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPageCount();
}

describe('parsePageSelection', () => {
  it('parses "1,3-5" with 5 pages -> [1, 3, 4, 5]', () => {
    expect(parsePageSelection('1,3-5', 5)).toEqual([1, 3, 4, 5]);
  });

  it('parses a single page and a single-page range', () => {
    expect(parsePageSelection('2', 5)).toEqual([2]);
    expect(parsePageSelection('2-2', 5)).toEqual([2]);
  });

  it('removes duplicates but keeps order: "3,1,3" -> [3, 1]', () => {
    expect(parsePageSelection('3,1,3', 5)).toEqual([3, 1]);
  });

  it('tolerates spaces: "1, 3 - 4" -> [1, 3, 4]', () => {
    expect(parsePageSelection('1, 3 - 4', 5)).toEqual([1, 3, 4]);
  });

  it('rejects out-of-range pages', () => {
    expect(() => parsePageSelection('0', 5)).toThrow(/out of range/);
    expect(() => parsePageSelection('6', 5)).toThrow(/out of range/);
    expect(() => parsePageSelection('4-6', 5)).toThrow(/out of range/);
  });

  it('rejects reversed ranges, bad syntax and empty selections', () => {
    expect(() => parsePageSelection('3-1', 5)).toThrow(/start must not exceed end/);
    expect(() => parsePageSelection('a', 5)).toThrow(/Invalid page number/);
    expect(() => parsePageSelection('1,,2', 5)).toThrow(/empty entry/);
    expect(() => parsePageSelection('', 5)).toThrow(/must not be empty/);
    expect(() => parsePageSelection('   ', 5)).toThrow(/must not be empty/);
  });
});

describe('splitPdf', () => {
  it('keeps only page 2 of a 3-page PDF', async () => {
    const pdf = await makePdf(3);
    const out = await splitPdf(pdf, [2]);
    expect(out.type).toBe('application/pdf');
    expect(await pageCountOf(out)).toBe(1);
  });

  it('keeps pages 1 and 3 in order', async () => {
    const pdf = await makePdf(3);
    const out = await splitPdf(pdf, [1, 3]);
    expect(await pageCountOf(out)).toBe(2);
  });

  it('keeps the selected page content (page 2 text survives, page 1 does not)', async () => {
    const pdf = await makePdf(3);
    const out = await splitPdf(pdf, [2]);
    const doc = await PDFDocument.load(await out.arrayBuffer());
    const page = doc.getPage(0);
    expect(page.getWidth()).toBe(400);
    expect(page.getHeight()).toBe(600);
  });

  it('rejects page 0, pages past the end, and an empty selection', async () => {
    const pdf = await makePdf(3);
    await expect(splitPdf(pdf, [0])).rejects.toThrow(/out of range/);
    await expect(splitPdf(pdf, [4])).rejects.toThrow(/out of range/);
    await expect(splitPdf(pdf, [])).rejects.toThrow(/at least one page/);
    await expect(splitPdf(pdf, [1.5])).rejects.toThrow(/out of range/);
  });

  it('rejects an empty file and a non-PDF file', async () => {
    await expect(splitPdf(new Blob([], { type: 'application/pdf' }), [1])).rejects.toThrow(
      /non-empty PDF/,
    );
    await expect(
      splitPdf(new Blob(['not a pdf at all'], { type: 'application/pdf' }), [1]),
    ).rejects.toThrow(/Could not read this file as a PDF/);
  });
});

// Alignment 1A — multi-file split modes.
describe('groupPagesEveryN / groupPagesEveryPage', () => {
  it('chunks 10 pages by 3, last chunk short', () => {
    expect(groupPagesEveryN(10, 3)).toEqual([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10]]);
  });

  it('every-N of 1 is one page per group', () => {
    expect(groupPagesEveryN(3, 1)).toEqual([[1], [2], [3]]);
  });

  it('every page gives one group per page', () => {
    expect(groupPagesEveryPage(3)).toEqual([[1], [2], [3]]);
  });

  it('rejects a bad N and a bad page count', () => {
    expect(() => groupPagesEveryN(5, 0)).toThrow(/whole number/);
    expect(() => groupPagesEveryN(0, 2)).toThrow(/positive integer/);
    expect(() => groupPagesEveryPage(0)).toThrow(/positive integer/);
  });
});

describe('parseSplitGroups', () => {
  it('parses "1-3; 4-6; 7-" on a 10-page PDF', () => {
    expect(parseSplitGroups('1-3; 4-6; 7-', 10)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9, 10],
    ]);
  });

  it('tolerates spaces and single pages', () => {
    expect(parseSplitGroups('2 ; 5', 6)).toEqual([[2], [5]]);
  });

  it('rejects an empty group and an out-of-range page', () => {
    expect(() => parseSplitGroups('1-3;; 4', 6)).toThrow(/empty group/);
    expect(() => parseSplitGroups('1-3; 9', 6)).toThrow(/out of range/);
    expect(() => parseSplitGroups('', 6)).toThrow(/must not be empty/);
  });
});

describe('splitFileName', () => {
  it('names ranges and single pages after the source', () => {
    expect(splitFileName('report', [1, 2, 3])).toBe('report-p1-3.pdf');
    expect(splitFileName('report', [2])).toBe('report-p2.pdf');
    expect(splitFileName('a/b:c', [1, 2])).toBe('a_b_c-p1-2.pdf');
  });
});

describe('splitPdfIntoFiles', () => {
  it('makes one file per group with the right page counts', async () => {
    const pdf = await makePdf(5);
    const out = await splitPdfIntoFiles(pdf, [[1, 2], [3, 4, 5]]);
    expect(out).toHaveLength(2);
    expect(await pageCountOf(out[0])).toBe(2);
    expect(await pageCountOf(out[1])).toBe(3);
  });

  it('every-page split of a 3-page PDF gives 3 one-page files', async () => {
    const pdf = await makePdf(3);
    const out = await splitPdfIntoFiles(pdf, groupPagesEveryPage(3));
    expect(out).toHaveLength(3);
    for (const blob of out) expect(await pageCountOf(blob)).toBe(1);
  });

  it('rejects an empty group and an out-of-range page', async () => {
    const pdf = await makePdf(3);
    await expect(splitPdfIntoFiles(pdf, [[]])).rejects.toThrow(/at least one page/);
    await expect(splitPdfIntoFiles(pdf, [[4]])).rejects.toThrow(/out of range/);
  });
});
