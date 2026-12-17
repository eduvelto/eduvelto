// Depth11 slice A (17 Dec 2026): pdf-page-reorder, pdf-page-resizer,
// pdf-margin-adder, pdf-metadata-editor, pdf-image-stamper,
// pdf-word-counter, pdf-page-counter, image-grid-splitter.
// Every test pins a bug proven by probing the engines before the fix.
import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts, degrees } from 'pdf-lib';
import { countTextStats } from '../../tools/pdfWordCounter';
import { countPdfPages, pageCountCsv, sheetsFor } from '../../tools/pdfPageCounter';
import { editPdfMetadata, readPdfMetadata } from '../../tools/pdfMetadata';
import { stampImageOnPdf } from '../../tools/pdfImageStamper';
import {
  addPdfMargins,
  resizePdfPages,
  resizeTargetSize,
  STANDARD_PAGE_SIZES,
} from '../../tools/pdfPrintLayout';
import { organizePdfPages, createOrganizePlan } from '../../tools/pdfPageOps';
import { gridCells } from '../../tools/imageTools';
import { localizePdfError } from '../../tools/pdfErrorText';
import { tinyPngBytes } from './pdfRenderFakeDeps';

async function makePdf(pages = 3, size: [number, number] = [595, 842]): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage(size);
    page.drawText(`Page ${i + 1}`, { x: 50, y: size[1] - 62, size: 12, font });
  }
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
}
const asFile = (blob: Blob, name: string) =>
  new File([blob], name, { type: 'application/pdf' });

describe('pdf-word-counter (depth11)', () => {
  it('Bangla danda ends a sentence; punctuation-only tokens are not words', () => {
    const s = countTextStats('আমি স্কুলে যাই। সে বাড়ি যায়। — —');
    expect(s.sentences).toBe(2);
    expect(s.words).toBe(6);
  });
  it('decimal points do not split sentences; characters are code points', () => {
    const s = countTextStats('Price is 3.14 taka. Done 😀');
    expect(s.sentences).toBe(2);
    expect(s.characters).toBe([...'Price is 3.14 taka. Done 😀'].length);
  });
  it('guide example still holds: 17 words, 2 sentences, about 1 minute', () => {
    const s = countTextStats(
      'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.',
    );
    expect(s.words).toBe(17);
    expect(s.sentences).toBe(2);
    expect(s.readingMinutes).toBe(1);
  });
});

describe('pdf-page-counter (depth11)', () => {
  it('sheetsFor rejects fractional/negative/NaN page counts', () => {
    expect(() => sheetsFor(2.5)).toThrow();
    expect(() => sheetsFor(-1)).toThrow();
    expect(() => sheetsFor(Number.NaN)).toThrow();
    expect(sheetsFor(0)).toBe(0);
    expect(sheetsFor(7)).toBe(4);
  });
  it('CSV neutralises formula-injection names and quotes CR', () => {
    const csv = pageCountCsv({
      rows: [
        { name: '=2+5.pdf', pages: 1, sheets: 1, sizeBytes: 10 },
        { name: 'a\rb.pdf', pages: 2, sheets: 1, sizeBytes: 20 },
        { name: '@SUM(A1).pdf', pages: null, sheets: null, sizeBytes: 0 },
      ],
      totalPages: 3,
      totalSheets: 2,
      countedFiles: 2,
      totalSizeBytes: 30,
    });
    expect(csv).toContain("'=2+5.pdf");
    expect(csv).toContain('"a\rb.pdf"');
    expect(csv).toContain("'@SUM(A1).pdf");
    expect(csv).not.toMatch(/^=2\+5/m);
  });
  it('progress fires per file and totals include size', async () => {
    const a = asFile(await makePdf(7), 'a.pdf');
    const b = asFile(await makePdf(4), 'b.pdf');
    const seen: Array<[number, number]> = [];
    const r = await countPdfPages([a, b], (done, total) => seen.push([done, total]));
    expect(seen).toEqual([[1, 2], [2, 2]]);
    expect(r.totalPages).toBe(11);
    expect(r.totalSizeBytes).toBe(a.size + b.size);
  });
});

describe('pdf-metadata-editor (depth11)', () => {
  it('keywords typed with commas or spaces both split; duplicates dropped', async () => {
    const pdf = await makePdf(1);
    const out = await editPdfMetadata(pdf, { keywords: 'routine, class 6, routine' });
    const read = await readPdfMetadata(out);
    expect(read.metadata.keywords).toBe('routine class 6');
  });
  it('control characters in fields are stripped, not stored raw', async () => {
    const pdf = await makePdf(1);
    const out = await editPdfMetadata(pdf, { title: 'A\u0000B\nC' });
    const read = await readPdfMetadata(out);
    expect(read.metadata.title).toBe('A B C');
  });
});

