// PDF import into the scanner — pdf.js render to pages (v0.2.8,
// Phase 3). Runs the REAL pdf.js parser on a REAL PDF built with
// pdf-lib, with an injected fake canvas (same pattern as
// pdfToJpg.test.ts) — the fake canvas only stands in for the
// browser's 2D context; real pixels are verified in the live probe.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  importPdfAsPages,
  SCAN_PDF_IMPORT_MAX_PAGES,
  SCAN_PDF_IMPORT_SCALE,
} from '../../tools/scanPdfImport';
import type { PdfCanvas, PdfDomDeps } from '../../tools/pdfToJpg';

/** Build a small PDF fixture with `count` numbered pages (400x600pt). */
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

/**
 * Fake canvas for Node: pdf.js's CanvasGraphics calls 2D-context
 * methods on it; every method is a no-op except the ones whose return
 * value pdf.js reads. toDataURL returns a minimal JPEG data URL so
 * the import pipeline completes.
 */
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
            if (prop === 'getTransform') {
              return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            }
            if (
              prop === 'createLinearGradient' ||
              prop === 'createRadialGradient' ||
              prop === 'createPattern'
            ) {
              return () => gradient;
            }
            if (prop === 'getImageData') {
              return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
            }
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
          cb(
            new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], {
              type: type ?? 'image/jpeg',
            }),
          );
        },
      };
      return canvas as unknown as PdfCanvas;
    },
  };
}

describe('importPdfAsPages', () => {
  it('imports every page, in order, as JPEG data URLs', async () => {
    const pages = await importPdfAsPages(await makePdf(3), { deps: fakeDeps() });
    expect(pages).toHaveLength(3);
    for (const p of pages) {
      expect(p.dataUrl.startsWith('data:image/jpeg')).toBe(true);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBeGreaterThan(0);
    }
    // 200 DPI: 400pt wide -> ~1111 px.
    expect(pages[0].width).toBeCloseTo((400 * 200) / 72, 0);
    expect(pages[0].height).toBeCloseTo((600 * 200) / 72, 0);
  });

  it('reports progress per page', async () => {
    const seen: [number, number][] = [];
    await importPdfAsPages(await makePdf(2), {
      deps: fakeDeps(),
      onProgress: (done, total) => seen.push([done, total]),
    });
    expect(seen).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it('throws on a non-PDF blob', async () => {
    await expect(
      importPdfAsPages(new Blob(['hello'], { type: 'text/plain' }), { deps: fakeDeps() }),
    ).rejects.toThrow(/Could not read/);
  });

  it('throws on an empty blob', async () => {
    await expect(importPdfAsPages(new Blob([]), { deps: fakeDeps() })).rejects.toThrow(
      /non-empty PDF/,
    );
  });

  it('refuses more pages than maxPages', async () => {
    await expect(
      importPdfAsPages(await makePdf(3), { deps: fakeDeps(), maxPages: 2 }),
    ).rejects.toThrow(/3 pages/);
  });
});

describe('import constants', () => {
  it('renders at 200 DPI and caps at 50 pages', () => {
    expect(SCAN_PDF_IMPORT_SCALE).toBeCloseTo(200 / 72, 6);
    expect(SCAN_PDF_IMPORT_MAX_PAGES).toBe(50);
  });
});
