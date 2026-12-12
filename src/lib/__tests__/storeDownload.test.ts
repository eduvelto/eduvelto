import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { buyerIdForReceipt, isRedownloadExpired, stampZipBytes } from '../storeDownload';
describe('store download buyer stamp', () => {
  it('derives a short buyer ID', () => expect(buyerIdForReceipt({ orderId: 'ab-cd123456' })).toBe('ABCD1234'));
  it('expires re-download after the window', () => {
    expect(isRedownloadExpired({ time: '2026-12-12T00:00:00Z' }, Date.parse('2027-01-20T00:00:00Z'))).toBe(true);
    expect(isRedownloadExpired({ time: '2026-12-12T00:00:00Z' }, Date.parse('2026-12-20T00:00:00Z'))).toBe(false);
  });
  it('stamps PDFs inside a ZIP and keeps other entries', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const pdfBytes = await doc.save();
    const zip = new JSZip();
    zip.file('note.pdf', pdfBytes);
    zip.file('readme.txt', 'hello');
    const zipBytes = await zip.generateAsync({ type: 'uint8array' });
    const stamped = await stampZipBytes(zipBytes, 'ABCD1234', '2026-12-13');
    const reopened = await JSZip.loadAsync(await stamped.arrayBuffer());
    expect(await reopened.files['readme.txt'].async('string')).toBe('hello');
    const stampedPdf = await reopened.files['note.pdf'].async('uint8array');
    expect(stampedPdf.length).toBeGreaterThan(pdfBytes.length);
    const loaded = await PDFDocument.load(stampedPdf);
    expect(loaded.getPageCount()).toBe(1);
  });
});
