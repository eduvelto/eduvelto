// PDF Repairer — unit tests.
//
// Two recovery paths: pdf-lib re-save (valid file) and pdf.js
// render-to-picture (file whose index pdf-lib cannot read). The
// corrupt fixture breaks the `startxref` offset — pdf-lib seeks to
// it and fails, pdf.js scans the file and still finds the pages.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { repairPdf } from '../../tools/pdfRepairer';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

/** Build a small 3-page PDF fixture. */
async function makePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Repair page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/**
 * Break the header version (`%PDF-1.7` -> `%PDF-9.9`): pdf-lib
 * rejects the version outright, pdf.js scans the file and still
 * finds the pages. (Probe 6 Dec 2026: startxref/xref/trailer
 * damage is NOT enough — pdf-lib rebuilds the index by scanning,
 * so those fixtures still take the resave path.)
 */
function corruptHeaderVersion(pdf: Blob): Promise<Blob> {
  return pdf.arrayBuffer().then((buf) => {
    const bytes = new Uint8Array(buf);
    bytes[5] = '9'.charCodeAt(0);
    bytes[6] = '9'.charCodeAt(0);
    return new Blob([bytes as BlobPart], { type: 'application/pdf' });
  });
}

async function pageCountOf(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));
  return doc.getPageCount();
}

describe('repairPdf — resave path (valid file)', () => {
  it('passes a valid file through with all pages, method resave', async () => {
    const pdf = await makePdf();
    const result = await repairPdf(pdf);
    expect(result.method).toBe('resave');
    expect(result.pageCount).toBe(3);
    expect(result.recoveredPages).toEqual([1, 2, 3]);
    expect(result.lostPages).toEqual([]);
    expect(await pageCountOf(result.blob)).toBe(3);
    // Text still selectable in the re-saved file.
    const { extractPdfText } = await import('../../tools/pdfToText');
    const extracted = await extractPdfText(
      new File([result.blob], 'repaired.pdf', { type: 'application/pdf' }),
      { standardFontDataUrl: 'node_modules/pdfjs-dist/standard_fonts/' },
    );
    expect(extracted.text).toContain('Repair page 2');
  });

  it('rejects empty and garbage input', async () => {
    await expect(repairPdf(new Blob([]))).rejects.toThrow(/non-empty/);
    await expect(
      repairPdf(new Blob(['not a pdf at all'], { type: 'text/plain' })),
    ).rejects.toThrow(/Could not read/);
  });
});

describe('repairPdf — rendered path (broken index)', () => {
  it('recovers all pages as pictures when pdf-lib cannot load the file', async () => {
    const pdf = await makePdf();
    const corrupt = await corruptHeaderVersion(pdf);
    // Sanity: pdf-lib really cannot load the corrupt fixture.
    await expect(
      PDFDocument.load(new Uint8Array(await corrupt.arrayBuffer())),
    ).rejects.toThrow();
    const result = await repairPdf(corrupt, { deps: fakeRenderDeps() });
    expect(result.method).toBe('rendered');
    expect(result.pageCount).toBe(3);
    expect(result.recoveredPages).toEqual([1, 2, 3]);
    expect(result.lostPages).toEqual([]);
    expect(await pageCountOf(result.blob)).toBe(3);
  });

  it('reports progress per page on the render path', async () => {
    const pdf = await makePdf();
    const corrupt = await corruptHeaderVersion(pdf);
    const seen: number[] = [];
    await repairPdf(corrupt, {
      deps: fakeRenderDeps(),
      onProgress: (done) => {
        seen.push(done);
      },
    });
    expect(seen).toEqual([1, 2, 3]);
  });
});
