// Regression tests for the 16 Dec 2026 runtime-audit PDF+image bugs
// (slice A fixes, 17 Dec 2026). Each test names the audit finding.
import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  normalizeBanglaDigits,
  parsePageSelection,
  parseSplitGroups,
  uniqueSplitFileNames,
} from '../../tools/pdfSplitter';
import { renderPdfToJpegs, type PdfCanvas, type PdfDomDeps } from '../../tools/pdfToJpg';
import { buildImagesPdf } from '../../tools/textPdf';
import { validateProtectOptions } from '../../tools/pdfPasswordProtector';
import { computeResizeDimensions, IMAGE_RESIZE_PRESETS } from '../../tools/imageResizer';
import { computeMergeLayout } from '../../tools/mergePhotoSignature';

describe('pdf splitter ZIP name collision', () => {
  it('groups [1,3] and [1,2,3] get unique names', () => {
    const names = uniqueSplitFileNames('report', [[1, 3], [1, 2, 3], [1, 3]]);
    expect(names).toEqual(['report-p1-3.pdf', 'report-p1-3-2.pdf', 'report-p1-3-3.pdf']);
    expect(new Set(names).size).toBe(3);
  });
});

describe('Bangla digits in page selections', () => {
  it('normalises and parses ১,৩-৫', () => {
    expect(normalizeBanglaDigits('১২৩')).toBe('123');
    expect(parsePageSelection('১,৩-৫', 10)).toEqual([1, 3, 4, 5]);
    expect(parseSplitGroups('১,৩; ১-৩', 10)).toEqual([[1, 3], [1, 2, 3]]);
    expect(parseSplitGroups('৭-', 10)).toEqual([[7, 8, 9, 10]]);
  });
});

function fakeDeps(): PdfDomDeps {
  return {
    createCanvas: (width: number, height: number) => {
      const gradient = { addColorStop: () => {} };
      const ctx = new Proxy(
        {},
        {
          get: (_target, prop: string | symbol) => {
            if (prop === 'canvas') return canvas;
            if (prop === 'measureText') return () => ({ width: 0 });
            if (prop === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            if (prop === 'createLinearGradient' || prop === 'createRadialGradient' || prop === 'createPattern') {
              return () => gradient;
            }
            if (prop === 'getImageData') return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
            if (prop === 'getLineDash') return () => [];
            return () => {};
          },
          set: () => true,
        },
      );
      const canvas = {
        width,
        height,
        getContext: () => ctx,
        toDataURL: () => 'data:image/jpeg;base64,/9j/',
        toBlob: (cb: (b: Blob | null) => void, type?: string) => {
          cb(new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], { type: type ?? 'image/jpeg' }));
        },
      };
      return canvas as unknown as PdfCanvas;
    },
  };
}

describe('pdf-to-jpg has no page cap (owner order 22 Dec 2026)', () => {
  it('51-page PDF converts all 51 pages; page 1 selected converts 1; empty selection throws', async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 51; i++) doc.addPage([200, 200]);
    const pdf = new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
    const out = await renderPdfToJpegs(pdf, { scale: 1, quality: 0.9, pages: [1] }, fakeDeps());
    expect(out).toHaveLength(1);
    expect(out[0].pageNumber).toBe(1);
    const all = await renderPdfToJpegs(pdf, { scale: 1, quality: 0.9 }, fakeDeps());
    expect(all).toHaveLength(51);
    await expect(
      renderPdfToJpegs(pdf, { scale: 1, quality: 0.9, pages: [] }, fakeDeps()),
    ).rejects.toThrow(/at least one page/);
  });
});

describe('images-to-pdf never declares WebP bytes as JPEG', () => {
  it('rejects a WebP data URL instead of embedding it as DCTDecode', async () => {
    const webp = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=';
    await expect(buildImagesPdf([{ dataUrl: webp, width: 10, height: 10 }])).rejects.toThrow(/not really a JPG or PNG/);
  });
});

describe('pdf password length guard', () => {
  it('rejects >127 UTF-8 bytes and leading dash, accepts 127 bytes', () => {
    expect(() => validateProtectOptions('a'.repeat(128), '')).toThrow(/too long/);
    expect(() => validateProtectOptions('ব'.repeat(43), '')).toThrow(/too long/); // 129 bytes
    expect(() => validateProtectOptions('--abcd', '')).toThrow(/start with/);
    expect(() => validateProtectOptions('abcd', 'x'.repeat(200))).toThrow(/Owner password is too long/);
    expect(() => validateProtectOptions('a'.repeat(127), '')).not.toThrow();
    expect(() => validateProtectOptions('বাংলা-পাস১২৩', '')).not.toThrow();
  });
});

describe('image resizer dimension bounds', () => {
  it('never returns 0 px and rejects out-of-range targets', () => {
    expect(computeResizeDimensions(10000, 1, { width: 10 })).toEqual({ width: 10, height: 1 });
    expect(() => computeResizeDimensions(800, 600, { width: 0.4, height: 0.4 })).toThrow(/between 1 and 8000/);
    expect(() => computeResizeDimensions(800, 600, { width: 100000, height: 100000 })).toThrow(/between 1 and 8000/);
    expect(computeResizeDimensions(800, 600, { width: 8000, height: 8000 })).toEqual({ width: 8000, height: 8000 });
  });
  it('preset sizes are exact when lock-aspect is off (UI preset path)', () => {
    expect(computeResizeDimensions(800, 600, { ...IMAGE_RESIZE_PRESETS.teletalkPhoto })).toEqual({ width: 300, height: 300 });
    expect(computeResizeDimensions(800, 600, { ...IMAGE_RESIZE_PRESETS.teletalkSignature })).toEqual({ width: 300, height: 80 });
  });
});

describe('merge photo+signature overlay stays on canvas', () => {
  it('tall signature at 100% is scaled inside the photo', () => {
    const layout = computeMergeLayout(300, 300, 100, 1000, 'overlay-bottom-right', 100);
    const sig = layout.signature;
    expect(sig.x).toBeGreaterThanOrEqual(0);
    expect(sig.y).toBeGreaterThanOrEqual(0);
    expect(sig.x + sig.w).toBeLessThanOrEqual(300);
    expect(sig.y + sig.h).toBeLessThanOrEqual(300);
    expect(sig.h).toBeGreaterThan(200); // scaled to fit, not a sliver
  });
  it('normal overlay hand-check unchanged', () => {
    const layout = computeMergeLayout(600, 800, 300, 80, 'overlay-bottom-right', 50);
    expect(layout.signature).toEqual({ x: 288, y: 708, w: 300, h: 80 });
  });
});
