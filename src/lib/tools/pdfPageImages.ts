// Eduvelto — shared canvas → JPEG → image-PDF assembly for the PDF
// batch step 5 (6 Dec 2026).
//
// Two tools rebuild PDFs from rendered pages (pdf-repairer recovers
// damaged pages as pictures; pdf-comparer writes one diff picture
// per page). Both need the same two steps — encode a canvas as JPEG
// bytes, then assemble JPEG pages into a pdf-lib document at the
// original page sizes — so they live here once, not twice.

import type { PdfCanvas } from './pdfToJpg';

/** Encode a canvas as JPEG bytes at the given quality (0.1–1). */
export function canvasToJpegBytes(canvas: PdfCanvas, quality: number): Promise<Uint8Array> {
  return new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode this page as a JPEG image'));
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(() => reject(new Error('Could not read the encoded page image')));
      },
      'image/jpeg',
      quality,
    );
  });
}

export interface ImagePdfPage {
  jpegBytes: Uint8Array;
  /** Page size in PDF points (1/72 inch). */
  width: number;
  height: number;
}

/**
 * Assemble rendered JPEG pages into a PDF, one picture per page at
 * its original size. Returns the PDF as a Blob.
 */
export async function assembleImagePdf(pages: ImagePdfPage[]): Promise<Blob> {
  if (pages.length === 0) {
    throw new Error('assembleImagePdf needs at least one page');
  }
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (const p of pages) {
    const page = out.addPage([p.width, p.height]);
    const image = await out.embedJpg(p.jpegBytes);
    page.drawImage(image, { x: 0, y: 0, width: p.width, height: p.height });
  }
  const bytes = await out.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}
