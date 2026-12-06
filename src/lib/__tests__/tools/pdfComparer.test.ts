// PDF Comparer — unit tests.
//
// The pixel math is tested with hand-built pixels (the Node fake
// canvas cannot tell two different text pages apart — both paint
// the same synthetic ink — so real-difference detection is proven
// at the pure-function level). The pipeline is tested end to end
// with the fake canvas: identical files diff to 0%, unequal page
// counts flag the extra page, and the diff PDF has one page per
// page of the longer file.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  blankImageData,
  comparePdfs,
  diffPixels,
  padToSize,
  toRealImageData,
  validateTolerance,
  DIFF_CHANGED_RGB,
  type ImageDataLike,
} from '../../tools/pdfComparer';
import type { PdfCanvas, PdfDomDeps } from '../../tools/pdfToJpg';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

function imageData(width: number, height: number, fill: (x: number, y: number) => [number, number, number]): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = fill(x, y);
      const o = (y * width + x) * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = 255;
    }
  }
  return { data, width, height };
}

const white = () => imageData(4, 4, () => [255, 255, 255]);

async function makePdf(pages: number, label: string): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`${label} page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('diffPixels (pure)', () => {
  it('identical images diff to 0% and fade to light grey', () => {
    const a = imageData(2, 2, () => [0, 0, 0]);
    const result = diffPixels(a, a, 10);
    expect(result.percentDifferent).toBe(0);
    expect(result.changedPixels).toBe(0);
    expect(result.totalPixels).toBe(4);
    // Black unchanged pixel fades to 255 - 255*0.2 = 204 grey.
    expect(result.diff.data[0]).toBe(204);
    expect(result.diff.data[1]).toBe(204);
    expect(result.diff.data[2]).toBe(204);
  });

  it('one changed pixel in four is 25%, painted red', () => {
    const a = white();
    const b = imageData(4, 4, (x) => (x === 0 ? [0, 0, 0] : [255, 255, 255]));
    const result = diffPixels(a, b, 10);
    expect(result.percentDifferent).toBe(25);
    expect(result.changedPixels).toBe(4);
    expect(result.diff.data[0]).toBe(DIFF_CHANGED_RGB.r);
    expect(result.diff.data[1]).toBe(DIFF_CHANGED_RGB.g);
    expect(result.diff.data[2]).toBe(DIFF_CHANGED_RGB.b);
  });

  it('tolerance ignores small differences and catches big ones (monotonic)', () => {
    const a = white();
    // Every pixel differs by 5 in the red channel only.
    const b = imageData(4, 4, () => [250, 255, 255]);
    expect(diffPixels(a, b, 10).percentDifferent).toBe(0);
    expect(diffPixels(a, b, 4).percentDifferent).toBe(100);
    expect(diffPixels(a, b, 0).percentDifferent).toBe(100);
    // A 90-difference is caught at tolerance 0 and 89, ignored at 90.
    const c = imageData(4, 4, () => [165, 255, 255]);
    expect(diffPixels(a, c, 89).percentDifferent).toBe(100);
    expect(diffPixels(a, c, 90).percentDifferent).toBe(0);
  });

  it('requires same-size inputs', () => {
    expect(() => diffPixels(white(), imageData(2, 2, () => [0, 0, 0]), 10)).toThrow(
      /same size/,
    );
  });

  it('padToSize pads with white and keeps the original pixels', () => {
    const small = imageData(2, 2, () => [0, 0, 0]);
    const padded = padToSize(small, 4, 4);
    expect(padded.width).toBe(4);
    expect(padded.height).toBe(4);
    expect(padded.data[0]).toBe(0);
    // Bottom-right corner is the white padding.
    const o = (3 * 4 + 3) * 4;
    expect(padded.data[o]).toBe(255);
  });

  it('blankImageData is all white', () => {
    const blank = blankImageData(2, 2);
    expect(Array.from(blank.data).every((v, i) => (i % 4 === 3 ? v === 255 : v === 255))).toBe(true);
  });

  it('validateTolerance accepts 0–90 only', () => {
    expect(() => validateTolerance(0)).not.toThrow();
    expect(() => validateTolerance(90)).not.toThrow();
    expect(() => validateTolerance(-1)).toThrow(/between 0 and 90/);
    expect(() => validateTolerance(91)).toThrow(/between 0 and 90/);
  });
});

describe('comparePdfs (pipeline, fake canvas)', () => {
  it('two identical PDFs diff to ~0% on every page', async () => {
    const a = await makePdf(2, 'Same');
    const b = await makePdf(2, 'Same');
    const result = await comparePdfs(a, b, { deps: fakeRenderDeps() });
    expect(result.pageCount).toBe(2);
    expect(result.pageCountA).toBe(2);
    expect(result.pageCountB).toBe(2);
    for (const p of result.pages) {
      expect(p.percentDifferent).toBe(0);
      expect(p.onlyIn).toBeNull();
      expect(p.diffJpeg.size).toBeGreaterThan(0);
      expect(p.aJpeg.size).toBeGreaterThan(0);
      expect(p.bJpeg.size).toBeGreaterThan(0);
    }
    const out = await PDFDocument.load(new Uint8Array(await result.diffPdf.arrayBuffer()));
    expect(out.getPageCount()).toBe(2);
  }, 60000);

  it('unequal page counts flag the extra page as entirely changed', async () => {
    const a = await makePdf(2, 'Short');
    const b = await makePdf(3, 'Long');
    const result = await comparePdfs(a, b, { deps: fakeRenderDeps() });
    expect(result.pageCount).toBe(3);
    expect(result.pages[2].onlyIn).toBe('b');
    expect(result.pages[2].percentDifferent).toBe(100);
    expect(result.pages[0].onlyIn).toBeNull();
    const out = await PDFDocument.load(new Uint8Array(await result.diffPdf.arrayBuffer()));
    expect(out.getPageCount()).toBe(3);
  }, 60000);

  it('reports progress per page and rejects a bad tolerance', async () => {
    const a = await makePdf(2, 'A');
    const b = await makePdf(2, 'B');
    const seen: number[] = [];
    await comparePdfs(a, b, {
      deps: fakeRenderDeps(),
      onProgress: (done) => {
        seen.push(done);
      },
    });
    expect(seen).toEqual([1, 2]);
    await expect(
      comparePdfs(a, b, { tolerance: 91, deps: fakeRenderDeps() }),
    ).rejects.toThrow(/between 0 and 90/);
    await expect(comparePdfs(new Blob([]), b, { deps: fakeRenderDeps() })).rejects.toThrow(
      /two non-empty/,
    );
  }, 60000);
});

describe('putImageData real-ImageData regression (6 Dec 2026)', () => {
  // The browser's putImageData type-checks its first argument: a
  // plain { data, width, height } object throws
  // "parameter 1 is not of type 'ImageData'" on EVERY Run, with any
  // input (reproduced with the tool's own samples and two uploaded
  // PDFs). The Node fake canvas accepts anything, so the plain
  // fakeRenderDeps never caught it — this strict fake enforces the
  // browser check, so comparePdfs must build a real ImageData via
  // ctx.createImageData before painting the diff.
  class StrictImageData {
    readonly data: Uint8ClampedArray;
    readonly width: number;
    readonly height: number;
    constructor(width: number, height: number) {
      this.width = width;
      this.height = height;
      this.data = new Uint8ClampedArray(width * height * 4);
    }
  }

  function strictRenderDeps(): PdfDomDeps {
    const base = fakeRenderDeps();
    return {
      createCanvas: (width: number, height: number) => {
        const canvas = base.createCanvas(width, height);
        const realCtx = canvas.getContext('2d') as unknown as Record<
          string | symbol,
          unknown
        >;
        const strictCtx = new Proxy(realCtx, {
          get: (target, prop) => {
            if (prop === 'createImageData') {
              return (w: number, h: number) => new StrictImageData(w, h);
            }
            if (prop === 'putImageData') {
              return (image: unknown) => {
                if (!(image instanceof StrictImageData)) {
                  throw new TypeError(
                    "Failed to execute 'putImageData' on 'CanvasRenderingContext2D': parameter 1 is not of type 'ImageData'",
                  );
                }
              };
            }
            const value = target[prop];
            return typeof value === 'function'
              ? (value as (...args: unknown[]) => unknown).bind(target)
              : value;
          },
        });
        return {
          ...canvas,
          getContext: () => strictCtx,
        } as unknown as PdfCanvas;
      },
    };
  }

  it('comparePdfs paints the diff through a real ImageData (strict fake)', async () => {
    const a = await makePdf(1, 'Strict A');
    const b = await makePdf(1, 'Strict B');
    const result = await comparePdfs(a, b, { deps: strictRenderDeps() });
    expect(result.pageCount).toBe(1);
    expect(result.pages[0].diffJpeg.size).toBeGreaterThan(0);
  }, 60000);

  it('toRealImageData copies pixels into the created ImageData', () => {
    const ctx = {
      createImageData: (w: number, h: number) => new StrictImageData(w, h),
    } as unknown as CanvasRenderingContext2D;
    const src = imageData(2, 1, () => [10, 20, 30]);
    const out = toRealImageData(ctx, src);
    expect(out).toBeInstanceOf(StrictImageData);
    expect(out.width).toBe(2);
    expect(out.data[0]).toBe(10);
    expect(out.data[1]).toBe(20);
    expect(out.data[2]).toBe(30);
  });

  it('toRealImageData falls back to the plain buffer without createImageData', () => {
    const ctx = {} as unknown as CanvasRenderingContext2D;
    const src = imageData(2, 1, () => [10, 20, 30]);
    expect(toRealImageData(ctx, src)).toBe(src);
  });
});
