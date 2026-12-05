// PDF batch slice 1 — page-ops additions (5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import {
  reversePdfPages,
  splitOddEvenPdf,
  interleavePdfs,
  insertBlankPages,
} from '../../tools/pdfPageOps';
import { extractPdfText } from '../../tools/pdfToText';

async function makePdf(count: number, labelPrefix = 'Page'): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i += 1) {
    const page = doc.addPage([595, 842]);
    page.drawText(`${labelPrefix} ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageCountOf(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getPageCount();
}

async function pageTextsOf(blob: Blob): Promise<string[]> {
  const file = new File([blob], 't.pdf', { type: 'application/pdf' });
  const result = await extractPdfText(file);
  return result.perPage.map((p) => p.text);
}

describe('reversePdfPages', () => {
  it('reverses a 5-page PDF to exact reverse order, text intact', async () => {
    const pdf = await makePdf(5);
    const out = await reversePdfPages(pdf);
    expect(await pageCountOf(out)).toBe(5);
    expect(await pageTextsOf(out)).toEqual([
      'Page 5',
      'Page 4',
      'Page 3',
      'Page 2',
      'Page 1',
    ]);
  });

  it('1-page PDF passes through', async () => {
    const pdf = await makePdf(1);
    const out = await reversePdfPages(pdf);
    expect(await pageCountOf(out)).toBe(1);
    expect(await pageTextsOf(out)).toEqual(['Page 1']);
  });
});

describe('splitOddEvenPdf', () => {
  it('6-page fixture -> odd file 1,3,5 and even file 2,4,6', async () => {
    const pdf = await makePdf(6);
    const r = await splitOddEvenPdf(pdf, 'both');
    expect(r.pageCount).toBe(6);
    expect(r.oddPages).toEqual([1, 3, 5]);
    expect(r.evenPages).toEqual([2, 4, 6]);
    expect(r.odd).not.toBeNull();
    expect(r.even).not.toBeNull();
    expect(await pageTextsOf(r.odd!)).toEqual(['Page 1', 'Page 3', 'Page 5']);
    expect(await pageTextsOf(r.even!)).toEqual(['Page 2', 'Page 4', 'Page 6']);
  });

  it('1-page file + even -> null even side, odd file only', async () => {
    const pdf = await makePdf(1);
    const r = await splitOddEvenPdf(pdf, 'both');
    expect(r.odd).not.toBeNull();
    expect(r.even).toBeNull();
    const evenOnly = await splitOddEvenPdf(pdf, 'even');
    expect(evenOnly.even).toBeNull();
    expect(evenOnly.odd).toBeNull();
  });
});

describe('interleavePdfs', () => {
  it('3 fronts + 3 backs (reversed) -> 6 pages alternating F1 B1 F2 B2 F3 B3', async () => {
    const fronts = await makePdf(3, 'Front');
    const backs = await makePdf(3, 'Back');
    const r = await interleavePdfs(fronts, backs, true);
    expect(r.pageCount).toBe(6);
    expect(r.hadExtraPages).toBe(false);
    expect(await pageTextsOf(r.blob)).toEqual([
      'Front 1',
      'Back 3',
      'Front 2',
      'Back 2',
      'Front 3',
      'Back 1',
    ]);
  });

  it('unequal counts -> extras appended at the end + flag set', async () => {
    const fronts = await makePdf(4, 'Front');
    const backs = await makePdf(2, 'Back');
    const r = await interleavePdfs(fronts, backs, true);
    expect(r.pageCount).toBe(6);
    expect(r.hadExtraPages).toBe(true);
    expect(r.extraPages).toBe(2);
    expect(await pageTextsOf(r.blob)).toEqual([
      'Front 1',
      'Back 2',
      'Front 2',
      'Back 1',
      'Front 3',
      'Front 4',
    ]);
  });
});

describe('insertBlankPages', () => {
  it('after-every x1 on 5 pages -> 10 pages, blanks at even positions', async () => {
    const pdf = await makePdf(5);
    const r = await insertBlankPages(pdf, { where: 'after-every', countEachTime: 1 });
    expect(r.added).toBe(5);
    expect(r.totalPages).toBe(10);
    const texts = await pageTextsOf(r.blob);
    expect(texts).toEqual([
      'Page 1',
      '',
      'Page 2',
      '',
      'Page 3',
      '',
      'Page 4',
      '',
      'Page 5',
      '',
    ]);
  });

  it('after-listed 1,4 -> blanks after original pages 1 and 4', async () => {
    const pdf = await makePdf(5);
    const r = await insertBlankPages(pdf, { where: 'after-listed', afterPages: [1, 4], countEachTime: 1 });
    expect(r.added).toBe(2);
    expect(r.totalPages).toBe(7);
    expect(await pageTextsOf(r.blob)).toEqual([
      'Page 1',
      '',
      'Page 2',
      'Page 3',
      'Page 4',
      '',
      'Page 5',
    ]);
  });

  it('at-end-if-odd adds 1 to an odd file and 0 to an even file', async () => {
    const odd = await insertBlankPages(await makePdf(5), { where: 'at-end-if-odd' });
    expect(odd.added).toBe(1);
    expect(odd.totalPages).toBe(6);
    const even = await insertBlankPages(await makePdf(4), { where: 'at-end-if-odd' });
    expect(even.added).toBe(0);
    expect(even.totalPages).toBe(4);
  });

  it('blank matches the neighbour size (landscape neighbour -> landscape blank)', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const landscape = doc.addPage([842, 595]);
    landscape.drawText('Wide 1', { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
    const bytes = await doc.save();
    const pdf = new Blob([bytes as BlobPart], { type: 'application/pdf' });
    const r = await insertBlankPages(pdf, { where: 'at-end', countEachTime: 1 });
    const out = await PDFDocument.load(await r.blob.arrayBuffer());
    expect(out.getPageCount()).toBe(2);
    const blankSize = out.getPage(1).getSize();
    expect(blankSize.width).toBe(842);
    expect(blankSize.height).toBe(595);
  });

  it('rejects a count outside 1-10 and an out-of-range listed page', async () => {
    const pdf = await makePdf(3);
    await expect(insertBlankPages(pdf, { where: 'at-end', countEachTime: 0 })).rejects.toThrow(/between 1 and 10/);
    await expect(
      insertBlankPages(pdf, { where: 'after-listed', afterPages: [9] }),
    ).rejects.toThrow(/out of range/);
  });

  it('rotated neighbour keeps its rotation on the blank', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([595, 842]);
    page.drawText('Rot 1', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
    page.setRotation(degrees(90));
    const bytes = await doc.save();
    const pdf = new Blob([bytes as BlobPart], { type: 'application/pdf' });
    const r = await insertBlankPages(pdf, { where: 'at-end', countEachTime: 1 });
    const out = await PDFDocument.load(await r.blob.arrayBuffer());
    expect(out.getPage(1).getRotation().angle).toBe(90);
  });
});
