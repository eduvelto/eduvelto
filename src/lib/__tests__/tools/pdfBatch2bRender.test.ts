// Slice 2b — shared render pipeline tests (real pdf.js legacy build
// + fake canvas; see pdfRenderFakeDeps.ts for how the fake simulates
// ink). The real pixel bytes are verified in a live browser, where a
// real canvas exists.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  applyGrayscale,
  grayscaleValue,
  inkCoverage,
  isBlankPage,
  renderPdfPages,
  type ImageDataLike,
} from '../../tools/pdfRender';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

function imageData(pixels: Array<[number, number, number]>): ImageDataLike {
  const data = new Uint8ClampedArray(pixels.length * 4);
  pixels.forEach(([r, g, b], i) => {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  });
  return { data, width: pixels.length, height: 1 };
}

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

describe('inkCoverage / isBlankPage (pure)', () => {
  it('all-white is 0, all-black is 1, half dark is 0.5', () => {
    expect(inkCoverage(imageData([[255, 255, 255]]))).toBe(0);
    expect(inkCoverage(imageData([[0, 0, 0]]))).toBe(1);
    expect(
      inkCoverage(
        imageData([
          [255, 255, 255],
          [0, 0, 0],
        ]),
      ),
    ).toBe(0.5);
  });

  it('a coloured pixel counts as ink (a dark channel is enough)', () => {
    expect(inkCoverage(imageData([[255, 255, 0]]))).toBe(1);
    expect(inkCoverage(imageData([[250, 250, 250]]))).toBe(0);
  });

  it('thresholds separate speck-level ink from real content', () => {
    const faint = imageData([[239, 239, 239]]);
    expect(isBlankPage(faint, 0.002)).toBe(false);
    const white = imageData([[255, 255, 255]]);
    expect(isBlankPage(white, 0.0005)).toBe(true);
  });
});

describe('grayscaleValue / applyGrayscale (pure)', () => {
  it('luminance weights match BT.601', () => {
    expect(grayscaleValue(255, 0, 0)).toBe(76);
    expect(grayscaleValue(0, 255, 0)).toBe(150);
    expect(grayscaleValue(0, 0, 255)).toBe(29);
    expect(grayscaleValue(255, 255, 255)).toBe(255);
    expect(grayscaleValue(0, 0, 0)).toBe(0);
  });

  it('turns pixels grey in place and leaves alpha alone', () => {
    const img = imageData([[255, 0, 0]]);
    img.data[3] = 128;
    applyGrayscale(img);
    expect(img.data[0]).toBe(76);
    expect(img.data[1]).toBe(76);
    expect(img.data[2]).toBe(76);
    expect(img.data[3]).toBe(128);
  });
});

describe('renderPdfPages (real pdf.js + fake canvas)', () => {
  it('renders each page with size and pixels, in order', async () => {
    const pdf = await makePdf(2);
    const seen: Array<[number, number]> = [];
    const sizes: Array<[number, number]> = [];
    const result = await renderPdfPages(
      pdf,
      {
        scale: 1,
        deps: fakeRenderDeps(),
        onProgress: (done, total) => seen.push([done, total]),
      },
      (page) => {
        sizes.push([page.width, page.height]);
        expect(page.imageData.data.length).toBe(page.width * page.height * 4);
      },
    );
    expect(result.pageCount).toBe(2);
    expect(sizes).toEqual([
      [400, 600],
      [400, 600],
    ]);
    expect(seen).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it('rejects an empty blob, a bad scale and too many pages', async () => {
    const pdf = await makePdf(3);
    await expect(renderPdfPages(new Blob([]), { scale: 1 }, () => {})).rejects.toThrow(
      /non-empty/,
    );
    await expect(renderPdfPages(pdf, { scale: 0.1 }, () => {})).rejects.toThrow(/scale/);
    await expect(
      renderPdfPages(pdf, { scale: 1, maxPages: 2, deps: fakeRenderDeps() }, () => {}),
    ).rejects.toThrow(/up to 2 pages/);
  });

  it('rejects a non-PDF', async () => {
    await expect(
      renderPdfPages(new Blob([new Uint8Array([1, 2, 3])]), { scale: 1 }, () => {}),
    ).rejects.toThrow(/Could not read/);
  });
});
