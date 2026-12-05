// PDF batch slice 2a — print-layout family (6 Dec 2026).
// Shared embed-and-place helper + n-up / booklet / resizer / margins.
// Text positions are checked with pdf.js (disableWorker); plain text
// per page via the shared extractPdfText helper (Batch 1 pattern).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  PT_PER_MM,
  addPdfMargins,
  bookletSides,
  displayedSize,
  fitScale,
  makeBookletPdf,
  mmToPt,
  nUpBestDirection,
  nUpGrid,
  nUpPdf,
  ptToMm,
  resizePdfPages,
  resizeTargetSize,
  rotationMatrixFor,
  getPdfPageSizes,
  type RotationMatrix,
} from '../../tools/pdfPrintLayout';
import { extractPdfText } from '../../tools/pdfToText';

const STANDARD_FONTS = new URL(
  '../../../../node_modules/pdfjs-dist/standard_fonts/',
  import.meta.url,
).href;

const A4: [number, number] = [595.28, 841.89];

async function makePdf(
  count: number,
  opts?: { landscapePages?: number[]; rotatedPages?: Record<number, number> },
): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i += 1) {
    const landscape = opts?.landscapePages?.includes(i) ?? false;
    const [pw, ph] = landscape ? [A4[1], A4[0]] : [A4[0], A4[1]];
    const page = doc.addPage([pw, ph]);
    const rot = opts?.rotatedPages?.[i];
    if (rot) page.setRotation(degrees(rot));
    page.drawText(`Page ${i}`, { x: 50, y: ph - 90, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageCountOf(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPageCount();
}

async function pageSizesOf(blob: Blob): Promise<Array<{ width: number; height: number }>> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPages().map((p) => p.getSize());
}

async function pageTextsOf(blob: Blob): Promise<string[]> {
  const file = new File([blob], 't.pdf', { type: 'application/pdf' });
  const result = await extractPdfText(file);
  return result.perPage.map((p) => p.text);
}

interface TextItem {
  str: string;
  transform: number[];
}

async function pageItemsOf(blob: Blob): Promise<TextItem[][]> {
  const pdf = await pdfjs
    .getDocument({
      data: await blob.arrayBuffer(),
      standardFontDataUrl: STANDARD_FONTS,
      disableWorker: true,
    } as Parameters<typeof pdfjs.getDocument>[0])
    .promise;
  const out: TextItem[][] = [];
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const items: TextItem[] = [];
    for (const item of content.items) {
      if ('str' in item) items.push({ str: item.str, transform: [...item.transform] });
    }
    out.push(items);
  }
  await pdf.destroy();
  return out;
}

function applyMatrix(m: RotationMatrix, x: number, y: number): [number, number] {
  const [a, b, c, d, e, f] = m;
  return [a * x + c * y + e, b * x + d * y + f];
}

describe('pure geometry', () => {
  it('mm <-> pt round-trip (25.4 mm = 72 pt)', () => {
    expect(mmToPt(25.4)).toBeCloseTo(72, 6);
    expect(ptToMm(72)).toBeCloseTo(25.4, 6);
    expect(PT_PER_MM).toBeCloseTo(72 / 25.4, 10);
  });

  it('displayedSize swaps width/height on 90/270 only', () => {
    expect(displayedSize(595, 842, 0)).toEqual({ width: 595, height: 842 });
    expect(displayedSize(595, 842, 90)).toEqual({ width: 842, height: 595 });
    expect(displayedSize(595, 842, 180)).toEqual({ width: 595, height: 842 });
    expect(displayedSize(595, 842, 270)).toEqual({ width: 842, height: 595 });
  });

  it('rotationMatrixFor maps every corner into the displayed box', () => {
    const box = { x: 0, y: 0, width: 595.28, height: 841.89 };
    for (const angle of [0, 90, 180, 270]) {
      const m = rotationMatrixFor(box, angle);
      const { width: dw, height: dh } = displayedSize(box.width, box.height, angle);
      const corners = [
        [0, 0],
        [box.width, 0],
        [0, box.height],
        [box.width, box.height],
      ].map(([x, y]) => applyMatrix(m, x, y));
      const xs = corners.map(([x]) => x);
      const ys = corners.map(([, y]) => y);
      expect(Math.min(...xs)).toBeCloseTo(0, 6);
      expect(Math.max(...xs)).toBeCloseTo(dw, 6);
      expect(Math.min(...ys)).toBeCloseTo(0, 6);
      expect(Math.max(...ys)).toBeCloseTo(dh, 6);
    }
  });

  it('rotationMatrixFor honours a non-zero MediaBox origin', () => {
    const box = { x: 10, y: 20, width: 100, height: 200 };
    const m = rotationMatrixFor(box, 90);
    // Displayed box is [0,200] x [0,100]: (10,20) -> (0,100),
    // (110,20) -> (0,0), (10,220) -> (200,100), (110,220) -> (200,0).
    expect(applyMatrix(m, 10, 20)).toEqual([0, 100]);
    expect(applyMatrix(m, 110, 20)).toEqual([0, 0]);
    expect(applyMatrix(m, 10, 220)).toEqual([200, 100]);
    expect(applyMatrix(m, 110, 220)).toEqual([200, 0]);
  });

  it('fitScale keeps proportions (min of the two ratios)', () => {
    expect(fitScale(100, 200, 50, 50)).toBe(0.25);
    expect(fitScale(100, 50, 200, 200)).toBe(2);
    expect(fitScale(0, 50, 100, 100)).toBe(0);
  });

  it('nUpBestDirection: 2/6/8 landscape, 4/9/16 portrait', () => {
    expect(nUpBestDirection(2)).toBe('landscape');
    expect(nUpBestDirection(6)).toBe('landscape');
    expect(nUpBestDirection(8)).toBe('landscape');
    expect(nUpBestDirection(4)).toBe('portrait');
    expect(nUpBestDirection(9)).toBe('portrait');
    expect(nUpBestDirection(16)).toBe('portrait');
  });

  it('nUpGrid matches sheet orientation', () => {
    expect(nUpGrid(2, 'landscape')).toEqual({ cols: 2, rows: 1 });
    expect(nUpGrid(2, 'portrait')).toEqual({ cols: 1, rows: 2 });
    expect(nUpGrid(6, 'landscape')).toEqual({ cols: 3, rows: 2 });
    expect(nUpGrid(6, 'portrait')).toEqual({ cols: 2, rows: 3 });
    expect(nUpGrid(8, 'landscape')).toEqual({ cols: 4, rows: 2 });
    expect(nUpGrid(9, 'portrait')).toEqual({ cols: 3, rows: 3 });
    expect(nUpGrid(16, 'portrait')).toEqual({ cols: 4, rows: 4 });
  });

  it('bookletSides: 8 pages -> 8|1, 2|7, 6|3, 4|5', () => {
    const r = bookletSides(8);
    expect(r.blanksAdded).toBe(0);
    expect(r.paddedTotal).toBe(8);
    expect(r.sides).toEqual([
      [8, 1],
      [2, 7],
      [6, 3],
      [4, 5],
    ]);
  });

  it('bookletSides: 10 pages -> 2 blanks, 6 sides, blanks on the outer sides', () => {
    const r = bookletSides(10);
    expect(r.blanksAdded).toBe(2);
    expect(r.paddedTotal).toBe(12);
    expect(r.sides).toEqual([
      [null, 1],
      [2, null],
      [10, 3],
      [4, 9],
      [8, 5],
      [6, 7],
    ]);
  });

  it('bookletSides: 1 page -> 3 blanks', () => {
    const r = bookletSides(1);
    expect(r.blanksAdded).toBe(3);
    expect(r.sides).toHaveLength(2);
  });

  it('resizeTargetSize: custom 200x200 mm', () => {
    const [w, h] = resizeTargetSize({ size: 'custom', customWidthMm: 200, customHeightMm: 200 });
    expect(w).toBeCloseTo(mmToPt(200), 6);
    expect(h).toBeCloseTo(mmToPt(200), 6);
    expect(() => resizeTargetSize({ size: 'custom', customWidthMm: 5, customHeightMm: 200 })).toThrow();
  });
});

describe('nUpPdf', () => {
  it('10 pages at 4-up -> 3 sheets, grid order, text selectable, 2 empty slots', async () => {
    const pdf = await makePdf(10);
    const r = await nUpPdf(pdf, { per: 4 });
    expect(r.sheets).toBe(3);
    expect(r.sourcePages).toBe(10);
    expect(r.emptySlots).toBe(2);
    expect(await pageCountOf(r.blob)).toBe(3);
    expect(await pageTextsOf(r.blob)).toEqual([
      'Page 1 Page 2 Page 3 Page 4',
      'Page 5 Page 6 Page 7 Page 8',
      'Page 9 Page 10',
    ]);
  });

  it('2-up best fit -> landscape sheets', async () => {
    const pdf = await makePdf(4);
    const r = await nUpPdf(pdf, { per: 2 });
    expect(r.sheetWidthPt).toBeGreaterThan(r.sheetHeightPt);
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeGreaterThan(sizes[0].height);
  });

  it('border toggle changes the output (frames drawn), still valid', async () => {
    const pdf = await makePdf(4);
    const plain = await nUpPdf(pdf, { per: 4, border: false });
    const framed = await nUpPdf(pdf, { per: 4, border: true });
    expect(framed.blob.size).toBeGreaterThan(plain.blob.size);
    expect(await pageCountOf(framed.blob)).toBe(1);
  });

  it('a bigger margin moves the placed text right/down measurably', async () => {
    const pdf = await makePdf(4);
    const small = await nUpPdf(pdf, { per: 4, marginMm: 8 });
    const big = await nUpPdf(pdf, { per: 4, marginMm: 28 });
    const xSmall = (await pageItemsOf(small.blob))[0][0].transform[4];
    const xBig = (await pageItemsOf(big.blob))[0][0].transform[4];
    expect(xBig).toBeGreaterThan(xSmall + 40);
  });

  it('rejects an invalid per value and a non-PDF file', async () => {
    const pdf = await makePdf(2);
    await expect(nUpPdf(pdf, { per: 3 as never })).rejects.toThrow();
    const junk = new Blob(['not a pdf'], { type: 'application/pdf' });
    await expect(nUpPdf(junk, { per: 4 })).rejects.toThrow();
  });
});

describe('makeBookletPdf', () => {
  it('8 pages -> 4 sides in order 8|1, 2|7, 6|3, 4|5 (left page first)', async () => {
    const pdf = await makePdf(8);
    const r = await makeBookletPdf(pdf, {});
    expect(r.sheets).toBe(2);
    expect(r.sides).toBe(4);
    expect(r.blanksAdded).toBe(0);
    expect(await pageCountOf(r.blob)).toBe(4);
    const items = await pageItemsOf(r.blob);
    const leftRight = (side: TextItem[]): [string, string] => {
      const sorted = [...side].sort((a, b) => a.transform[4] - b.transform[4]);
      return [sorted[0].str, sorted[1].str];
    };
    expect(leftRight(items[0])).toEqual(['Page 8', 'Page 1']);
    expect(leftRight(items[1])).toEqual(['Page 2', 'Page 7']);
    expect(leftRight(items[2])).toEqual(['Page 6', 'Page 3']);
    expect(leftRight(items[3])).toEqual(['Page 4', 'Page 5']);
  });

  it('10 pages -> 12 padded pages, 2 blanks, outer sides half-empty', async () => {
    const pdf = await makePdf(10);
    const r = await makeBookletPdf(pdf, {});
    expect(r.blanksAdded).toBe(2);
    expect(r.paddedPages).toBe(12);
    expect(r.sheets).toBe(3);
    expect(await pageCountOf(r.blob)).toBe(6);
    const texts = await pageTextsOf(r.blob);
    expect(texts[0]).toBe('Page 1');
    expect(texts[1]).toBe('Page 2');
  });

  it('fold line draws extra content (larger output), still valid', async () => {
    const pdf = await makePdf(4);
    const plain = await makeBookletPdf(pdf, { foldLine: false });
    const folded = await makeBookletPdf(pdf, { foldLine: true });
    expect(folded.blob.size).toBeGreaterThan(plain.blob.size);
    expect(await pageCountOf(folded.blob)).toBe(2);
  });
});

describe('resizePdfPages', () => {
  it('mixed-orientation fixture -> all pages exactly A4, orientation kept under Match', async () => {
    const pdf = await makePdf(3, { landscapePages: [2] });
    const r = await resizePdfPages(pdf, { size: 'a4', direction: 'match', content: 'fit' });
    expect(r.pageCount).toBe(3);
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeCloseTo(595.28, 2);
    expect(sizes[0].height).toBeCloseTo(841.89, 2);
    expect(sizes[1].width).toBeCloseTo(841.89, 2);
    expect(sizes[1].height).toBeCloseTo(595.28, 2);
    expect(sizes[2].width).toBeCloseTo(595.28, 2);
    expect(await pageTextsOf(r.blob)).toEqual(['Page 1', 'Page 2', 'Page 3']);
  });

  it('custom 200x200 mm works', async () => {
    const pdf = await makePdf(2);
    const r = await resizePdfPages(pdf, {
      size: 'custom',
      customWidthMm: 200,
      customHeightMm: 200,
    });
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeCloseTo(mmToPt(200), 2);
    expect(sizes[0].height).toBeCloseTo(mmToPt(200), 2);
  });

  it('keep mode on a smaller target flags cropping; fit mode does not', async () => {
    const pdf = await makePdf(1);
    const kept = await resizePdfPages(pdf, { size: 'a5', direction: 'match', content: 'keep' });
    expect(kept.croppedAny).toBe(true);
    const fitted = await resizePdfPages(pdf, { size: 'a5', direction: 'match', content: 'fit' });
    expect(fitted.croppedAny).toBe(false);
  });

  it('Always portrait turns a landscape page portrait', async () => {
    const pdf = await makePdf(1, { landscapePages: [1] });
    const r = await resizePdfPages(pdf, { size: 'a4', direction: 'portrait', content: 'fit' });
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeLessThan(sizes[0].height);
  });

  it('a 90-degree rotated source page is placed as displayed (text stays rotated)', async () => {
    const pdf = await makePdf(1, { rotatedPages: { 1: 90 } });
    const r = await resizePdfPages(pdf, { size: 'a4', direction: 'match', content: 'fit' });
    const items = await pageItemsOf(r.blob);
    expect(items[0][0].str).toBe('Page 1');
    const [a, b] = items[0][0].transform;
    // Displayed text of a /Rotate=90 page reads vertically: a ~ 0, b != 0.
    expect(Math.abs(a)).toBeLessThan(0.01);
    expect(Math.abs(b)).toBeGreaterThan(1);
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeCloseTo(841.89, 2);
    expect(sizes[0].height).toBeCloseTo(595.28, 2);
  });
});

describe('addPdfMargins', () => {
  it('A4 with defaults -> 240 x 317 mm, content unscaled and selectable', async () => {
    const pdf = await makePdf(2);
    const r = await addPdfMargins(pdf, {});
    expect(r.pageCount).toBe(2);
    expect(r.newWidthMm).toBeCloseTo(240, 0.5);
    expect(r.newHeightMm).toBeCloseTo(317, 0.5);
    const sizes = await pageSizesOf(r.blob);
    expect(sizes[0].width).toBeCloseTo(mmToPt(240), 1);
    expect(sizes[0].height).toBeCloseTo(mmToPt(317), 1);
    // Unscaled: the 24 pt sample text is still 24 pt in the output.
    const items = await pageItemsOf(r.blob);
    expect(items[0][0].transform[0]).toBeCloseTo(24, 2);
    expect(items[0][0].transform[3]).toBeCloseTo(24, 2);
    expect(await pageTextsOf(r.blob)).toEqual(['Page 1', 'Page 2']);
  });

  it('mirror swaps left/right on even pages (wide margin on the spine side)', async () => {
    const pdf = await makePdf(2);
    const r = await addPdfMargins(pdf, { mirror: true });
    const items = await pageItemsOf(r.blob);
    const xOdd = items[0][0].transform[4];
    const xEven = items[1][0].transform[4];
    // Odd page: 20 mm left + 50 pt text offset; even: 10 mm left + 50 pt.
    expect(xOdd - xEven).toBeCloseTo(mmToPt(10), 1);
  });

  it('without mirror, odd and even pages place text at the same x', async () => {
    const pdf = await makePdf(2);
    const r = await addPdfMargins(pdf, {});
    const items = await pageItemsOf(r.blob);
    expect(items[0][0].transform[4]).toBeCloseTo(items[1][0].transform[4], 2);
  });

  it('all-zero margins are rejected; page sizes are readable first', async () => {
    const pdf = await makePdf(1);
    await expect(addPdfMargins(pdf, { topMm: 0, rightMm: 0, bottomMm: 0, leftMm: 0 })).rejects.toThrow();
    const sizes = await getPdfPageSizes(pdf);
    expect(sizes[0].widthPt).toBeCloseTo(595.28, 2);
    expect(sizes[0].heightPt).toBeCloseTo(841.89, 2);
  });
});