describe('pdf-image-stamper (depth11)', () => {
  it('an invalid position is an honest error, not a silent default corner', async () => {
    const pdf = await makePdf(1);
    const img = new Blob([tinyPngBytes() as BlobPart], { type: 'image/png' });
    await expect(
      stampImageOnPdf(pdf, img, { position: 'middle' as never }),
    ).rejects.toThrow(/position/i);
  });
  it('a corrupt image with a PNG type gets a plain error, not raw pdf-lib text', async () => {
    const pdf = await makePdf(1);
    const img = new Blob(['not a png at all'], { type: 'image/png' });
    await expect(stampImageOnPdf(pdf, img, {})).rejects.toThrow(/could not read.*image/i);
  });
  it('image type falls back to the file extension when MIME is empty', async () => {
    const pdf = await makePdf(2);
    const img = new File([tinyPngBytes() as BlobPart], 'logo.png', { type: '' });
    const r = await stampImageOnPdf(pdf, img, { pages: '১' });
    expect(r.stampedPages).toEqual([1]);
  });
});

describe('pdf-page-resizer (depth11)', () => {
  it('resizeTargetSize returns a copy — mutating it cannot corrupt the table', () => {
    const [w, h] = resizeTargetSize({ size: 'a4' });
    const target = resizeTargetSize({ size: 'a4' });
    target[0] = 1;
    expect(STANDARD_PAGE_SIZES.a4[0]).toBe(w);
    expect(resizeTargetSize({ size: 'a4' })).toEqual([w, h]);
  });
  it('invalid size/direction/content are honest errors', async () => {
    expect(() => resizeTargetSize({ size: 'a9' as never })).toThrow(/size/i);
    const pdf = await makePdf(1);
    await expect(
      resizePdfPages(pdf, { size: 'a4', direction: 'sideways' as never }),
    ).rejects.toThrow(/direction/i);
    await expect(
      resizePdfPages(pdf, { size: 'a4', content: 'stretch' as never }),
    ).rejects.toThrow(/content/i);
  });
  it('a blank page (no content stream) resizes as a blank page, not a crash', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    const pdf = new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
    const r = await resizePdfPages(pdf, { size: 'a5' });
    expect(r.pageCount).toBe(2);
  });
  it('progress fires per page', async () => {
    const pdf = await makePdf(3);
    const seen: number[] = [];
    await resizePdfPages(pdf, { size: 'a5' }, (done) => seen.push(done));
    expect(seen).toEqual([1, 2, 3]);
  });
});

describe('pdf-margin-adder (depth11)', () => {
  it('mixed page sizes are reported, not hidden behind the first page size', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([420, 595]);
    const pdf = new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
    const r = await addPdfMargins(pdf, { leftMm: 20, rightMm: 10, topMm: 10, bottomMm: 10 });
    expect(r.mixedPageSizes).toBe(true);
    expect(Math.round(r.newWidthMm)).toBe(240);
    const same = await addPdfMargins(await makePdf(2), {});
    expect(same.mixedPageSizes).toBe(false);
  });
  it('progress fires per page', async () => {
    const seen: number[] = [];
    await addPdfMargins(await makePdf(2), {}, (done) => seen.push(done));
    expect(seen).toEqual([1, 2]);
  });
});

describe('pdf-page-reorder (depth11)', () => {
  it('organize keeps additive rotation on an already-rotated page', async () => {
    const doc = await PDFDocument.create();
    const p = doc.addPage([595, 842]);
    p.setRotation(degrees(90));
    doc.addPage([595, 842]);
    const pdf = new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
    const plan = createOrganizePlan(2);
    plan[0].rotation = 90;
    const out = await PDFDocument.load(await (await organizePdfPages(pdf, plan)).arrayBuffer());
    expect(out.getPage(0).getRotation().angle).toBe(180);
  });
});

describe('image-grid-splitter (depth11)', () => {
  it('a grid finer than the pixels returns null instead of zero-width pieces', () => {
    expect(gridCells(3, 100, 2, 5)).toBeNull();
    expect(gridCells(100, 2, 5, 2)).toBeNull();
    expect(gridCells(100.5, 100, 2, 2)).toBeNull();
  });
  it('guide example: 1000x600 at 2x2 = four 500x300 cells', () => {
    const cells = gridCells(1000, 600, 2, 2);
    expect(cells).toHaveLength(4);
    expect(cells?.every((c) => c.width === 500 && c.height === 300)).toBe(true);
  });
});

describe('pdf error localisation (depth11)', () => {
  it('new engine errors localise to Bangla instead of leaking English', () => {
    expect(localizePdfError(new Error('Image width must be between 5 and 500 mm, got 2'), 'bn')).toMatch(/মিমি/);
    expect(localizePdfError(new Error('Could not read this image — it may be corrupt'), 'bn')).toMatch(/ছবি/);
    expect(localizePdfError(new Error('Custom width must be between 20 and 5000 mm, got 5'), 'bn')).toMatch(/মিমি/);
  });
});
