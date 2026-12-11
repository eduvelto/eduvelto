// Searchable-PDF text layer — unit tests (held bundle, 11 Dec 2026).
//
// The layer is verified end-to-end (real extraction) by the
// pdftotext scratch run; these tests pin the geometry mapping and
// the embed/skip counts, and check the layered PDF's content stream
// actually carries the Latin words (literal or hex encoded).

import { describe, it, expect } from 'vitest';
import { inflateSync } from 'node:zlib';
import { PDFDocument, PDFArray, PDFName, PDFRawStream } from 'pdf-lib';
import { buildImagesPdf } from '../../tools/textPdf';
import {
  addSearchableTextLayer,
  mapOcrWordToPdf,
  type SearchablePageWords,
} from '../../tools/scanSearchablePdf';
import type { PdfPageLayout } from '../../tools/textPdf';

const tinyPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

/** Decoded text of every content stream on one pdf-lib page.
 *  pdf-lib saves text streams Flate-compressed, so Flate streams
 *  are inflated (node zlib) before searching. */
async function pageContentText(doc: PDFDocument, pageIndex: number): Promise<string> {
  const page = doc.getPage(pageIndex);
  const contents = page.node.Contents();
  // Contents() is a ref, an array of refs, or a PDFArray of refs.
  const rawRefs =
    contents === undefined ? [] : contents instanceof PDFArray ? contents.asArray() : [contents];
  let text = '';
  for (const ref of rawRefs) {
    const stream = doc.context.lookup(ref) as PDFRawStream;
    if (typeof stream?.getContents !== 'function') continue;
    const raw = stream.getContents();
    const filter = stream.dict?.get(PDFName.of('Filter'));
    let decoded: Uint8Array = raw;
    if (filter?.toString() === '/FlateDecode') {
      try {
        decoded = inflateSync(raw);
      } catch {
        decoded = raw;
      }
    }
    text += new TextDecoder().decode(decoded);
  }
  return text;
}

describe('mapOcrWordToPdf', () => {
  const layout: PdfPageLayout = { pageW: 595.28, pageH: 841.89, x: 36, y: 36, w: 523.28, h: 769.89 };

  it('maps an image box onto the PDF page (top-left to bottom-left origin)', () => {
    const pos = mapOcrWordToPdf(
      { text: 'Hello', x0: 100, y0: 200, x1: 300, y1: 260, confidence: 90 },
      1000,
      2000,
      layout,
    );
    expect(pos).not.toBeNull();
    // x: 36 + 100 * (523.28/1000); font size from the 60 px box height.
    expect(pos!.x).toBeCloseTo(88.33, 1);
    expect(pos!.fontSize).toBeCloseTo(23.1, 1);
    // y: page bottom minus the word's top edge minus the font size.
    expect(pos!.y).toBeCloseTo(841.89 - (36 + 200 * (769.89 / 2000)) - pos!.fontSize, 1);
  });

  it('returns null for zero image size, inverted boxes and off-page words', () => {
    const word = { text: 'Hi', x0: 10, y0: 10, x1: 50, y1: 30, confidence: 90 };
    expect(mapOcrWordToPdf(word, 0, 2000, layout)).toBeNull();
    expect(mapOcrWordToPdf({ ...word, x1: 5 }, 1000, 2000, layout)).toBeNull();
    expect(mapOcrWordToPdf({ ...word, x0: 9999, x1: 10000 }, 1000, 2000, layout)).toBeNull();
  });
});

describe('addSearchableTextLayer', () => {
  it('embeds Latin words, skips Bangla words, and keeps the page count', async () => {
    const plain = await buildImagesPdf([{ dataUrl: tinyPng, width: 800, height: 400 }], {
      pageSize: 'same',
    });
    const pages: SearchablePageWords[] = [
      {
        width: 800,
        height: 400,
        words: [
          { text: 'Hello', x0: 80, y0: 40, x1: 280, y1: 90, confidence: 92 },
          { text: 'World', x0: 80, y0: 120, x1: 280, y1: 170, confidence: 88 },
          // Bangla has no Helvetica glyph — must be skipped, never '?'.
          { text: 'ঢাকা', x0: 80, y0: 200, x1: 280, y1: 250, confidence: 85 },
        ],
      },
    ];
    const layout: PdfPageLayout[] = [{ pageW: 800, pageH: 400, x: 0, y: 0, w: 800, h: 400 }];
    const result = await addSearchableTextLayer(plain, pages, layout);
    expect(result.wordsAdded).toBe(2);
    expect(result.wordsSkipped).toBe(1);
    expect(result.pdf.type).toBe('application/pdf');

    const doc = await PDFDocument.load(await result.pdf.arrayBuffer());
    expect(doc.getPageCount()).toBe(1);
    const content = await pageContentText(doc, 0);
    // pdf-lib writes text as a literal string or a hex string
    // (uppercase hex).
    const has = (word: string) => {
      const hex = Buffer.from(word, 'utf8').toString('hex');
      return content.includes(word) || content.includes(hex) || content.includes(hex.toUpperCase());
    };
    expect(has('Hello')).toBe(true);
    expect(has('World')).toBe(true);
    expect(has('ঢাকা')).toBe(false);
  });

  it('rejects a page-count mismatch instead of misplacing words', async () => {
    const plain = await buildImagesPdf([{ dataUrl: tinyPng, width: 800, height: 400 }], {
      pageSize: 'same',
    });
    const layout: PdfPageLayout[] = [{ pageW: 800, pageH: 400, x: 0, y: 0, w: 800, h: 400 }];
    await expect(
      addSearchableTextLayer(plain, [], layout),
    ).rejects.toThrow(/one word set and one layout per page/);
    await expect(
      addSearchableTextLayer(
        plain,
        [{ width: 800, height: 400, words: [] }],
        [],
      ),
    ).rejects.toThrow(/one word set and one layout per page/);
  });

  it('rejects a non-PDF input', async () => {
    const notPdf = new Blob(['not a pdf'], { type: 'text/plain' });
    await expect(
      addSearchableTextLayer(notPdf, [{ width: 1, height: 1, words: [] }], [
        { pageW: 1, pageH: 1, x: 0, y: 0, w: 1, h: 1 },
      ]),
    ).rejects.toThrow();
  });
});
