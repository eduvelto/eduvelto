// Eduvelto — Redact PDF tests (6 Dec 2026, PDF batch slice 3).
//
// Verifies TRUE redaction: a box over a known sentence leaves no
// trace of that sentence in the output (the marked page is a picture
// — pdf.js finds no text there at all), while an unmarked page keeps
// its text fully selectable. Renders through the REAL pdf.js path
// with the shared fake canvas deps.

import { describe, expect, it } from 'vitest';
import { redactPdf, redactionsOnPage } from '../../tools/pdfRedactor';
import { addItem, emptyItems, makeRectItem } from '../../tools/pdfCanvasEditor';
import { extractPdfText } from '../../tools/pdfToText';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

const W = 595;
const H = 842;

async function makeFixture(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([W, H]);
  p1.drawText('Secret sentence here', { x: 50, y: 700, size: 14, font, color: rgb(0, 0, 0) });
  p1.drawText('Public line below', { x: 50, y: 650, size: 14, font, color: rgb(0, 0, 0) });
  const p2 = doc.addPage([W, H]);
  p2.drawText('Second page keeps its text', { x: 50, y: 752, size: 14, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'fixture.pdf', { type: 'application/pdf' });
}

async function textOf(blob: Blob): Promise<string[]> {
  const file = new File([blob], 'out.pdf', { type: 'application/pdf' });
  return (await extractPdfText(file)).perPage.map((p) => p.text);
}

describe('redactionsOnPage', () => {
  it('returns only rect/highlight items for a page', () => {
    let items = addItem(
      emptyItems(),
      1,
      makeRectItem({ kind: 'rect', x: 0, y: 0, width: 10, height: 10, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    expect(redactionsOnPage(items, 1).length).toBe(1);
    expect(redactionsOnPage(items, 2).length).toBe(0);
  });
});

describe('redactPdf', () => {
  it('removes the covered sentence and keeps the rest', async () => {
    const fixture = await makeFixture();
    // "Secret sentence here" sits at baseline y=700, size 14 — the
    // box covers y 690-730, x 40-340.
    const items = addItem(
      emptyItems(),
      1,
      makeRectItem({ kind: 'rect', x: 40, y: 690, width: 300, height: 40, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    const result = await redactPdf(fixture, items, { deps: fakeRenderDeps() });
    expect(result.pageCount).toBe(2);
    expect(result.redactedPages).toEqual([1]);
    const pages = await textOf(result.blob);
    expect(pages[0]).not.toContain('Secret');
    expect(pages[0]).not.toContain('Public line below');
    expect(pages[1]).toContain('Second page keeps its text');
  });

  it('whole-page redaction blacks the full page', async () => {
    const fixture = await makeFixture();
    const items = addItem(
      emptyItems(),
      1,
      makeRectItem({ kind: 'rect', x: 0, y: 0, width: W, height: H, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    const result = await redactPdf(fixture, items, { deps: fakeRenderDeps() });
    expect(result.redactedPages).toEqual([1]);
    const pages = await textOf(result.blob);
    expect(pages[0].trim()).toBe('');
    expect(pages[1]).toContain('Second page keeps its text');
  });

  it('redacts several pages and reports them in order', async () => {
    const fixture = await makeFixture();
    let items = addItem(
      emptyItems(),
      2,
      makeRectItem({ kind: 'rect', x: 40, y: 700, width: 300, height: 60, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    items = addItem(
      items,
      1,
      makeRectItem({ kind: 'rect', x: 40, y: 690, width: 300, height: 40, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    const result = await redactPdf(fixture, items, { deps: fakeRenderDeps() });
    expect(result.redactedPages).toEqual([1, 2]);
  });

  it('throws when no box was placed', async () => {
    const fixture = await makeFixture();
    await expect(redactPdf(fixture, emptyItems(), { deps: fakeRenderDeps() })).rejects.toThrow(
      'Draw a box',
    );
  });

  it('rejects a non-PDF file', async () => {
    const junk = new Blob(['not a pdf'], { type: 'text/plain' });
    const items = addItem(
      emptyItems(),
      1,
      makeRectItem({ kind: 'rect', x: 0, y: 0, width: 10, height: 10, color: '#000000', opacity: 1, lineWidth: 0, filled: true }),
    );
    await expect(redactPdf(junk, items, { deps: fakeRenderDeps() })).rejects.toThrow();
  });
});
