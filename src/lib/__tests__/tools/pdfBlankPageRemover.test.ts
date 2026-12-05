// Slice 2b — Remove Blank Pages tests (real pdf.js render + fake
// canvas; the fake marks a page as inked when pdf.js paints anything
// non-white on it — see pdfRenderFakeDeps.ts).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  BLANK_PAGE_THRESHOLDS,
  findBlankPages,
  removeBlankPages,
} from '../../tools/pdfBlankPageRemover';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

/** 6 pages: text on 1, 3, 4, 6; blank backs on 2 and 5. */
async function makeMixedPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 6; i++) {
    const page = doc.addPage([400, 600]);
    if (i === 2 || i === 5) continue;
    page.drawText(`Page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeTextPdf(count: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeBlankPdf(count: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < count; i++) doc.addPage([400, 600]);
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageCountOf(blob: Blob): Promise<number> {
  const { PDFDocument: Lib } = await import('pdf-lib');
  const doc = await Lib.load(await blob.arrayBuffer());
  return doc.getPageCount();
}

describe('BLANK_PAGE_THRESHOLDS', () => {
  it('strict < default < tolerant, matching the spec percentages', () => {
    expect(BLANK_PAGE_THRESHOLDS.strict).toBe(0.0005);
    expect(BLANK_PAGE_THRESHOLDS.default).toBe(0.002);
    expect(BLANK_PAGE_THRESHOLDS.tolerant).toBe(0.01);
  });
});

describe('findBlankPages', () => {
  it('finds exactly the blank backs among 6 pages', async () => {
    const pdf = await makeMixedPdf();
    const found = await findBlankPages(pdf, { deps: fakeRenderDeps() });
    expect(found.pageCount).toBe(6);
    expect(found.blankPages).toEqual([2, 5]);
  });

  it('finds nothing on an all-text file', async () => {
    const pdf = await makeTextPdf(3);
    const found = await findBlankPages(pdf, { deps: fakeRenderDeps() });
    expect(found.blankPages).toEqual([]);
  });

  it('reports progress per page', async () => {
    const pdf = await makeMixedPdf();
    const seen: Array<[number, number]> = [];
    await findBlankPages(pdf, {
      deps: fakeRenderDeps(),
      onProgress: (done, total) => seen.push([done, total]),
    });
    expect(seen).toHaveLength(6);
    expect(seen[5]).toEqual([6, 6]);
  });
});

describe('removeBlankPages', () => {
  it('removes exactly pages 2 and 5 and keeps the rest', async () => {
    const pdf = await makeMixedPdf();
    const result = await removeBlankPages(pdf, { deps: fakeRenderDeps() });
    expect(result.blankPages).toEqual([2, 5]);
    expect(result.allBlank).toBe(false);
    expect(result.blob).not.toBeNull();
    expect(await pageCountOf(result.blob as Blob)).toBe(4);
  });

  it('removes nothing on an all-text file', async () => {
    const pdf = await makeTextPdf(3);
    const result = await removeBlankPages(pdf, { deps: fakeRenderDeps() });
    expect(result.blankPages).toEqual([]);
    expect(result.blob).toBeNull();
    expect(result.allBlank).toBe(false);
  });

  it('removes NOTHING when every page looks blank (allBlank guard)', async () => {
    const pdf = await makeBlankPdf(3);
    const result = await removeBlankPages(pdf, { deps: fakeRenderDeps() });
    expect(result.blankPages).toEqual([1, 2, 3]);
    expect(result.allBlank).toBe(true);
    expect(result.blob).toBeNull();
  });

  it('rejects a non-PDF', async () => {
    await expect(
      removeBlankPages(new Blob([new Uint8Array([1, 2, 3])]), { deps: fakeRenderDeps() }),
    ).rejects.toThrow(/Could not read/);
  });
});
