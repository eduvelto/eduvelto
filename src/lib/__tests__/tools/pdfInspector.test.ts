// PDF batch slice 1 — PDF inspector (5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { inspectPdf, standardPageName, ptToMm } from '../../tools/pdfInspector';

// 1x1 transparent PNG (valid, decodable by pdf-lib).
const ONE_PX_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function makePdf(opts?: { pages?: number; withImage?: boolean; withForm?: boolean }): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = opts?.pages ?? 2;
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Inspect page ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
    if (opts?.withImage && i === 1) {
      const png = await doc.embedPng(ONE_PX_PNG);
      page.drawImage(png, { x: 50, y: 600, width: 100, height: 100 });
    }
  }
  if (opts?.withForm) {
    const form = doc.getForm();
    const field = form.createTextField('sample');
    field.addToPage(doc.getPage(0), { x: 50, y: 500, width: 200, height: 24 });
    field.setText('x');
    form.updateFieldAppearances(font);
  }
  doc.setTitle('Inspector Fixture');
  doc.setAuthor('Eduvelto Test');
  doc.setCreator('pdf-lib test');
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'inspect.pdf', { type: 'application/pdf' });
}

describe('standardPageName / ptToMm', () => {
  it('names A4 in either orientation, returns "" for odd sizes', () => {
    expect(standardPageName(210, 297)).toBe('A4');
    expect(standardPageName(297, 210)).toBe('A4');
    expect(standardPageName(215.9, 279.4)).toBe('Letter');
    expect(standardPageName(100, 100)).toBe('');
  });

  it('converts points to mm (595pt ~ 210mm)', () => {
    expect(ptToMm(595)).toBeCloseTo(210, 0);
    expect(ptToMm(842)).toBeCloseTo(297, 0);
  });
});

describe('inspectPdf', () => {
  it('reports version, A4 pages, Helvetica font, metadata', async () => {
    const r = await inspectPdf(await makePdf());
    expect(r.version).toMatch(/^1\.\d+$/);
    expect(r.pageCount).toBe(2);
    expect(r.pageSizes).toEqual([
      { widthMm: 210, heightMm: 297, name: 'A4', count: 2 },
    ]);
    expect(r.fonts).toContain('Helvetica');
    expect(r.imageCount).toBe(0);
    expect(r.formFieldCount).toBe(0);
    expect(r.encrypted).toBe(false);
    expect(r.metadata.title).toBe('Inspector Fixture');
    expect(r.metadata.author).toBe('Eduvelto Test');
    expect(r.metadata.creator).toBe('pdf-lib test');
    expect(r.fileSizeBytes).toBeGreaterThan(0);
  });

  it('counts an embedded image and a form field', async () => {
    const r = await inspectPdf(await makePdf({ withImage: true, withForm: true }));
    expect(r.imageCount).toBe(1);
    expect(r.formFieldCount).toBe(1);
  });

  it('blank-page PDF -> no fonts (scan note case)', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const bytes = await doc.save();
    const file = new File([bytes as BlobPart], 'blank.pdf', { type: 'application/pdf' });
    const r = await inspectPdf(file);
    expect(r.fonts).toEqual([]);
    expect(r.pageCount).toBe(1);
  });

  it('mixed page sizes are grouped with counts', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    doc.addPage([612, 792]);
    const bytes = await doc.save();
    const file = new File([bytes as BlobPart], 'mixed.pdf', { type: 'application/pdf' });
    const r = await inspectPdf(file);
    expect(r.pageCount).toBe(3);
    expect(r.pageSizes).toEqual([
      { widthMm: 210, heightMm: 297, name: 'A4', count: 2 },
      { widthMm: 216, heightMm: 279, name: 'Letter', count: 1 },
    ]);
  });

  it('rejects a non-PDF', async () => {
    const file = new File(['hello'], 'bad.pdf', { type: 'application/pdf' });
    await expect(inspectPdf(file)).rejects.toThrow(/Could not read this file as a PDF/);
  });
});
