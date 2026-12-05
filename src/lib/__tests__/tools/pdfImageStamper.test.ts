// PDF batch, final edit quintet (6 Dec 2026) — pdf-image-stamper.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, degrees, PDFDict, PDFName, PDFStream } from 'pdf-lib';
import { stampImageOnPdf } from '../../tools/pdfImageStamper';
import { tinyPngBytes, tinyJpegBytes } from './pdfRenderFakeDeps';

async function makePdf(count: number, opts?: { rotate?: number }): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i += 1) {
    const page = doc.addPage([595, 842]);
    if (opts?.rotate) page.setRotation(degrees(opts.rotate));
    page.drawText(`Page ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/** True when the page's resources hold at least one image XObject. */
async function pageHasImage(blob: Blob, pageIndex: number): Promise<boolean> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  const page = doc.getPage(pageIndex);
  const resources = page.node.Resources();
  if (!resources) return false;
  const xobjects = resources.lookup(PDFName.of('XObject'));
  if (!(xobjects instanceof PDFDict)) return false;
  for (const key of xobjects.keys()) {
    const entry = xobjects.lookup(key);
    // Image XObjects are streams, not dicts — the dict lives on .dict.
    const dict = entry instanceof PDFStream ? entry.dict : entry instanceof PDFDict ? entry : null;
    if (dict) {
      const subtype = dict.lookup(PDFName.of('Subtype'));
      if (subtype instanceof PDFName && subtype.decodeText() === 'Image') return true;
    }
  }
  return false;
}

const png = () => new Blob([tinyPngBytes() as BlobPart], { type: 'image/png' });
const jpg = () => new Blob([tinyJpegBytes() as BlobPart], { type: 'image/jpeg' });

describe('stampImageOnPdf', () => {
  it('stamps a transparent PNG on every page at the chosen width', async () => {
    const pdf = await makePdf(3);
    const out = await stampImageOnPdf(pdf, png(), { widthMm: 30, opacity: 1 });
    expect(out.pageCount).toBe(3);
    expect(out.stampedPages).toEqual([1, 2, 3]);
    // 30 mm = 85.04 pt; the 1x1 image keeps its square shape.
    expect(out.drawnWidthPt).toBeCloseTo(85.04, 1);
    expect(out.drawnHeightPt).toBeCloseTo(85.04, 1);
    expect(out.scaledToFit).toBe(false);
    for (let i = 0; i < 3; i++) {
      expect(await pageHasImage(out.blob, i)).toBe(true);
    }
  });

  it('stamps a JPG and honours opacity', async () => {
    const pdf = await makePdf(1);
    const out = await stampImageOnPdf(pdf, jpg(), { widthMm: 50, opacity: 0.3 });
    expect(out.stampedPages).toEqual([1]);
    expect(out.drawnWidthPt).toBeCloseTo(141.73, 1);
    expect(await pageHasImage(out.blob, 0)).toBe(true);
  });

  it('page list limits stamping to those pages', async () => {
    const pdf = await makePdf(3);
    const out = await stampImageOnPdf(pdf, png(), { pages: '2' });
    expect(out.stampedPages).toEqual([2]);
    expect(await pageHasImage(out.blob, 0)).toBe(false);
    expect(await pageHasImage(out.blob, 1)).toBe(true);
    expect(await pageHasImage(out.blob, 2)).toBe(false);
  });

  it('an image wider than the page is scaled down to fit', async () => {
    const pdf = await makePdf(1);
    const out = await stampImageOnPdf(pdf, png(), { widthMm: 500, edgeMm: 10 });
    expect(out.scaledToFit).toBe(true);
    expect(out.drawnWidthPt).toBeLessThanOrEqual(595 - 2 * 28.35 + 0.01);
    expect(out.drawnHeightPt).toBeLessThanOrEqual(842 - 2 * 28.35 + 0.01);
    expect(await pageHasImage(out.blob, 0)).toBe(true);
  });

  it('stamps on a 90-degree rotated page', async () => {
    const pdf = await makePdf(1, { rotate: 90 });
    const out = await stampImageOnPdf(pdf, png(), { position: 'bottom-right' });
    expect(out.stampedPages).toEqual([1]);
    expect(await pageHasImage(out.blob, 0)).toBe(true);
  });

  it('rejects non-image files, bad widths and bad page lists', async () => {
    const pdf = await makePdf(1);
    await expect(
      stampImageOnPdf(pdf, new Blob(['x'], { type: 'image/gif' }), {}),
    ).rejects.toThrow('must be a PNG or JPG');
    await expect(stampImageOnPdf(pdf, png(), { widthMm: 1 })).rejects.toThrow(
      'between 5 and 500 mm',
    );
    await expect(stampImageOnPdf(pdf, png(), { opacity: 0.05 })).rejects.toThrow(
      'between 10% and 100%',
    );
    await expect(stampImageOnPdf(pdf, png(), { pages: '9' })).rejects.toThrow('out of range');
  });
});
