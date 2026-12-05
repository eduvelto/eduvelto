// PDF batch slice 1 — metadata read / edit / remove (5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, PDFName } from 'pdf-lib';
import {
  readPdfMetadata,
  editPdfMetadata,
  removePdfMetadata,
  PDF_METADATA_EPOCH,
} from '../../tools/pdfMetadata';

async function makePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('Meta page', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  doc.setTitle('Old Title');
  doc.setAuthor('Old Author');
  doc.setSubject('Old Subject');
  doc.setKeywords(['one', 'two']);
  doc.setCreator('Old Creator');
  doc.setProducer('Old Producer');
  doc.setCreationDate(new Date('2020-03-04T05:06:07Z'));
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makePdfWithXmp(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('XMP page', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  doc.setTitle('XMP Title');
  const xmp = doc.context.flateStream(
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"></rdf:RDF></x:xmpmeta>',
  );
  doc.catalog.set(PDFName.of('Metadata'), xmp);
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('readPdfMetadata', () => {
  it('reads all four editable fields + creator/producer/dates', async () => {
    const r = await readPdfMetadata(await makePdf());
    expect(r.metadata.title).toBe('Old Title');
    expect(r.metadata.author).toBe('Old Author');
    expect(r.metadata.subject).toBe('Old Subject');
    expect(r.metadata.keywords).toBe('one two');
    expect(r.metadata.creator).toBe('Old Creator');
    expect(r.metadata.producer).toBe('Old Producer');
    expect(r.metadata.creationDate?.toISOString()).toBe('2020-03-04T05:06:07.000Z');
    expect(r.pageCount).toBe(1);
    expect(r.hasXmp).toBe(false);
  });
});

describe('editPdfMetadata', () => {
  it('round-trips all four fields and clears an emptied field', async () => {
    const out = await editPdfMetadata(await makePdf(), {
      title: 'New Title',
      author: 'New Author',
      subject: '',
      keywords: 'alpha, beta',
    });
    const r = await readPdfMetadata(out);
    expect(r.metadata.title).toBe('New Title');
    expect(r.metadata.author).toBe('New Author');
    expect(r.metadata.subject).toBeUndefined();
    expect(r.metadata.keywords).toBe('alpha beta');
    // Creator/producer untouched by the edit.
    expect(r.metadata.creator).toBe('Old Creator');
    expect(r.pageCount).toBe(1);
  });

  it('leaves the XMP stream untouched', async () => {
    const out = await editPdfMetadata(await makePdfWithXmp(), { title: 'Edited Title' });
    const r = await readPdfMetadata(out);
    expect(r.metadata.title).toBe('Edited Title');
    expect(r.hasXmp).toBe(true);
  });
});

describe('removePdfMetadata', () => {
  it('clears the Info dict, removes XMP, dates read as 1970-01-01', async () => {
    const out = await removePdfMetadata(await makePdfWithXmp());
    expect(out.hadXmp).toBe(true);
    expect(out.hadInfo).toBe(true);
    const r = await readPdfMetadata(out.blob);
    expect(r.metadata.title).toBeUndefined();
    expect(r.metadata.author).toBeUndefined();
    expect(r.metadata.subject).toBeUndefined();
    expect(r.metadata.keywords).toBeUndefined();
    expect(r.metadata.creator).toBeUndefined();
    expect(r.metadata.producer).toBeUndefined();
    expect(r.metadata.creationDate?.getTime()).toBe(PDF_METADATA_EPOCH.getTime());
    expect(r.metadata.modificationDate?.getTime()).toBe(PDF_METADATA_EPOCH.getTime());
    expect(r.hasXmp).toBe(false);
    expect(r.pageCount).toBe(1);
  });

  it('succeeds on a file with only pdf-lib default stamps (clean copy)', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const bytes = await doc.save();
    const pdf = new Blob([bytes as BlobPart], { type: 'application/pdf' });
    // pdf-lib's own save() stamps Creator/Producer/dates, so the
    // fixture is not metadata-free — removal still clears it all.
    const out = await removePdfMetadata(pdf);
    expect(out.hadInfo).toBe(true);
    expect(out.hadXmp).toBe(false);
    const r = await readPdfMetadata(out.blob);
    expect(r.metadata.creator).toBeUndefined();
    expect(r.metadata.producer).toBeUndefined();
    expect(r.metadata.creationDate?.getTime()).toBe(PDF_METADATA_EPOCH.getTime());
    expect(r.pageCount).toBe(1);
  });

  it('rejects a non-PDF', async () => {
    await expect(removePdfMetadata(new Blob(['hello'], { type: 'text/plain' }))).rejects.toThrow(
      /Could not read this file as a PDF/,
    );
  });
});
