// Depth8 PDF slice (17 Dec 2026): pdfToWord, pdfToExcel, pdfToPpt,
// pdfUnlocker, pdfPasswordProtector, pdfCropper, pdfGrayscale,
// pdfHeaderFooter. Every test here pins a bug proven by probing the
// engines with edge inputs before the fix, plus the worked examples
// quoted in the bn/en guides, recomputed through the engines.
import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { cellValue, xlsxFileName } from '../../tools/pdfToExcel';
import { docxFileName, extractPdfText } from '../../tools/pdfToWord';
import { pptxFileName } from '../../tools/pdfToPpt';
import { grayscalePdf } from '../../tools/pdfGrayscale';
import { grayscaleValue } from '../../tools/pdfRender';
import { resolveStampTemplate, stampPdfHeaderFooter } from '../../tools/pdfHeaderFooter';
import { cropPdf, inkBoundingBox, rectForEdges } from '../../tools/pdfCropper';
import { protectPdf } from '../../tools/pdfPasswordProtector';
import { unlockPdf } from '../../tools/pdfUnlocker';
import { localizePdfError } from '../../tools/pdfErrorText';

const QPDF_WASM = new URL(
  '../../../../node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm',
  import.meta.url,
).pathname;

async function makePdf(pages = 2): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Page ${i + 1} hello world this is readable text`, {
      x: 50,
      y: 780,
      size: 12,
      font,
    });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('pdfToExcel cellValue (depth8)', () => {
  it('Bangla-digit and lakh-grouped numbers become real numbers', () => {
    expect(cellValue('১২৫০')).toBe(1250);
    expect(cellValue('১,২৫০')).toBe(1250);
    expect(cellValue('৪২.৫')).toBe(42.5);
    expect(cellValue('1,25,000')).toBe(125000);
    expect(cellValue('12,50,000')).toBe(1250000);
    // Guide examples, recomputed:
    expect(cellValue('1,250')).toBe(1250);
    expect(cellValue('85')).toBe(85);
  });

  it('over-long digit strings stay text instead of losing precision', () => {
    expect(cellValue('12345678901234567890')).toBe('12345678901234567890');
    expect(cellValue('01712345678')).toBe('01712345678');
    expect(cellValue('85%')).toBe('85%');
  });
});

describe('output file names (depth8)', () => {
  it('trailing dots/spaces and over-long names are made safe', () => {
    expect(docxFileName('report...')).toBe('report.docx');
    expect(xlsxFileName('...')).toBe('document.xlsx');
    expect(pptxFileName('  ')).toBe('presentation.pptx');
    expect(docxFileName('a'.repeat(200))).toBe(`${'a'.repeat(100)}.docx`);
    expect(xlsxFileName('report')).toBe('report.xlsx');
  });
});

describe('pdfToWord extractPdfText (depth8)', () => {
  it('accepts a .pdf-named file with an empty MIME type (Android pickers)', async () => {
    const pdf = await makePdf(1);
    const file = new File([await pdf.arrayBuffer()], 'report.pdf', { type: '' });
    const extracted = await extractPdfText(file);
    expect(extracted.pageCount).toBe(1);
    expect(extracted.totalChars).toBeGreaterThan(20);
  });
});

describe('pdfGrayscale (depth8)', () => {
  it('invalid quality and maxPages fail with honest errors, not TypeErrors', async () => {
    const pdf = await makePdf(1);
    await expect(grayscalePdf(pdf, { quality: 'ultra' as never })).rejects.toThrow(
      /Quality must be standard, high or print/,
    );
    await expect(grayscalePdf(pdf, { maxPages: 0 })).rejects.toThrow(/maxPages/);
    await expect(grayscalePdf(pdf, { maxPages: Number.NaN })).rejects.toThrow(/maxPages/);
  });

  it('guide example recomputed: pure red -> 76, white stays 255', () => {
    expect(grayscaleValue(255, 0, 0)).toBe(76);
    expect(grayscaleValue(255, 255, 255)).toBe(255);
  });
});

describe('pdfHeaderFooter (depth8)', () => {
  it('invalid colour is rejected instead of silently stamping black', async () => {
    const pdf = await makePdf(1);
    await expect(
      stampPdfHeaderFooter(pdf, { footerText: 'hi', color: 'purple' as never }),
    ).rejects.toThrow(/Colour must be/);
  });

  it('a run that would stamp nothing is refused', async () => {
    const pdf = await makePdf(2);
    await expect(
      stampPdfHeaderFooter(pdf, { footerText: 'hi', pages: [1], skipFirstPage: true }),
    ).rejects.toThrow(/No page would be stamped/);
  });

  it('text wider than the page is refused instead of stamped off-page', async () => {
    const pdf = await makePdf(1);
    await expect(
      stampPdfHeaderFooter(pdf, { footerText: 'x'.repeat(300) }),
    ).rejects.toThrow(/wider than the page/);
  });

  it('guide example recomputed: Page {page} of {total} on page 3 of 12', () => {
    expect(
      resolveStampTemplate('Page {page} of {total}', {
        page: 3,
        total: 12,
        date: '17 Dec 2026',
        file: 'report',
      }),
    ).toBe('Page 3 of 12');
  });
});

describe('pdfCropper (depth8)', () => {
  it('zero margins report no cropped pages (nothing changed)', async () => {
    const pdf = await makePdf(2);
    const result = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'mm',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    });
    expect(result.croppedPages).toEqual([]);
    const cut = await cropPdf(pdf, {
      mode: 'margins',
      unit: 'mm',
      top: 10,
      right: 10,
      bottom: 10,
      left: 10,
    });
    expect(cut.croppedPages).toEqual([1, 2]);
  });

  it('transparent pixels are not ink (auto-crop blank detection)', () => {
    const transparent = {
      data: new Uint8ClampedArray(4 * 4 * 4),
      width: 4,
      height: 4,
    };
    expect(inkBoundingBox(transparent as never)).toBeNull();
  });

  it('guide example recomputed: A4 minus 10mm each side is 190x277mm', () => {
    // A4 at 72dpi: 595.28 x 841.89 pt; 10mm = 28.346 pt.
    const rect = rectForEdges(
      'margins',
      'mm',
      { top: 10, right: 10, bottom: 10, left: 10 },
      595.28,
      841.89,
    );
    const mm = (pt: number) => Math.round((pt * 25.4) / 72);
    expect(mm(rect.right - rect.left)).toBe(190);
    expect(mm(rect.bottom - rect.top)).toBe(277);
  });
});

describe('pdfPasswordProtector + pdfUnlocker (depth8)', () => {
  it('protectPdf accepts any size and rejects non-PDFs clearly', async () => {
    const big = new Blob([new Uint8Array(11 * 1024 * 1024)], {
      type: 'application/pdf',
    });
    // 11 MB of zeros is not refused for its size — it fails only
    // because it is not a PDF at all.
    await expect(protectPdf(big, 'abcd', '', { wasmUrl: QPDF_WASM })).rejects.toThrow(
      /Could not read this file as a PDF/,
    );
    const notPdf = new Blob(['not a pdf at all'], { type: 'application/pdf' });
    await expect(protectPdf(notPdf, 'abcd', '', { wasmUrl: QPDF_WASM })).rejects.toThrow(
      /Could not read this file as a PDF/,
    );
  });

  it('guide example recomputed: protect then unlock with the same password', async () => {
    const pdf = await makePdf(2);
    const protectedBlob = await protectPdf(pdf, 'secret123', '', { wasmUrl: QPDF_WASM });
    const unlocked = await unlockPdf(protectedBlob, 'secret123', { wasmUrl: QPDF_WASM });
    expect(unlocked.wasEncrypted).toBe(true);
    expect(unlocked.hadOpenPassword).toBe(true);
    expect(unlocked.pageCount).toBe(2);
    await expect(
      unlockPdf(protectedBlob, 'wrong-pass', { wasmUrl: QPDF_WASM }),
    ).rejects.toThrow(/Wrong password/);
  });
});

describe('localizePdfError depth8 mappings', () => {
  it('unlock/crop/header errors come out in Bangla, not raw English', () => {
    const wrong = new Error('Wrong password — the file could not be unlocked.');
    expect(localizePdfError(wrong, 'bn')).toContain('পাসওয়ার্ড ভুল');
    expect(localizePdfError(wrong, 'en')).toContain('Wrong password');
    expect(
      localizePdfError(new Error('Left + right margins must be less than the page width'), 'bn'),
    ).toContain('কম হতে হবে');
    expect(
      localizePdfError(new Error('Text size must be between 6 and 24 pt, got 99'), 'bn'),
    ).toContain('৬ থেকে ২৪');
    expect(
      localizePdfError(new Error('One file is empty or not a file'), 'bn'),
    ).toContain('খালি');
  });
});
