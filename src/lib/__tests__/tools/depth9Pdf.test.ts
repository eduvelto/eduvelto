// Depth9 PDF slice A (17 Dec 2026): pdf-to-jpg, pdf-reverser,
// pdf-odd-even-splitter, pdf-interleaver, pdf-blank-page-inserter,
// pdf-blank-page-remover, pdf-flattener, pdf-n-up. Every test pins a
// bug proven by probing the engines with edge inputs before the fix,
// plus the worked examples quoted in the bn/en guides, recomputed
// through the engines.
import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { baseNameOf, imageFileName, renderPdfToJpegs } from '../../tools/pdfToJpg';
import { inkCoverage } from '../../tools/pdfRender';
import { findBlankPages } from '../../tools/pdfBlankPageRemover';
import { flattenPdfForm, peekPdfForm } from '../../tools/pdfFlattener';
import {
  getPdfPageCount,
  insertBlankPages,
  interleavePdfs,
  reversePdfPages,
  sanitizePdfFileName,
  splitOddEvenPdf,
} from '../../tools/pdfPageOps';
import { nUpPdf } from '../../tools/pdfPrintLayout';
import { localizePdfError } from '../../tools/pdfErrorText';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

async function makePdf(pages = 3, prefix = 'Page'): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`${prefix} ${i + 1}`, { x: 50, y: 780, size: 12, font });
  }
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
}

/** Page widths identify pages: page i gets width 200 + i*10. */
async function makeSizedPdf(pages: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([200 + i * 10, 400]);
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
}

async function pageWidths(pdf: Blob): Promise<number[]> {
  const doc = await PDFDocument.load(await pdf.arrayBuffer());
  return doc.getPages().map((p) => Math.round(p.getSize().width));
}

describe('pdf-to-jpg (depth9)', () => {
  it('duplicate page numbers render once, in order (no ZIP name clash)', async () => {
    const pdf = await makePdf(3);
    const out = await renderPdfToJpegs(
      pdf,
      { scale: 1, quality: 0.9, pages: [2, 2, 1, 2] },
      fakeRenderDeps(),
    );
    expect(out.map((p) => p.pageNumber)).toEqual([2, 1]);
  });

  it('an invalid maxPages cannot bypass the page cap', async () => {
    const pdf = await makePdf(3);
    await expect(
      renderPdfToJpegs(pdf, { scale: 1, quality: 0.9, maxPages: NaN }, fakeRenderDeps()),
    ).rejects.toThrow(/maxPages/);
    await expect(
      renderPdfToJpegs(pdf, { scale: 1, quality: 0.9, maxPages: 0 }, fakeRenderDeps()),
    ).rejects.toThrow(/maxPages/);
  });

  it('image names are safe: dots, control chars, over-long stems', () => {
    expect(imageFileName('...', 1, 1)).toBe('pdf-page.jpg');
    expect(imageFileName('report.', 1, 1)).toBe('report.jpg');
    expect(imageFileName('re\u0001port', 1, 1)).toBe('re_port.jpg');
    expect(imageFileName('a'.repeat(200), 1, 1)).toBe(`${'a'.repeat(100)}.jpg`);
    // Guide example, recomputed: 3 pages -> report-p1/p2/p3.jpg
    expect([1, 2, 3].map((p) => imageFileName(baseNameOf('report.pdf'), p, 3))).toEqual([
      'report-p1.jpg',
      'report-p2.jpg',
      'report-p3.jpg',
    ]);
  });
});

describe('pdf-reverser / odd-even / interleaver (depth9)', () => {
  it('guide example: 5 pages reverse to 5,4,3,2,1 (old page 2 at position 4)', async () => {
    const out = await reversePdfPages(await makeSizedPdf(5));
    expect(await pageWidths(out)).toEqual([240, 230, 220, 210, 200]);
  });

  it('guide example: 6 pages split into odd 1,3,5 and even 2,4,6', async () => {
    const r = await splitOddEvenPdf(await makeSizedPdf(6), 'both');
    expect(r.oddPages).toEqual([1, 3, 5]);
    expect(r.evenPages).toEqual([2, 4, 6]);
    expect(await pageWidths(r.odd as Blob)).toEqual([200, 220, 240]);
    expect(await pageWidths(r.even as Blob)).toEqual([210, 230, 250]);
  });

  it('an invalid keep choice fails honestly instead of returning two nulls', async () => {
    await expect(splitOddEvenPdf(await makePdf(3), 'foo' as never)).rejects.toThrow(/odd|even/);
  });

  it('guide example: fronts F1..F3 + reversed backs B3..B1 interleave in reading order', async () => {
    const fronts = await makeSizedPdf(3); // widths 200,210,220 = F1,F2,F3
    const backDoc = await PDFDocument.create();
    // Backs file as scanned flipped: B3,B2,B1 with widths 320,310,300.
    [320, 310, 300].forEach((w) => backDoc.addPage([w, 400]));
    const backs = new Blob([(await backDoc.save()) as BlobPart], { type: 'application/pdf' });
    const r = await interleavePdfs(fronts, backs, true);
    expect(r.pageCount).toBe(6);
    expect(await pageWidths(r.blob)).toEqual([200, 300, 210, 310, 220, 320]);
  });
});

