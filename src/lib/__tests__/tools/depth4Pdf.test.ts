// Eduvelto — depth batch 4 slice A (PDF/document tools, 17 Dec 2026).
// Covers the engine-facing changes: additive page rotation,
// bn/en engine-error text, empty-MIME PDF acceptance, and Bangla
// digits in page selections / numeric fields used by the six tools.
import { describe, expect, it } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { parsePageSelection, rotatePdfPages, sanitizePdfFileName } from '../../tools/pdfPageOps';
import { localizePdfError, looksLikePdf } from '../../tools/pdfErrorText';
import { parseLocalizedNumber } from '../../tools/banglaDigits';

async function makePdf(pages: number, rotations: number[] = []): Promise<Blob> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) {
    const page = doc.addPage([595, 842]);
    if (rotations[i]) page.setRotation(degrees(rotations[i]));
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageRotations(blob: Blob): Promise<number[]> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPages().map((p) => p.getRotation().angle);
}

describe('rotatePdfPages is additive (depth4)', () => {
  it('turning an already-90° page by 90° gives 180°, not 90°', async () => {
    const src = await makePdf(3, [90, 0, 270]);
    const out = await rotatePdfPages(src, { 1: 90, 3: 90 });
    expect(await pageRotations(out)).toEqual([180, 0, 0]);
  });
  it('unrotated pages still rotate exactly as chosen', async () => {
    const src = await makePdf(2);
    const out = await rotatePdfPages(src, { 2: 270 });
    expect(await pageRotations(out)).toEqual([0, 270]);
  });
});

describe('localizePdfError (depth4)', () => {
  it('out-of-range keeps both numbers in bn and en', () => {
    const e = new Error('Page 99 is out of range: this PDF has 5 page(s), use pages 1-5');
    expect(localizePdfError(e, 'bn')).toContain('99');
    expect(localizePdfError(e, 'bn')).toContain('5');
    expect(localizePdfError(e, 'bn')).toMatch(/পাতা/);
    expect(localizePdfError(e, 'en')).toContain('Page 99 does not exist');
    expect(localizePdfError(e, 'en')).toContain('5 page(s)');
  });
  it('entry-style out-of-range from checkPages is mapped', () => {
    const e = new Error('Page 7 (entry 2) is out of range: this PDF has 3 page(s), use pages 1-3');
    expect(localizePdfError(e, 'en')).toContain('Page 7 does not exist');
    expect(localizePdfError(e, 'bn')).toMatch(/পাতা/);
  });
  it('empty-PDF, selection and watermark errors are Bangla in bn mode', () => {
    expect(localizePdfError(new Error('Removing these pages would leave an empty PDF — keep at least one page'), 'bn')).toMatch(/ফাঁকা/);
    expect(localizePdfError(new Error('Invalid page range "5-3": start must not exceed end'), 'bn')).toMatch(/উল্টো/);
    expect(localizePdfError(new Error('Watermark font size must be between 8 and 200, got NaN'), 'bn')).toMatch(/অক্ষরের আকার/);
    expect(localizePdfError(new Error('Custom format must contain {n} for the page number'), 'bn')).toContain('{n}');
    expect(localizePdfError(new Error('Starting number must be a whole number of 1 or more, got 0'), 'bn')).toMatch(/শুরুর নম্বর/);
  });
  it('unknown errors never leak raw English into bn mode', () => {
    const bn = localizePdfError(new Error('some internal boom'), 'bn');
    expect(bn).not.toContain('boom');
    expect(bn).toMatch(/কাজটি করা যায়নি/);
    expect(localizePdfError(new Error('some internal boom'), 'en')).toMatch(/did not work/);
  });
});

describe('looksLikePdf empty-MIME acceptance (depth4)', () => {
  it('accepts empty MIME with a .pdf name, and pdf MIME with any name', () => {
    expect(looksLikePdf({ type: '', name: 'report.pdf' })).toBe(true);
    expect(looksLikePdf({ type: '', name: 'REPORT.PDF' })).toBe(true);
    expect(looksLikePdf({ type: 'application/pdf', name: 'download' })).toBe(true);
  });
  it('rejects non-PDF type and name', () => {
    expect(looksLikePdf({ type: 'image/png', name: 'photo.png' })).toBe(false);
    expect(looksLikePdf({ type: '', name: 'notes.txt' })).toBe(false);
  });
});

describe('Bangla digits in the six tools inputs (depth4)', () => {
  it('page selections parse Bangla digits and ranges', () => {
    expect(parsePageSelection('১,৩-৫', 10)).toEqual([1, 3, 4, 5]);
    expect(parsePageSelection('২, ২,৪', 10)).toEqual([2, 4]);
  });
  it('numeric fields parse Bangla digits, reject junk as null', () => {
    expect(parseLocalizedNumber('৪৮')).toBe(48);
    expect(parseLocalizedNumber('১৪')).toBe(14);
    expect(parseLocalizedNumber('abc')).toBeNull();
    expect(parseLocalizedNumber('')).toBeNull();
  });
  it('output names are sanitised to one .pdf ending, Bangla kept', () => {
    expect(sanitizePdfFileName('আমার ফাইল', 'x.pdf')).toBe('আমার ফাইল.pdf');
    expect(sanitizePdfFileName('a/b:c.pdf', 'x.pdf')).toBe('a b c.pdf');
    expect(sanitizePdfFileName('   ', 'fallback.pdf')).toBe('fallback.pdf');
  });
});
