// Depth batch 3, Slice A — PDF Splitter / PDF to Text / Image Resizer.
// Regression tests for the depth added 17 Dec 2026: split progress,
// line-break-preserving text extraction, page-range selection with
// word stats, percentage scaling, output naming and source dimensions.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { splitPdfIntoFiles } from '../../tools/pdfSplitter';
import {
  countTextWords,
  extractPdfText,
  joinTextItemsWithLines,
} from '../../tools/pdfToText';
import {
  computePercentDimensions,
  resizeImageDetailed,
  resizedFileName,
} from '../../tools/imageResizer';
import type { ImageDomDeps, MinimalCanvas } from '../../tools/imageCompressor';

async function makePdf(pages: string[]): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const text of pages) {
    const page = doc.addPage([400, 600]);
    if (text) page.drawText(text, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'notes.pdf', { type: 'application/pdf' });
}

describe('splitPdfIntoFiles progress', () => {
  it('reports (done, total) after each output file', async () => {
    const pdf = await makePdf(['One', 'Two', 'Three']);
    const seen: Array<[number, number]> = [];
    const out = await splitPdfIntoFiles(pdf, [[1, 2], [3]], (done, total) => {
      seen.push([done, total]);
    });
    expect(out).toHaveLength(2);
    expect(seen).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });
});

describe('joinTextItemsWithLines — line breaks survive extraction', () => {
  it('keeps pdf.js line ends as newlines instead of one flat line', () => {
    expect(
      joinTextItemsWithLines([
        { str: 'Hello ', hasEOL: false },
        { str: 'world', hasEOL: true },
        { str: 'Second   line', hasEOL: true },
        { str: '', hasEOL: true },
        { str: 'Third', hasEOL: false },
      ]),
    ).toBe('Hello world\nSecond line\n\nThird');
  });

  it('no line ends behaves like the old flat join; empty gives empty', () => {
    expect(
      joinTextItemsWithLines([
        { str: 'আমি', hasEOL: false },
        { str: 'ঢাকা যাবো', hasEOL: false },
      ]),
    ).toBe('আমি ঢাকা যাবো');
    expect(joinTextItemsWithLines([])).toBe('');
    expect(joinTextItemsWithLines([{ str: '  ', hasEOL: true }])).toBe('');
  });

  it('does not start or end with blank lines', () => {
    expect(
      joinTextItemsWithLines([
        { str: '', hasEOL: true },
        { str: 'Body', hasEOL: true },
        { str: '', hasEOL: true },
      ]),
    ).toBe('Body');
  });
});

describe('countTextWords', () => {
  it('counts English and Bangla words across lines', () => {
    expect(countTextWords('Hello world\nSecond line')).toBe(4);
    expect(countTextWords('আমি ঢাকা যাবো।')).toBe(3);
    expect(countTextWords('  ')).toBe(0);
    expect(countTextWords('')).toBe(0);
  });
});

describe('extractPdfText page-range selection', () => {
  it('extracts only the chosen pages, in page order, with stats', async () => {
    const pdf = await makePdf(['Alpha one', 'Beta two', 'Gamma three']);
    const result = await extractPdfText(pdf, { pages: [3, 1, 3] });
    expect(result.pageCount).toBe(3);
    expect(result.selectedPages).toEqual([1, 3]);
    expect(result.perPage.map((p) => p.page)).toEqual([1, 3]);
    expect(result.text).toContain('Alpha one');
    expect(result.text).toContain('Gamma three');
    expect(result.text).not.toContain('Beta');
    expect(result.wordCount).toBe(4);
    expect(result.pagesWithText).toBe(2);
  });

  it('a chosen range works even when the whole PDF is over the page cap', async () => {
    const pdf = await makePdf(['Alpha', 'Beta', 'Gamma']);
    const result = await extractPdfText(pdf, { maxPages: 2, pages: [2] });
    expect(result.selectedPages).toEqual([2]);
    expect(result.text).toContain('Beta');
    // Without a range the same PDF is still over the cap.
    await expect(extractPdfText(pdf, { maxPages: 2 })).rejects.toThrow(/at a time/);
  });

  it('rejects out-of-range and empty page selections', async () => {
    const pdf = await makePdf(['Alpha', 'Beta']);
    await expect(extractPdfText(pdf, { pages: [3] })).rejects.toThrow(/out of range/);
    await expect(extractPdfText(pdf, { pages: [] })).rejects.toThrow(/at least one page/);
  });

  it('counts pages without text honestly (partial scanned PDF)', async () => {
    const pdf = await makePdf(['Alpha one', '']);
    const result = await extractPdfText(pdf);
    expect(result.pagesWithText).toBe(1);
    expect(result.selectedPages).toEqual([1, 2]);
  });
});

describe('computePercentDimensions', () => {
  it('scales both sides by the percentage (hand-checks)', () => {
    expect(computePercentDimensions(800, 600, 50)).toEqual({ width: 400, height: 300 });
    expect(computePercentDimensions(800, 600, 33)).toEqual({ width: 264, height: 198 });
    expect(computePercentDimensions(200, 200, 150)).toEqual({ width: 300, height: 300 });
    expect(computePercentDimensions(3000, 2000, 25)).toEqual({ width: 750, height: 500 });
  });

  it('never returns 0 px and rejects invalid percentages', () => {
    expect(computePercentDimensions(10000, 1, 1)).toEqual({ width: 100, height: 1 });
    expect(() => computePercentDimensions(800, 600, 0)).toThrow(/percentage/);
    expect(() => computePercentDimensions(800, 600, -50)).toThrow(/percentage/);
    expect(() => computePercentDimensions(800, 600, Number.NaN)).toThrow(/percentage/);
    // Result would exceed the 8000 px output cap.
    expect(() => computePercentDimensions(4000, 1000, 300)).toThrow(/8000/);
  });
});

describe('resizedFileName', () => {
  it('names the output after the source and the chosen format', () => {
    expect(resizedFileName('photo.png', 'image/jpeg')).toBe('photo-resized.jpg');
    expect(resizedFileName('my pic.WEBP', 'image/png')).toBe('my pic-resized.png');
    expect(resizedFileName('scan.jpeg', 'image/webp')).toBe('scan-resized.webp');
    expect(resizedFileName('', 'image/jpeg')).toBe('image-resized.jpg');
    expect(resizedFileName('a/b:c.png', 'image/jpeg')).toBe('b_c-resized.jpg');
  });
});

describe('resizeImageDetailed source dimensions', () => {
  it('reports the source size alongside the result (before/after)', async () => {
    const fakeImg = { naturalWidth: 800, naturalHeight: 600 } as unknown as HTMLImageElement;
    const deps: ImageDomDeps = {
      loadImage: () => Promise.resolve(fakeImg),
      createCanvas: (width: number, height: number): MinimalCanvas => ({
        width,
        height,
        getContext: () => ({ drawImage: () => {} }),
        toBlob: (callback: (blob: Blob | null) => void, type?: string) => {
          callback(new Blob([new Uint8Array(500)], { type: type ?? 'image/jpeg' }));
        },
      }),
    };
    const file = new Blob([new Uint8Array(1000)], { type: 'image/jpeg' });
    const result = await resizeImageDetailed(
      file,
      { width: 400, height: 300, outputType: 'image/png' },
      deps,
    );
    expect(result.sourceWidth).toBe(800);
    expect(result.sourceHeight).toBe(600);
    expect(result.blob.type).toBe('image/png');
  });
});
