// Eduvelto — searchable PDF text layer for the Doc Scanner (held
// bundle, 11 Dec 2026).
//
// Embeds an INVISIBLE text layer into a scanner PDF built by
// buildImagesPdf: one transparent word per OCR word box, positioned
// over the word in the picture. The PDF still looks exactly like
// the image-only export, but its text is selectable, copyable and
// searchable (pdftotext / pdf.js extract it).
//
// Honest limits (stated in the UI, never hidden):
// - Only words the built-in Helvetica font can draw are embedded
//   (Latin letters, digits, common punctuation). Bangla words are
//   SKIPPED — Helvetica has no Bangla glyphs, and embedding them
//   would draw '?' boxes. The count of skipped words is reported.
// - OCR misreads stay misreads: the layer carries what tesseract
//   saw, not a corrected transcript. Clean printed text reads well;
//   handwriting, blurry or skewed photos read poorly.
// - The layer is added AFTER the PDF is built, so a failure here
//   never breaks the build: the caller falls back to the plain PDF.

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { hasNonLatin1 } from './textPdf';
import type { PdfPageLayout } from './textPdf';
import type { OcrWord } from './pdfOcr';

/** One page's OCR words, in the rendered image's pixel space. */
export interface SearchablePageWords {
  words: OcrWord[];
  /** Pixel size of the rendered image the boxes were measured in. */
  width: number;
  height: number;
}

export interface SearchableTextLayerResult {
  pdf: Blob;
  /** Words actually embedded (Latin-only, inside the image rect). */
  wordsAdded: number;
  /** Words skipped (Bangla / non-Latin-1, or outside the page). */
  wordsSkipped: number;
}

/**
 * Map one OCR word box (image pixels, top-left origin) onto its PDF
 * page position (points, bottom-left origin). The image is drawn
 * into `layout`'s rect; the word scales with it. Pure.
 */
export function mapOcrWordToPdf(
  word: OcrWord,
  imageWidth: number,
  imageHeight: number,
  layout: PdfPageLayout,
): { x: number; y: number; fontSize: number } | null {
  if (!imageWidth || !imageHeight || !layout.w || !layout.h) return null;
  if (word.x1 <= word.x0 || word.y1 <= word.y0) return null;
  const scaleX = layout.w / imageWidth;
  const scaleY = layout.h / imageHeight;
  const x = layout.x + word.x0 * scaleX;
  const topY = layout.y + word.y0 * scaleY;
  const wordH = (word.y1 - word.y0) * scaleY;
  const fontSize = Math.max(4, Math.min(48, wordH));
  // PDF y is measured from the BOTTOM: the word's top edge sits at
  // pageH - topY, so its baseline sits one font-size below that.
  const y = layout.pageH - topY - fontSize;
  if (x < 0 || y < 0 || x >= layout.pageW || y >= layout.pageH) return null;
  return { x, y, fontSize };
}

/**
 * Add an invisible OCR text layer to an image PDF built by
 * buildImagesPdf. `pages` must line up with `layout` (one entry per
 * PDF page, same order). Returns the layered PDF plus counts.
 *
 * @throws when the input is not a readable PDF or a page count
 *   mismatch makes the layer unsafe to place.
 */
export async function addSearchableTextLayer(
  pdfBytes: Blob | ArrayBuffer | Uint8Array,
  pages: SearchablePageWords[],
  layout: PdfPageLayout[],
): Promise<SearchableTextLayerResult> {
  const bytes =
    pdfBytes instanceof Blob
      ? new Uint8Array(await pdfBytes.arrayBuffer())
      : pdfBytes instanceof ArrayBuffer
        ? new Uint8Array(pdfBytes)
        : pdfBytes;
  const doc = await PDFDocument.load(bytes);
  const pdfPages = doc.getPages();
  if (pages.length !== pdfPages.length || layout.length !== pdfPages.length) {
    throw new Error(
      `Searchable text layer needs one word set and one layout per page, got ${pages.length} word sets, ${layout.length} layouts, ${pdfPages.length} pages`,
    );
  }
  const font = await doc.embedFont(StandardFonts.Helvetica);
  let wordsAdded = 0;
  let wordsSkipped = 0;
  pages.forEach((pageWords, i) => {
    const page = pdfPages[i];
    const pageLayout = layout[i];
    for (const word of pageWords.words) {
      // Helvetica (WinAnsi) cannot draw Bangla or any non-Latin-1
      // character — embedding those words would draw '?' boxes.
      if (hasNonLatin1(word.text)) {
        wordsSkipped += 1;
        continue;
      }
      const pos = mapOcrWordToPdf(word, pageWords.width, pageWords.height, pageLayout);
      if (!pos) {
        wordsSkipped += 1;
        continue;
      }
      // Width guard: if the word is wider than its box at this
      // size, shrink the font so the text stays over its word.
      let fontSize = pos.fontSize;
      const textWidth = font.widthOfTextAtSize(word.text, fontSize);
      const boxWidth = (word.x1 - word.x0) * (pageLayout.w / pageWords.width);
      if (textWidth > boxWidth && textWidth > 0) {
        fontSize = Math.max(4, fontSize * (boxWidth / textWidth));
      }
      page.drawText(word.text, {
        x: pos.x,
        y: pos.y,
        size: fontSize,
        font,
        color: rgb(0, 0, 0),
        opacity: 0,
      });
      wordsAdded += 1;
    }
  });
  const out = await doc.save();
  return {
    pdf: new Blob([out as unknown as BlobPart], { type: 'application/pdf' }),
    wordsAdded,
    wordsSkipped,
  };
}
