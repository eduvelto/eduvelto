// Eduvelto — shared helpers for the PDF batch (5 Dec 2026, PrintxPDF build).
//
// Small utilities shared by the batch-1 PDF tools so each tool page
// does not re-implement them: a sample PDF builder (for the
// "Try with a sample PDF" button every file tool offers) and the
// one-line Blob download every tool uses. Pure except for the lazy
// pdf-lib import and the DOM download anchor. 100% in-browser.

import { downloadBlobInApp } from '../nativeFileDownload';
import { isNativeApp } from '../isNativeApp';

export const PDF_BATCH_MAX_MB = 50;

/**
 * Trigger a download of a Blob under the given file name.
 *
 * v0.2.7 (A1): inside the Capacitor app a WebView cannot download
 * blob: URLs, so the anchor below would silently do nothing. In-app
 * the file goes through the native path instead (app cache + system
 * share sheet); the browser keeps the anchor download. Signature
 * stays sync void — callers use it fire-and-forget.
 */
export function downloadBlob(filename: string, blob: Blob): void {
  if (isNativeApp()) {
    void downloadBlobInApp(blob, filename);
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  // The anchor must be in the document for the click to start a
  // download in every browser, and the object URL must outlive the
  // click: revoking after 1s can cancel a large blob download that
  // the browser has not finished reading yet (phase2 fix).
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** "report.pdf" -> "report"; strips directories and a .pdf suffix. */
export function pdfStem(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  return base.replace(/\.pdf$/i, '').trim() || 'document';
}

/** "report.pdf" -> "report-reversed.pdf" (never "report.pdf-reversed.pdf"). */
export function pdfOutputName(fileName: string, suffix: string): string {
  const safe = pdfStem(fileName).replace(/[\\/:*?"<>|]/g, '_');
  return `${safe}-${suffix}.pdf`;
}

export interface SamplePdfOptions {
  /** 1-based label prefix, e.g. "Page" -> "Page 1". Default "Page". */
  labelPrefix?: string;
  /** Page size in points. Default A4 [595, 842]. */
  size?: [number, number];
}

/**
 * Build a small in-memory PDF with `count` numbered pages, returned
 * as a File named `eduvelto-sample.pdf`. Used by the "Try with a
 * sample PDF" buttons (and by tests that need a fixture without
 * duplicating the builder in every file).
 */
export async function makeSamplePdf(count: number, options?: SamplePdfOptions): Promise<File> {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Sample PDF needs at least 1 page');
  }
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const [w, h] = options?.size ?? [595, 842];
  const prefix = options?.labelPrefix ?? 'Page';
  for (let i = 1; i <= count; i += 1) {
    const page = doc.addPage([w, h]);
    page.drawText(`${prefix} ${i}`, { x: 50, y: h - 90, size: 24, font, color: rgb(0, 0, 0) });
    page.drawText('Eduvelto sample PDF', {
      x: 50,
      y: h - 130,
      size: 12,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
}

/** 1234567 bytes -> "1.2 MB"; small files in KB. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Guard shared by the batch-1 file tools: non-empty PDF, size cap. */
export function validatePdfInput(file: File | Blob | null, name?: string): void {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('Choose a non-empty PDF file first');
  }
  if (file.size > PDF_BATCH_MAX_MB * 1024 * 1024) {
    throw new Error(`This PDF is larger than ${PDF_BATCH_MAX_MB} MB — choose a smaller file`);
  }
  if (typeof name === 'string' && name && !/\.pdf$/i.test(name) && file.type !== 'application/pdf') {
    throw new Error('This tool works on PDF files only — choose a file ending in .pdf');
  }
}
