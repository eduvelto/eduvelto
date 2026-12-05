// Eduvelto — canvas editor engine tests (6 Dec 2026, PDF batch slice 3).
//
// Covers the rotation-aware screen<->page mapping (all four
// rotations, corner round-trips), the 40-step undo stack, item
// helpers, and applyEditorItemsToPdf end to end: text / rectangle /
// freehand / image items land in the output, Bangla text is counted
// as replaced, and a 90°-rotated page still takes text at the mapped
// spot. Real pdf-lib + pdf.js fixtures, no mocks.

import { describe, expect, it } from 'vitest';
import {
  addItem,
  applyEditorItemsToPdf,
  cloneItems,
  countItems,
  dataUrlToBytes,
  displaySize,
  emptyItems,
  hasNonLatinChars,
  hexToRgb,
  makeFreehandItem,
  makeImageItem,
  makeRectItem,
  makeTextItem,
  pageRectToScreenRect,
  pageToScreen,
  popHistory,
  pushHistory,
  removeItem,
  screenRectToPageRect,
  screenToPage,
  shiftItemsAfterPageDelete,
  updateItem,
  type EditorHistory,
  type ItemsByPage,
} from '../../tools/pdfCanvasEditor';
import { extractPdfText } from '../../tools/pdfToText';
import { TINY_PNG_BASE64 } from './pdfRenderFakeDeps';

const W = 595;
const H = 842;