describe('pdf-blank-page-inserter (depth9)', () => {
  it('guide examples: after-every on 5 pages adds 5 (total 10); odd-end adds 1 (total 6)', async () => {
    const pdf = await makePdf(5);
    const every = await insertBlankPages(pdf, { where: 'after-every', countEachTime: 1 });
    expect([every.added, every.totalPages]).toEqual([5, 10]);
    const oddEnd = await insertBlankPages(pdf, { where: 'at-end-if-odd' });
    expect([oddEnd.added, oddEnd.totalPages]).toEqual([1, 6]);
    const evenEnd = await insertBlankPages(await makePdf(6), { where: 'at-end-if-odd' });
    expect(evenEnd.added).toBe(0);
  });

  it('an invalid where fails honestly instead of silently adding nothing', async () => {
    await expect(
      insertBlankPages(await makePdf(3), { where: 'foo' as never }),
    ).rejects.toThrow(/where|blank/i);
  });

  it('countEachTime is ignored (not validated) for at-end-if-odd', async () => {
    const r = await insertBlankPages(await makePdf(3), {
      where: 'at-end-if-odd',
      countEachTime: 99,
    });
    expect(r.added).toBe(1);
  });

  it('a runaway insertion is refused before building a giant file', async () => {
    const pdf = await makePdf(2100);
    await expect(
      insertBlankPages(pdf, { where: 'after-every', countEachTime: 10 }),
    ).rejects.toThrow(/too many|at most/i);
  });
});

describe('pdf-blank-page-remover (depth9)', () => {
  it('transparent pixels are not ink (composited over white)', () => {
    const transparent = {
      data: new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 0]),
      width: 2,
      height: 1,
    };
    expect(inkCoverage(transparent)).toBe(0);
    // Guide example, recomputed: 1500 dark of 1,000,000 = 0.15%.
    const data = new Uint8ClampedArray(1_000_000 * 4).fill(255);
    for (let i = 0; i < 1500; i++) data[i * 4] = 0;
    expect(inkCoverage({ data, width: 1000, height: 1000 })).toBeCloseTo(0.0015, 6);
  });

  it('an invalid sensitivity fails honestly instead of finding no blanks', async () => {
    await expect(
      findBlankPages(await makePdf(2), { sensitivity: 'foo' as never, deps: fakeRenderDeps() }),
    ).rejects.toThrow(/sensitivity/);
  });

  it('an invalid maxPages cannot bypass the 50-page cap', async () => {
    await expect(
      findBlankPages(await makePdf(2), { maxPages: NaN, deps: fakeRenderDeps() }),
    ).rejects.toThrow(/maxPages/);
  });
});

describe('pdf-flattener (depth9)', () => {
  it('guide example: a 2-page form with 5 fields flattens to 5 fields, 2 pages', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const form = doc.getForm();
    for (let p = 0; p < 2; p++) {
      const page = doc.addPage([595, 842]);
      const count = p === 0 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const field = form.createTextField(`p${p}f${i}`);
        field.addToPage(page, { x: 50, y: 700 - i * 40, width: 200, height: 20 });
        field.setText(`Answer ${p}-${i}`);
      }
    }
    form.updateFieldAppearances(font);
    const pdf = new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' });
    expect((await peekPdfForm(pdf)).fieldCount).toBe(5);
    const r = await flattenPdfForm(pdf);
    expect(r.flattenedCount).toBe(5);
    expect(r.pageCount).toBe(2);
    expect(await getPdfPageCount(r.blob)).toBe(2);
    expect((await peekPdfForm(r.blob)).fieldCount).toBe(0);
  });

  it('empty and non-PDF input fail with the honest read error', async () => {
    await expect(flattenPdfForm(new Blob([]))).rejects.toThrow(/non-empty/);
    await expect(flattenPdfForm(new Blob(['not a pdf']))).rejects.toThrow(/Could not read/);
  });
});

describe('pdf-n-up (depth9)', () => {
  it('guide examples: 12 pages at 4-up = 3 sheets; 10 pages = 3 sheets, 2 empty slots', async () => {
    const twelve = await nUpPdf(await makePdf(12), { per: 4 });
    expect([twelve.sheets, twelve.emptySlots]).toEqual([3, 0]);
    const ten = await nUpPdf(await makePdf(10), { per: 4 });
    expect([ten.sheets, ten.emptySlots]).toEqual([3, 2]);
  });

  it('an invalid sheet or direction fails honestly, not with a TypeError', async () => {
    const pdf = await makePdf(2);
    await expect(nUpPdf(pdf, { per: 4, sheet: 'foo' as never })).rejects.toThrow(/sheet/i);
    await expect(nUpPdf(pdf, { per: 4, direction: 'foo' as never })).rejects.toThrow(/direction/i);
  });

  it('margin + gap too large for the grid is refused, not drawn at zero size', async () => {
    await expect(
      nUpPdf(await makePdf(3), { per: 16, sheet: 'a5', marginMm: 50, gapMm: 50, border: true }),
    ).rejects.toThrow(/margin|gap/i);
  });
});

describe('shared names and bn/en errors (depth9)', () => {
  it('repeated .pdf suffixes collapse to one', () => {
    expect(sanitizePdfFileName('name.pdf.pdf')).toBe('name.pdf');
    expect(sanitizePdfFileName('  ')).toBe('eduvelto-merged.pdf');
  });

  it('new engine errors localise to Bangla', () => {
    expect(localizePdfError(new Error('Blank pages each time must be between 1 and 10, got 99'), 'bn')).toContain('১');
    expect(localizePdfError(new Error('Margin and gap are too large for this sheet and grid'), 'bn')).not.toContain('Margin');
    expect(localizePdfError(new Error('Could not flatten this form — the answers may use characters that cannot be baked into the page'), 'bn')).not.toContain('flatten');
    expect(localizePdfError(new Error('This PDF has 60 pages — this tool processes up to 50 pages at a time'), 'bn')).toContain('60');
  });
});
