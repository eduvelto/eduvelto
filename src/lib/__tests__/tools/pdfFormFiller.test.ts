// PDF batch, final edit quintet (6 Dec 2026) — pdf-form-filler.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, PDFDict, PDFName, PDFArray, PDFNumber, PDFString } from 'pdf-lib';
import PDFAcroSignature from 'pdf-lib/es/core/acroform/PDFAcroSignature';
import { readPdfForm, fillPdfForm } from '../../tools/pdfFormFiller';
import { extractPdfText } from '../../tools/pdfToText';

async function makeFormPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const form = doc.getForm();
  const name = form.createTextField('full-name');
  name.addToPage(page, { x: 50, y: 750, width: 300, height: 24 });
  const bio = form.createTextField('bio');
  bio.addToPage(page, { x: 50, y: 700, width: 300, height: 48 });
  const agree = form.createCheckBox('agree');
  agree.addToPage(page, { x: 50, y: 650, width: 20, height: 20 });
  const colour = form.createRadioGroup('colour');
  colour.addOptionToPage('Red', page, { x: 50, y: 600, width: 20, height: 20 });
  colour.addOptionToPage('Blue', page, { x: 120, y: 600, width: 20, height: 20 });
  const city = form.createDropdown('city');
  city.addOptions(['Dhaka', 'Chittagong', 'Sylhet']);
  city.addToPage(page, { x: 50, y: 550, width: 200, height: 24 });
  const langs = form.createOptionList('languages');
  langs.addOptions(['Bangla', 'English', 'Arabic']);
  langs.addToPage(page, { x: 50, y: 450, width: 200, height: 60 });
  // pdf-lib has no createSignature(): build the /Sig field with
  // low-level objects (field dict + widget annotation + AcroForm
  // entry). The reader must see it as a signature field.
  const context = doc.context;
  const fieldDict = PDFDict.withContext(context);
  const widgetDict = PDFDict.withContext(context);
  const fieldRef = context.register(fieldDict);
  const widgetRef = context.register(widgetDict);
  const kids = PDFArray.withContext(context);
  kids.push(widgetRef);
  fieldDict.set(PDFName.of('FT'), PDFName.of('Sig'));
  fieldDict.set(PDFName.of('T'), PDFString.of('signature'));
  fieldDict.set(PDFName.of('Kids'), kids);
  widgetDict.set(PDFName.of('Type'), PDFName.of('Annot'));
  widgetDict.set(PDFName.of('Subtype'), PDFName.of('Widget'));
  widgetDict.set(PDFName.of('Parent'), fieldRef);
  const rect = PDFArray.withContext(context);
  for (const v of [50, 400, 250, 440]) rect.push(PDFNumber.of(v));
  widgetDict.set(PDFName.of('Rect'), rect);
  const annots = page.node.Annots() ?? PDFArray.withContext(context);
  annots.push(widgetRef);
  page.node.set(PDFName.of('Annots'), annots);
  form.acroForm.addField(fieldRef);
  // Runtime: the deep ESM PDFAcroSignature works on the same
  // objects; the cast only bridges the CJS/ESM type duality.
  (
    PDFAcroSignature.fromDict as unknown as (
      dict: unknown,
      ref: unknown,
    ) => { setPartialName(name: string): void }
  )(fieldDict, fieldRef).setPartialName('signature');
  const button = form.createButton('submit-btn');
  button.addToPage('Submit', page, { x: 50, y: 350, width: 100, height: 24 });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makePlainPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('No form here', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('readPdfForm', () => {
  it('lists one field of each type with options and read-only flags', async () => {
    const pdf = await makeFormPdf();
    const info = await readPdfForm(pdf);
    expect(info.pageCount).toBe(1);
    expect(info.fields).toHaveLength(8);
    const byName = new Map(info.fields.map((f) => [f.name, f]));
    expect(byName.get('full-name')?.type).toBe('text');
    expect(byName.get('bio')?.type).toBe('text');
    expect(byName.get('agree')?.type).toBe('checkbox');
    expect(byName.get('colour')?.type).toBe('radio');
    expect(byName.get('colour')?.options).toEqual(['Red', 'Blue']);
    expect(byName.get('city')?.type).toBe('dropdown');
    expect(byName.get('city')?.options).toEqual(['Dhaka', 'Chittagong', 'Sylhet']);
    expect(byName.get('languages')?.type).toBe('optionList');
    expect(byName.get('languages')?.options).toEqual(['Bangla', 'English', 'Arabic']);
    expect(byName.get('signature')?.type).toBe('signature');
    expect(byName.get('submit-btn')?.type).toBe('button');
    expect(info.editableCount).toBe(6);
    expect(info.answeredCount).toBe(0);
    expect(info.hadSignatureField).toBe(true);
  });

  it('a PDF with no fields reports an empty list', async () => {
    const info = await readPdfForm(await makePlainPdf());
    expect(info.fields).toEqual([]);
    expect(info.editableCount).toBe(0);
  });

  it('rejects a non-PDF', async () => {
    await expect(readPdfForm(new Blob(['junk'], { type: 'application/pdf' }))).rejects.toThrow(
      'Could not read this file as a PDF',
    );
  });
});

describe('fillPdfForm', () => {
  it('fills every type and the values stay editable', async () => {
    const pdf = await makeFormPdf();
    const out = await fillPdfForm(pdf, {
      'full-name': 'Ali Hasan',
      bio: 'Student of English',
      agree: true,
      colour: 'Blue',
      city: 'Dhaka',
      languages: 'English',
    });
    expect(out.fieldCount).toBe(8);
    expect(out.filledCount).toBe(6);
    expect(out.flattened).toBe(false);
    expect(out.sanitizedFields).toEqual([]);
    const doc = await PDFDocument.load(await out.blob.arrayBuffer());
    const form = doc.getForm();
    expect(form.getTextField('full-name').getText()).toBe('Ali Hasan');
    expect(form.getTextField('bio').getText()).toBe('Student of English');
    expect(form.getCheckBox('agree').isChecked()).toBe(true);
    expect(form.getRadioGroup('colour').getSelected()).toBe('Blue');
    expect(form.getDropdown('city').getSelected()).toEqual(['Dhaka']);
    expect(form.getOptionList('languages').getSelected()).toEqual(['English']);
    expect(form.getFields()).toHaveLength(8);
  });

  it('flattened output has no fields and the answers render as page text', async () => {
    const pdf = await makeFormPdf();
    const out = await fillPdfForm(
      pdf,
      { 'full-name': 'Ali Hasan', agree: true, city: 'Sylhet' },
      { flatten: true },
    );
    expect(out.flattened).toBe(true);
    // The signature field cannot be flattened by pdf-lib, so it is
    // dropped (recorded) instead of breaking the save.
    expect(out.droppedFields).toEqual(['signature']);
    const doc = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(doc.getForm().getFields()).toHaveLength(0);
    const file = new File([out.blob], 't.pdf', { type: 'application/pdf' });
    const text = await extractPdfText(file);
    expect(text.perPage[0].text).toContain('Ali Hasan');
    expect(text.perPage[0].text).toContain('Sylhet');
  });

  it('non-Latin text is sanitised and reported', async () => {
    const pdf = await makeFormPdf();
    const out = await fillPdfForm(pdf, { 'full-name': 'ঢাকা' });
    expect(out.sanitizedFields).toEqual(['full-name']);
    const doc = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(doc.getForm().getTextField('full-name').getText()).toBe('????');
  });

  it('radio group can be cleared', async () => {
    const pdf = await makeFormPdf();
    const filled = await fillPdfForm(pdf, { colour: 'Red' });
    const cleared = await fillPdfForm(filled.blob, { colour: '' });
    const doc = await PDFDocument.load(await cleared.blob.arrayBuffer());
    expect(doc.getForm().getRadioGroup('colour').getSelected()).toBeUndefined();
  });

  it('rejects unknown fields, bad choices and signature fields', async () => {
    const pdf = await makeFormPdf();
    await expect(fillPdfForm(pdf, { 'no-such-field': 'x' })).rejects.toThrow('No field named');
    await expect(fillPdfForm(pdf, { city: 'London' })).rejects.toThrow('not a choice of field');
    await expect(fillPdfForm(pdf, { signature: 'x' })).rejects.toThrow('signature field');
    await expect(fillPdfForm(pdf, { agree: 'yes' as unknown as boolean })).rejects.toThrow(
      'needs true or false',
    );
  });
});
