// Text to PDF + Images to PDF — jsPDF engine unit tests (Batch 3).
import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  buildImagesPdf,
  buildTextPdf,
  clampMarginMm,
  fitImageToPage,
  hasNonLatin1,
  mmToPt,
  pdfPagesLayout,
  placeImageOnPage,
  sanitizeForPdf,
  splitTextToLines,
  wrapLineByWidth,
} from '../../tools/textPdf';

describe('sanitizeForPdf', () => {
  it('keeps Latin text untouched', () => {
    expect(sanitizeForPdf('Hello 2026!')).toEqual({ clean: 'Hello 2026!', replaced: 0, hadBangla: false });
  });

  it('replaces Bangla letters with ? and flags them', () => {
    const out = sanitizeForPdf('আমি Eduvelto');
    expect(out.replaced).toBe(3);
    expect(out.hadBangla).toBe(true);
    expect(out.clean).toBe('??? Eduvelto');
  });
});

describe('hasNonLatin1 / wrapLineByWidth (Bangla image lines, 7 Dec 2026)', () => {
  it('flags Bangla and other non-Latin text, not Latin text', () => {
    expect(hasNonLatin1('Hello 2026!')).toBe(false);
    expect(hasNonLatin1('আমি Eduvelto')).toBe(true);
    expect(hasNonLatin1('Hello — world')).toBe(true);
  });

  it('wraps by pixel width with an injected measure', () => {
    const measure = (s: string) => s.length; // 1 px per character
    expect(wrapLineByWidth('one two three', 7, measure)).toEqual(['one two', 'three']);
    expect(wrapLineByWidth('abcdefghij', 4, measure)).toEqual(['abcd', 'efgh', 'ij']);
    expect(wrapLineByWidth('   ', 10, measure)).toEqual(['']);
  });

  it('rejects a non-positive max width', () => {
    expect(() => wrapLineByWidth('x', 0, (s) => s.length)).toThrow(/positive/);
  });
});

describe('splitTextToLines', () => {
  it('wraps on word boundaries', () => {
    expect(splitTextToLines('one two three four', 10)).toEqual(['one two', 'three four']);
  });

  it('splits an over-long word and keeps blank lines', () => {
    expect(splitTextToLines('abcdefghijklmno', 10)).toEqual(['abcdefghij', 'klmno']);
    expect(splitTextToLines('a\n\nb', 10)).toEqual(['a', '', 'b']);
  });

  it('rejects a tiny maxChars', () => {
    expect(() => splitTextToLines('x', 5)).toThrow(/at least 10/);
  });
});

describe('fitImageToPage', () => {
  it('fits a wide image inside A4 margins, centred', () => {
    const out = fitImageToPage(1200, 600, 595, 842, 36);
    expect(out.w).toBeCloseTo(523);
    expect(out.h).toBeCloseTo(261.5);
    expect(out.x).toBeCloseTo(36);
  });

  it('never upscales a small image', () => {
    const out = fitImageToPage(100, 100, 595, 842, 36);
    expect(out.w).toBe(100);
    expect(out.h).toBe(100);
  });

  it('rejects a margin larger than the page', () => {
    expect(() => fitImageToPage(100, 100, 100, 100, 60)).toThrow(/too large/);
  });
});

describe('buildTextPdf', () => {
  it('builds a readable 1-page PDF from English text', async () => {
    const blob = await buildTextPdf('Hello Eduvelto\nSecond line', { title: 'Notes' });
    expect(blob.type).toBe('application/pdf');
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    expect(doc.getPageCount()).toBe(1);
  });

  it('rejects empty text and a bad font size', async () => {
    await expect(buildTextPdf('   ')).rejects.toThrow(/must not be empty/);
    await expect(buildTextPdf('x', { fontSize: 100 })).rejects.toThrow(/between 6 and 36/);
    await expect(buildTextPdf('x', { fontSize: 4 })).rejects.toThrow(/between 6 and 36/);
  });

  // Alignment 1A — font choice, sheet size, margin, page numbers.
  it('honours Letter size, a 5 mm margin and page numbers', async () => {
    const longText = Array.from({ length: 80 }, (_, i) => `Line ${i + 1} of the document.`).join('\n');
    const blob = await buildTextPdf(longText, { pageSize: 'letter', marginMm: 5, pageNumbers: true });
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    expect(doc.getPageCount()).toBeGreaterThan(1);
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(612);
    expect(page.getHeight()).toBeCloseTo(792);
  });

  it('builds an A5 PDF with the Courier font', async () => {
    const blob = await buildTextPdf('Hello Eduvelto', { pageSize: 'a5', font: 'courier' });
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(419.53);
    expect(page.getHeight()).toBeCloseTo(595.28);
  });

  it('rejects a bad font and a bad page size', async () => {
    await expect(buildTextPdf('x', { font: 'comic' as never })).rejects.toThrow(/helvetica, times or courier/);
    await expect(buildTextPdf('x', { pageSize: 'b5' as never })).rejects.toThrow(/pageSize must be/);
  });

  it('Bangla lines need a browser canvas — node has none, so the build fails clearly', async () => {
    await expect(buildTextPdf('আমি Eduvelto')).rejects.toThrow(/browser canvas/);
  });
});

