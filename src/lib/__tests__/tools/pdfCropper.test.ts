// PDF batch, final edit quintet (6 Dec 2026) — pdf-cropper.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import {
  cropPdf,
  edgeToPt,
  inkBoundingBox,
  rectForEdges,
} from '../../tools/pdfCropper';
import type { ImageDataLike } from '../../tools/pdfRender';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

async function makePdf(count: number, opts?: { blankPages?: number[]; rotate?: number }): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i += 1) {
    const page = doc.addPage([595, 842]);
    if (opts?.rotate) page.setRotation(degrees(opts.rotate));
    if (opts?.blankPages?.includes(i)) continue;
    page.drawText(`Page ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
    page.drawText('Eduvelto sample PDF — made in your browser.', {
      x: 50,
      y: 712,
      size: 12,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function cropBoxesOf(blob: Blob): Promise<Array<{ x: number; y: number; width: number; height: number }>> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPages().map((p) => {
    const b = p.getCropBox();
    return { x: b.x, y: b.y, width: b.width, height: b.height };
  });
}

function imageData(width: number, height: number, ink: (x: number, y: number) => boolean): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const v = ink(x, y) ? 0 : 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('inkBoundingBox', () => {
  it('finds the ink rectangle and returns null for a blank image', () => {
    const img = imageData(10, 10, (x, y) => x >= 2 && x <= 5 && y >= 3 && y <= 7);
    expect(inkBoundingBox(img)).toEqual({ minX: 2, minY: 3, maxX: 5, maxY: 7 });
    expect(inkBoundingBox(imageData(10, 10, () => false))).toBeNull();
  });
});

describe('edgeToPt / rectForEdges', () => {
  it('mm converts at 72/25.4, percent is a share of the side', () => {
    expect(edgeToPt(10, 'mm', 595)).toBeCloseTo(28.35, 1);
    expect(edgeToPt(25, 'percent', 842)).toBeCloseTo(210.5, 6);
    expect(edgeToPt(36, 'pt', 595)).toBe(36);
  });

  it('margins mode insets from every side', () => {
    const rect = rectForEdges('margins', 'pt', { top: 10, right: 20, bottom: 30, left: 40 }, 595, 842);
    expect(rect).toEqual({ left: 40, top: 10, right: 575, bottom: 812 });
  });

  it('region mode keeps the given rectangle', () => {
    const rect = rectForEdges('region', 'pt', { top: 100, right: 400, bottom: 500, left: 100 }, 595, 842);
    expect(rect).toEqual({ left: 100, top: 100, right: 400, bottom: 500 });
  });

  it('rejects margins that eat the whole page and inverted regions', () => {
    expect(() => rectForEdges('margins', 'pt', { top: 500, right: 10, bottom: 400, left: 10 }, 595, 842)).toThrow(
      'Top + bottom margins',
    );
    expect(() => rectForEdges('region', 'pt', { top: 100, right: 90, bottom: 500, left: 100 }, 595, 842)).toThrow(
      'Right greater than Left',
    );
    expect(() => rectForEdges('region', 'pt', { top: 500, right: 400, bottom: 100, left: 100 }, 595, 842)).toThrow(
      'Bottom greater than Top',
    );
  });
});

describe('cropPdf margins mode', () => {
  it('cuts exact amounts (asserted on the CropBox)', async () => {
    const pdf = await makePdf(3);
    const out = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'pt',
      top: 36,
      right: 36,
      bottom: 36,
      left: 36,
    });
    expect(out.croppedPages).toEqual([1, 2, 3]);
    expect(out.skippedBlankPages).toEqual([]);
    const boxes = await cropBoxesOf(out.blob);
    expect(boxes).toHaveLength(3);
    for (const b of boxes) {
      expect(b.x).toBeCloseTo(36, 6);
      expect(b.y).toBeCloseTo(36, 6);
      expect(b.width).toBeCloseTo(595 - 72, 6);
      expect(b.height).toBeCloseTo(842 - 72, 6);
    }
  });

  it('percent unit is a share of the displayed page', async () => {
    const pdf = await makePdf(1);
    const out = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'percent',
      top: 10,
      right: 10,
      bottom: 10,
      left: 10,
    });
    const [b] = await cropBoxesOf(out.blob);
    expect(b.x).toBeCloseTo(59.5, 6);
    expect(b.y).toBeCloseTo(84.2, 6);
    expect(b.width).toBeCloseTo(476, 6);
    expect(b.height).toBeCloseTo(673.6, 6);
  });

  it('page list limits cropping to those pages', async () => {
    const pdf = await makePdf(3);
    const out = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'pt',
      top: 10,
      right: 10,
      bottom: 10,
      left: 10,
      pages: '2',
    });
    expect(out.croppedPages).toEqual([2]);
    const boxes = await cropBoxesOf(out.blob);
    expect(boxes[0].width).toBeCloseTo(595, 6);
    expect(boxes[1].width).toBeCloseTo(575, 6);
    expect(boxes[2].width).toBeCloseTo(595, 6);
  });
});

describe('cropPdf region mode', () => {
  it('keeps the exact rectangle', async () => {
    const pdf = await makePdf(2);
    const out = await cropPdf(pdf, {
      mode: 'region',
      unit: 'pt',
      top: 100,
      right: 400,
      bottom: 500,
      left: 100,
    });
    const boxes = await cropBoxesOf(out.blob);
    for (const b of boxes) {
      expect(b.x).toBeCloseTo(100, 6);
      expect(b.y).toBeCloseTo(842 - 500, 6);
      expect(b.width).toBeCloseTo(300, 6);
      expect(b.height).toBeCloseTo(400, 6);
    }
  });
});

describe('cropPdf rotation-aware', () => {
  it('90-degree page: visual margins crop the visually-correct edges', async () => {
    // A4 stored portrait, rotated 90: displayed 842 x 595. Visual
    // margins top 20 / right 10 / bottom 5 / left 15 mm map to the
    // unrotated CropBox x=56.69, y=42.52, w=524.14, h=771.13
    // (hand-computed from the inverse rotation mapping).
    const pdf = await makePdf(1, { rotate: 90 });
    const out = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'mm',
      top: 20,
      right: 10,
      bottom: 5,
      left: 15,
    });
    expect(out.croppedPages).toEqual([1]);
    const [b] = await cropBoxesOf(out.blob);
    expect(b.x).toBeCloseTo(56.69, 1);
    expect(b.y).toBeCloseTo(42.52, 1);
    expect(b.width).toBeCloseTo(524.14, 1);
    expect(b.height).toBeCloseTo(771.13, 1);
  });
});

describe('cropPdf auto mode', () => {
  it('skips blank pages and counts them; text pages are cropped', async () => {
    // The fake canvas reports ink across the whole canvas on a text
    // page, so the detected rect is the full page — the precise
    // geometry is covered by the inkBoundingBox pure tests. What
    // matters here: blank page 2 is skipped and counted, pages 1
    // and 3 are processed.
    const pdf = await makePdf(3, { blankPages: [2] });
    const out = await cropPdf(pdf, { mode: 'auto', deps: fakeRenderDeps() });
    expect(out.pageCount).toBe(3);
    expect(out.skippedBlankPages).toEqual([2]);
    expect(out.croppedPages).toEqual([1, 3]);
  });

  it('rejects a non-PDF', async () => {
    await expect(
      cropPdf(new Blob(['not a pdf'], { type: 'application/pdf' }), { mode: 'margins' }),
    ).rejects.toThrow('Could not read this file as a PDF');
  });
});