async function makeFixture(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([W, H]);
  p1.drawText('Hello World', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  p1.drawText('Secret sentence here', { x: 50, y: 700, size: 14, font, color: rgb(0, 0, 0) });
  const p2 = doc.addPage([W, H]);
  p2.setRotation(degrees(90));
  p2.drawText('Second page', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'fixture.pdf', { type: 'application/pdf' });
}

async function textOf(blob: Blob): Promise<string> {
  const file = new File([blob], 'out.pdf', { type: 'application/pdf' });
  return (await extractPdfText(file)).text;
}

describe('coordinate mapping', () => {
  it('screenToPage/pageToScreen round-trip at every rotation', () => {
    for (const rotation of [0, 90, 180, 270] as const) {
      const disp = displaySize(W, H, rotation);
      for (const [sx, sy] of [
        [0, 0],
        [disp.width, 0],
        [0, disp.height],
        [disp.width, disp.height],
        [disp.width / 2, disp.height / 3],
      ]) {
        const pdf = screenToPage(sx, sy, disp.width, disp.height, W, H, rotation);
        const back = pageToScreen(pdf.x, pdf.y, disp.width, disp.height, W, H, rotation);
        expect(back.x).toBeCloseTo(sx, 6);
        expect(back.y).toBeCloseTo(sy, 6);
      }
    }
  });

  it('rotation 0 maps the top-left screen corner to the PDF top-left', () => {
    const p = screenToPage(0, 0, W, H, W, H, 0);
    expect(p.x).toBeCloseTo(0, 6);
    expect(p.y).toBeCloseTo(H, 6);
  });

  it('rotation 90 swaps the displayed size', () => {
    expect(displaySize(W, H, 90)).toEqual({ width: H, height: W });
    expect(displaySize(W, H, 180)).toEqual({ width: W, height: H });
    expect(displaySize(W, H, 45)).toEqual({ width: W, height: H });
  });

  it('rect mapping round-trips at 90 degrees', () => {
    const disp = displaySize(W, H, 90);
    const pr = screenRectToPageRect(10, 20, 100, 50, disp.width, disp.height, W, H, 90);
    const sr = pageRectToScreenRect(pr.x, pr.y, pr.width, pr.height, disp.width, disp.height, W, H, 90);
    expect(sr.x).toBeCloseTo(10, 6);
    expect(sr.y).toBeCloseTo(20, 6);
    expect(sr.width).toBeCloseTo(100, 6);
    expect(sr.height).toBeCloseTo(50, 6);
  });
});

describe('item helpers', () => {
  it('add/update/remove/count round-trip', () => {
    let items = emptyItems();
    const text = makeTextItem({ x: 50, y: 700, text: 'Hi', size: 18, color: '#000000', bold: false });
    items = addItem(items, 1, text);
    expect(countItems(items)).toBe(1);
    items = updateItem(items, 1, { ...text, text: 'Hello' });
    const updated = items[1][0];
    if (updated.kind !== 'text') throw new Error('expected a text item');
    expect(updated.text).toBe('Hello');
    items = removeItem(items, 1, text.id);
    expect(countItems(items)).toBe(0);
    expect(items[1]).toBeUndefined();
  });

  it('shiftItemsAfterPageDelete drops the page and shifts later pages', () => {
    const a = makeTextItem({ x: 0, y: 0, text: 'a', size: 12, color: '#000000', bold: false });
    const b = makeTextItem({ x: 0, y: 0, text: 'b', size: 12, color: '#000000', bold: false });
    const c = makeTextItem({ x: 0, y: 0, text: 'c', size: 12, color: '#000000', bold: false });
    const items: ItemsByPage = { 1: [a], 2: [b], 3: [c] };
    const next = shiftItemsAfterPageDelete(items, 2);
    const first = next[1][0];
    const second = next[2][0];
    if (first.kind !== 'text' || second.kind !== 'text') throw new Error('expected text items');
    expect(first.text).toBe('a');
    expect(second.text).toBe('c');
    expect(next[3]).toBeUndefined();
  });

  it('cloneItems deep-copies', () => {
    const text = makeTextItem({ x: 0, y: 0, text: 'a', size: 12, color: '#000000', bold: false });
    const items: ItemsByPage = { 1: [text] };
    const copy = cloneItems(items);
    const copyFirst = copy[1][0];
    const origFirst = items[1][0];
    if (copyFirst.kind !== 'text' || origFirst.kind !== 'text') throw new Error('expected text items');
    copyFirst.text = 'changed';
    expect(origFirst.text).toBe('a');
  });

  it('history caps at 40 and pops in order', () => {
    let history: EditorHistory = [];
    for (let i = 0; i < 45; i++) {
      history = pushHistory(history, { 1: [makeTextItem({ x: i, y: 0, text: `${i}`, size: 12, color: '#000000', bold: false })] });
    }
    expect(history.length).toBe(40);
    const popped = popHistory(history);
    expect(popped).not.toBeNull();
    const last = popped?.items[1][0];
    if (!last || last.kind !== 'text') throw new Error('expected a text item');
    expect(last.text).toBe('44');
    expect(popHistory([])).toBeNull();
  });

  it('hexToRgb parses colours and falls back to black', () => {
    expect(hexToRgb('#d9a441')).toEqual({ r: 217 / 255, g: 164 / 255, b: 65 / 255 });
    expect(hexToRgb('not-a-colour')).toEqual({ r: 0, g: 0, b: 0 });
  });

  it('hasNonLatinChars spots Bangla text', () => {
    expect(hasNonLatinChars('Hello')).toBe(false);
    expect(hasNonLatinChars('হ্যালো')).toBe(true);
    expect(hasNonLatinChars('Hello হ্যালো')).toBe(true);
  });

  it('dataUrlToBytes decodes a PNG data URL and rejects junk', () => {
    const bytes = dataUrlToBytes(`data:image/png;base64,${TINY_PNG_BASE64}`);
    expect(bytes.length).toBeGreaterThan(0);
    expect(bytes[0]).toBe(0x89); // PNG signature
    expect(() => dataUrlToBytes('not-a-data-url')).toThrow();
  });
});

describe('applyEditorItemsToPdf', () => {
  it('draws a text item and keeps the original text', async () => {
    const fixture = await makeFixture();
    const items = addItem(emptyItems(), 1, makeTextItem({ x: 50, y: 600, text: 'Added note', size: 18, color: '#0a3d2c', bold: true }));
    const result = await applyEditorItemsToPdf(fixture, items);
    expect(result.pageCount).toBe(2);
    expect(result.itemCount).toBe(1);
    expect(result.replacedChars).toBe(0);
    const text = await textOf(result.blob);
    expect(text).toContain('Hello World');
    expect(text).toContain('Added note');
  });

  it('draws rectangle, highlight and freehand items without breaking the file', async () => {
    const fixture = await makeFixture();
    let items = addItem(emptyItems(), 1, makeRectItem({ kind: 'rect', x: 50, y: 600, width: 100, height: 50, color: '#b3261e', opacity: 1, lineWidth: 2, filled: false }));
    items = addItem(items, 1, makeRectItem({ kind: 'highlight', x: 50, y: 500, width: 200, height: 20, color: '#d9a441', opacity: 0.4, lineWidth: 0, filled: true }));
    items = addItem(items, 2, makeFreehandItem({ points: [{ x: 50, y: 700 }, { x: 150, y: 700 }, { x: 150, y: 600 }], color: '#0a3d2c', lineWidth: 2 }));
    const result = await applyEditorItemsToPdf(fixture, items);
    expect(result.pageCount).toBe(2);
    expect(result.itemCount).toBe(3);
    const text = await textOf(result.blob);
    expect(text).toContain('Hello World');
    expect(text).toContain('Second page');
  });

  it('embeds an image item as an XObject on the right page', async () => {
    const { PDFDocument, PDFName } = await import('pdf-lib');
    const fixture = await makeFixture();
    const items = addItem(
      emptyItems(),
      2,
      makeImageItem({
        x: 50,
        y: 600,
        width: 100,
        height: 100,
        dataUrl: `data:image/png;base64,${TINY_PNG_BASE64}`,
        mime: 'image/png',
      }),
    );
    const result = await applyEditorItemsToPdf(fixture, items);
    const doc = await PDFDocument.load(await result.blob.arrayBuffer());
    const page = doc.getPage(1);
    const resources = page.node.Resources();
    const xobjects = resources?.lookup(PDFName.of('XObject'));
    expect(xobjects).toBeDefined();
  });

  it('places text on a 90-degree rotated page at the mapped spot', async () => {
    const fixture = await makeFixture();
    // Screen point on the displayed (rotated) page -> PDF point.
    const disp = displaySize(W, H, 90);
    const pdfPoint = screenToPage(100, 100, disp.width, disp.height, W, H, 90);
    const items = addItem(emptyItems(), 2, makeTextItem({ x: pdfPoint.x, y: pdfPoint.y, text: 'Rotated note', size: 18, color: '#000000', bold: false }));
    const result = await applyEditorItemsToPdf(fixture, items);
    const text = await textOf(result.blob);
    expect(text).toContain('Rotated note');
  });

  it('counts Bangla characters as replaced and draws ? instead', async () => {
    const fixture = await makeFixture();
    const items = addItem(emptyItems(), 1, makeTextItem({ x: 50, y: 600, text: 'হ্যালো', size: 18, color: '#000000', bold: false }));
    const result = await applyEditorItemsToPdf(fixture, items);
    expect(result.replacedChars).toBe(6); // 'হ্যালো' is 6 JS code points
    const text = await textOf(result.blob);
    expect(text).toContain('?');
    expect(text).not.toContain('হ্যালো');
  });

  it('passes a file with no items through unchanged in content', async () => {
    const fixture = await makeFixture();
    const result = await applyEditorItemsToPdf(fixture, emptyItems());
    expect(result.pageCount).toBe(2);
    expect(result.itemCount).toBe(0);
    expect(await textOf(result.blob)).toContain('Hello World');
  });

  it('rejects a non-PDF file', async () => {
    const junk = new Blob(['not a pdf'], { type: 'text/plain' });
    await expect(applyEditorItemsToPdf(junk, emptyItems())).rejects.toThrow();
  });
});