describe('mmToPt / clampMarginMm', () => {
  it('converts millimetres to points and clamps margins to 5–60 mm', () => {
    expect(mmToPt(25.4)).toBeCloseTo(72);
    expect(clampMarginMm(0)).toBe(5);
    expect(clampMarginMm(100)).toBe(60);
    expect(clampMarginMm(20)).toBe(20);
  });
});

describe('placeImageOnPage', () => {
  it('fill covers the box and centres the image', () => {
    const out = placeImageOnPage(1000, 500, 595, 842, 36, 'fill');
    // Available 523×770: cover scale = max(523/1000, 770/500) = 1.54.
    expect(out.w).toBeCloseTo(1540);
    expect(out.h).toBeCloseTo(770);
    expect(out.x).toBeCloseTo((595 - 1540) / 2);
  });

  it('original keeps natural size, centred', () => {
    const out = placeImageOnPage(100, 100, 595, 842, 36, 'original');
    expect(out).toEqual({ w: 100, h: 100, x: 247.5, y: 371 });
  });

  it('fit still never upscales a small image', () => {
    const out = placeImageOnPage(100, 100, 595, 842, 36, 'fit');
    expect(out.w).toBe(100);
    expect(out.h).toBe(100);
  });
});

describe('buildImagesPdf', () => {
  const tinyPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  it('builds one page per image', async () => {
    const blob = await buildImagesPdf([
      { dataUrl: tinyPng, width: 1, height: 1 },
      { dataUrl: tinyPng, width: 1, height: 1 },
    ]);
    expect(blob.type).toBe('application/pdf');
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    expect(doc.getPageCount()).toBe(2);
  });

  it('rejects an empty image list', async () => {
    await expect(buildImagesPdf([])).rejects.toThrow(/At least one image/);
  });

  // Alignment 1A — page size, fit, margin.
  it('makes a Letter landscape page for a wide image', async () => {
    const blob = await buildImagesPdf(
      [{ dataUrl: tinyPng, width: 800, height: 400 }],
      { pageSize: 'letter' },
    );
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(792);
    expect(page.getHeight()).toBeCloseTo(612);
  });

  it('makes a same-as-image page exactly the image size', async () => {
    const blob = await buildImagesPdf(
      [{ dataUrl: tinyPng, width: 800, height: 400 }],
      { pageSize: 'same' },
    );
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    const page = doc.getPage(0);
    expect(page.getWidth()).toBe(800);
    expect(page.getHeight()).toBe(400);
  });

  it('keeps a portrait A4 page for a tall image', async () => {
    const blob = await buildImagesPdf([{ dataUrl: tinyPng, width: 400, height: 800 }]);
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(595.28);
    expect(page.getHeight()).toBeCloseTo(841.89);
  });

  it('rejects a bad fit and a bad page size', async () => {
    const img = { dataUrl: tinyPng, width: 1, height: 1 };
    await expect(buildImagesPdf([img], { fit: 'stretch' as never })).rejects.toThrow(/fit must be/);
    await expect(buildImagesPdf([img], { pageSize: 'b5' as never })).rejects.toThrow(/pageSize must be/);
  });
});

describe('pdfPagesLayout (searchable-PDF geometry, 11 Dec 2026)', () => {
  const tinyPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  it('places a tall image inside the A4 margins', () => {
    const [page] = pdfPagesLayout([{ dataUrl: tinyPng, width: 400, height: 800 }]);
    expect(page.pageW).toBeCloseTo(595.28);
    expect(page.pageH).toBeCloseTo(841.89);
    // Default 36 pt margin on every side.
    expect(page.x).toBeGreaterThanOrEqual(36);
    expect(page.y).toBeGreaterThanOrEqual(36);
    expect(page.x + page.w).toBeLessThanOrEqual(595.28 - 36);
    expect(page.y + page.h).toBeLessThanOrEqual(841.89 - 36);
  });

  it('makes a same-as-image page exactly the image size, full bleed', () => {
    const [page] = pdfPagesLayout([{ dataUrl: tinyPng, width: 800, height: 400 }], { pageSize: 'same' });
    expect(page).toEqual({ pageW: 800, pageH: 400, x: 0, y: 0, w: 800, h: 400 });
  });

  it('makes a Letter landscape page for a wide image', () => {
    const [page] = pdfPagesLayout([{ dataUrl: tinyPng, width: 800, height: 400 }], { pageSize: 'letter' });
    expect(page.pageW).toBeCloseTo(792);
    expect(page.pageH).toBeCloseTo(612);
  });

  it('matches buildImagesPdf page sizes for the same inputs', async () => {
    const inputs = [
      { dataUrl: tinyPng, width: 400, height: 800 },
      { dataUrl: tinyPng, width: 800, height: 400 },
    ];
    const layout = pdfPagesLayout(inputs);
    const blob = await buildImagesPdf(inputs);
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    expect(doc.getPageCount()).toBe(2);
    layout.forEach((page, i) => {
      expect(doc.getPage(i).getWidth()).toBeCloseTo(page.pageW);
      expect(doc.getPage(i).getHeight()).toBeCloseTo(page.pageH);
    });
  });

  it('rejects empty input, bad fit and bad page size', () => {
    expect(() => pdfPagesLayout([])).toThrow(/At least one image/);
    const img = { dataUrl: tinyPng, width: 1, height: 1 };
    expect(() => pdfPagesLayout([img], { fit: 'stretch' as never })).toThrow(/fit must be/);
    expect(() => pdfPagesLayout([img], { pageSize: 'b5' as never })).toThrow(/pageSize must be/);
  });
});
