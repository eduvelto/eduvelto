// PDF batch slice 1 — form flattening (5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { flattenPdfForm } from '../../tools/pdfFlattener';
import { extractPdfText } from '../../tools/pdfToText';

async function makeFormPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('Form page', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  const form = doc.getForm();
  const name = form.createTextField('fullName');
  name.addToPage(page, { x: 50, y: 650, width: 300, height: 24 });
  name.setText('Ada Lovelace');
  const agree = form.createCheckBox('agree');
  agree.addToPage(page, { x: 50, y: 600, width: 18, height: 18 });
  agree.check();
  const colour = form.createDropdown('colour');
  colour.addToPage(page, { x: 50, y: 550, width: 200, height: 24 });
  colour.addOptions(['Red', 'Green', 'Blue']);
  colour.select('Green');
  form.updateFieldAppearances(font);
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function fieldCountOf(blob: Blob): Promise<number> {
  const doc = await PDFDocument.load(await blob.arrayBuffer());
  return doc.getForm().getFields().length;
}

async function textOf(blob: Blob): Promise<string> {
  const file = new File([blob], 't.pdf', { type: 'application/pdf' });
  const r = await extractPdfText(file);
  return r.text;
}

describe('flattenPdfForm', () => {
  it('flattens a filled form: zero fields, answers visible as page text', async () => {
    const r = await flattenPdfForm(await makeFormPdf());
    expect(r.fieldCount).toBe(3);
    expect(r.flattenedCount).toBe(3);
    expect(r.hadSignatureField).toBe(false);
    expect(r.pageCount).toBe(1);
    expect(await fieldCountOf(r.blob)).toBe(0);
    const text = await textOf(r.blob);
    expect(text).toContain('Ada Lovelace');
    expect(text).toContain('Green');
  });

  it('no fields -> re-save with zero flattened and a valid PDF', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const bytes = await doc.save();
    const pdf = new Blob([bytes as BlobPart], { type: 'application/pdf' });
    const r = await flattenPdfForm(pdf);
    expect(r.fieldCount).toBe(0);
    expect(r.flattenedCount).toBe(0);
    expect(await fieldCountOf(r.blob)).toBe(0);
  });

  it('rejects a non-PDF', async () => {
    await expect(flattenPdfForm(new Blob(['nope'], { type: 'text/plain' }))).rejects.toThrow(
      /Could not read this file as a PDF/,
    );
  });
});
