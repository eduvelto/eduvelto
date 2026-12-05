// Slice 2b — Grayscale PDF tests (real pdf.js render + fake canvas
// whose toBlob returns real 1x1 JPEG bytes, so pdf-lib's embedJpg
// parses them — see pdfRenderFakeDeps.ts).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { GRAYSCALE_PRESETS, grayscalePdf } from '../../tools/pdfGrayscale';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

async function makeColourPdf(count: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i++) {
    const page = doc.addPage([400, 600]);
    page.drawRectangle({ x: 50, y: 400, width: 200, height: 100, color: rgb(1, 0, 0) });
    page.drawText(`Page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 1) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('GRAYSCALE_PRESETS', () => {
  it('Standard < High < Print in both scale and quality', () => {
    expect(GRAYSCALE_PRESETS.standard.scale).toBeLessThan(GRAYSCALE_PRESETS.high.scale);
    expect(GRAYSCALE_PRESETS.high.scale).toBeLessThan(GRAYSCALE_PRESETS.print.scale);
    expect(GRAYSCALE_PRESETS.standard.quality).toBeLessThan(GRAYSCALE_PRESETS.high.quality);
    expect(GRAYSCALE_PRESETS.high.quality).toBeLessThan(GRAYSCALE_PRESETS.print.quality);
  });

  it('maps to the spec DPIs (110 / 150 / 220)', () => {
    expect(Math.round(GRAYSCALE_PRESETS.standard.scale * 72)).toBe(110);
    expect(Math.round(GRAYSCALE_PRESETS.high.scale * 72)).toBe(150);
    expect(Math.round(GRAYSCALE_PRESETS.print.scale * 72)).toBe(220);
  });
});

describe('grayscalePdf', () => {
  it('converts 2 colour pages to a 2-page PDF at the same size', async () => {
    const pdf = await makeColourPdf(2);
    const seen: Array<[number, number]> = [];
    const result = await grayscalePdf(pdf, {
      quality: 'high',
      deps: fakeRenderDeps(),
      onProgress: (done, total) => seen.push([done, total]),
    });
    expect(result.pageCount).toBe(2);
    expect(result.blob.type).toBe('application/pdf');
    const out = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(out.getPageCount()).toBe(2);
    const size = out.getPage(0).getSize();
    expect(Math.round(size.width)).toBe(400);
    expect(Math.round(size.height)).toBe(600);
    expect(seen).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it('accepts every quality preset', async () => {
    const pdf = await makeColourPdf(1);
    for (const quality of ['standard', 'high', 'print'] as const) {
      const result = await grayscalePdf(pdf, { quality, deps: fakeRenderDeps() });
      const out = await PDFDocument.load(await result.blob.arrayBuffer());
      expect(out.getPageCount()).toBe(1);
    }
  });

  it('rejects an empty blob, a non-PDF and too many pages', async () => {
    await expect(grayscalePdf(new Blob([]), { deps: fakeRenderDeps() })).rejects.toThrow(
      /non-empty/,
    );
    await expect(
      grayscalePdf(new Blob([new Uint8Array([1, 2, 3])]), { deps: fakeRenderDeps() }),
    ).rejects.toThrow(/Could not read/);
    const pdf = await makeColourPdf(3);
    await expect(
      grayscalePdf(pdf, { maxPages: 2, deps: fakeRenderDeps() }),
    ).rejects.toThrow(/up to 2 pages/);
  });
});
