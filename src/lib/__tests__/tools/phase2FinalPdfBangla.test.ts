// Phase 2 final QA (18 Dec 2026) — PDF + Bangla tools regression
// tests for the bugs found by probing the existing engines:
// number-words scale/decimal/poisha rounding, Bijoy large-text
// performance, Bangla-date year range, OCR near-empty text layer +
// monotonic progress, PDF-to-JPG canvas pixel cap, merger empty
// page selection, editor multi-line text, compressor size cap.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  numberToEnglishWords,
  numberToBanglaWords,
  parseNumberInput,
  takaChequeWords,
  formatSouthAsianAmount,
} from '../../tools/numberWords';
import { bijoyToUnicode, unicodeToBijoy } from '../../tools/bijoy';
import { gregorianToBangla, banglaToGregorian } from '../../tools/banglaDate';
import { ocrPdf, PDF_OCR_MIN_TEXT_CHARS } from '../../tools/pdfOcr';
import { assertRenderSizeSafe, PDF_RENDER_MAX_PIXELS } from '../../tools/pdfToJpg';
import { mergePdfs, sanitizePdfFileName } from '../../tools/pdfPageOps';
import { makeSamplePdf } from '../../tools/pdfSample';
import { applyEditorItemsToPdf } from '../../tools/pdfCanvasEditor';
import { compressPdf } from '../../tools/pdfCompressor';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

const FONT_URL = 'node_modules/pdfjs-dist/standard_fonts/';

describe('number words — scale, decimals, poisha rounding', () => {
  it('names quintillion/sextillion instead of dropping the scale word', () => {
    expect(numberToEnglishWords(1e18)).toBe('one quintillion');
    expect(numberToEnglishWords(1e21)).toBe('one sextillion');
    expect(() => numberToEnglishWords(1e24)).toThrow(/too large/);
    expect(parseNumberInput('1000000000000000000000000')).toBeNull();
  });

  it('reads tiny decimals digit by digit (exponent notation expanded)', () => {
    expect(numberToEnglishWords(0.0000001)).toBe(
      'zero point zero zero zero zero zero zero one',
    );
    expect(numberToBanglaWords(0.0000001)).toBe(
      'শূন্য দশমিক শূন্য শূন্য শূন্য শূন্য শূন্য শূন্য এক',
    );
    expect(parseNumberInput('.5')).toBe(0.5);
    expect(numberToEnglishWords(0.5)).toBe('zero point five');
  });

  it('rounds poisha half-up on the typed decimal, not the float', () => {
    // 1.005 is stored as 1.00499999… — float rounding gave ৳1.00.
    expect(takaChequeWords(1.005)?.roundedAmount).toBe(1.01);
    expect(takaChequeWords(1.005)?.en).toBe('Taka one and poisha one only');
    expect(takaChequeWords(10.075)?.roundedAmount).toBe(10.08);
    expect(formatSouthAsianAmount(1.005)).toBe('1.01');
    expect(takaChequeWords(0.995)?.roundedAmount).toBe(1);
  });
});

describe('bijoy — large text stays fast and correct', () => {
  it('converts 40k chars without the old O(n^2) freeze', () => {
    const big = 'evsjv Avwg wk¶K Kg© '.repeat(2000); // 40,000 chars
    const started = Date.now();
    const out = bijoyToUnicode(big);
    // Was ~8,300 ms before the splice rewrite; generous bound so
    // slow CI still passes while a regression to array rebuilds
    // (seconds) fails.
    expect(Date.now() - started).toBeLessThan(3000);
    expect(out.startsWith('বাংলা আমি শিক্ষক কর্ম ')).toBe(true);
  });

  it('round-trips a paragraph through both directions', () => {
    const bn = 'আমি বাংলায় গান গাই। শিক্ষক কর্ম করেন।';
    const back = bijoyToUnicode(unicodeToBijoy(bn));
    // য় may come back decomposed (য + ়) — same text, other form.
    expect(back.normalize('NFC')).toBe(bn.normalize('NFC'));
  });
});

describe('bangla date — year range', () => {
  it('rejects Gregorian years before the Bangla era / beyond 9999', () => {
    expect(gregorianToBangla(1, 1, 1)).toBeNull();
    expect(gregorianToBangla(594, 1, 1)).toBeNull(); // Bangla year 0
    expect(gregorianToBangla(594, 4, 14)).toEqual({ year: 1, month: 1, day: 1 });
    expect(gregorianToBangla(2026, 4, 14)).toEqual({ year: 1433, month: 1, day: 1 });
    expect(banglaToGregorian({ year: 1, month: 1, day: 1 })).toEqual({
      year: 594,
      month: 4,
      day: 14,
    });
  });

  it('round-trips every day of 2024–2028 (incl. leap Falgun)', () => {
    for (let y = 2024; y <= 2028; y++) {
      for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= 28; d++) {
          const b = gregorianToBangla(y, m, d);
          expect(b).not.toBeNull();
          expect(banglaToGregorian(b!)).toEqual({ year: y, month: m, day: d });
        }
      }
    }
    expect(gregorianToBangla(2028, 2, 29)).toEqual({ year: 1434, month: 11, day: 16 });
  });
});

describe('ocrPdf — near-empty text layer + monotonic progress', () => {
  async function makePdf(texts: Array<string | null>): Promise<File> {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (const text of texts) {
      const page = doc.addPage([595, 842]);
      if (text) page.drawText(text, { x: 50, y: 700, size: 14, font, color: rgb(0, 0, 0) });
    }
    const bytes = await doc.save();
    return new File([bytes as BlobPart], 'scan.pdf', { type: 'application/pdf' });
  }

  it('OCRs a page whose text layer is only a page number', async () => {
    const pdf = await makePdf(['1', 'A full sentence of real readable text on this page']);
    const progress: Array<[number, number]> = [];
    const result = await ocrPdf(pdf, {
      standardFontDataUrl: FONT_URL,
      deps: fakeRenderDeps(),
      recognize: async () => 'the whole scanned page of words',
      onProgress: (done, total) => progress.push([done, total]),
    });
    expect(PDF_OCR_MIN_TEXT_CHARS).toBe(20);
    expect(result.pages[0].source).toBe('ocr');
    expect(result.pages[0].text).toBe('the whole scanned page of words');
    expect(result.pages[1].source).toBe('text');
    // Progress never goes backwards across the two phases.
    const ratios = progress.map(([done, total]) => done / total);
    for (let i = 1; i < ratios.length; i++) {
      expect(ratios[i]).toBeGreaterThanOrEqual(ratios[i - 1]);
    }
    expect(progress[progress.length - 1]).toEqual([3, 3]);
  }, 60000);

  it('keeps the exact text layer when OCR finds less', async () => {
    const pdf = await makePdf(['Chapter 1']);
    const result = await ocrPdf(pdf, {
      standardFontDataUrl: FONT_URL,
      deps: fakeRenderDeps(),
      recognize: async () => '',
    });
    expect(result.pages[0].source).toBe('text');
    expect(result.pages[0].text).toContain('Chapter 1');
    expect(result.ocrPages).toEqual([]);
  }, 60000);
});

describe('pdf-to-jpg canvas cap', () => {
  it('allows A4/A3 at 300 DPI and refuses poster-size canvases', () => {
    expect(() => assertRenderSizeSafe(2480, 3508)).not.toThrow(); // A4 300dpi
    expect(() => assertRenderSizeSafe(4961, 3508)).not.toThrow(); // A3 300dpi
    expect(9933 * 14043).toBeGreaterThan(PDF_RENDER_MAX_PIXELS); // A0 300dpi
    expect(() => assertRenderSizeSafe(9933, 14043)).toThrow(/lower DPI/);
  });
});

describe('mergePdfs — empty selection', () => {
  it('rejects a file contributing zero pages', async () => {
    const a = await makeSamplePdf(2);
    const b = await makeSamplePdf(3);
    await expect(
      mergePdfs([
        { blob: a, name: 'a.pdf', pages: [] },
        { blob: b, name: 'b.pdf' },
      ]),
    ).rejects.toThrow(/no pages/);
  }, 60000);

  it('sanitizes filenames without splitting surrogate pairs', () => {
    const name = sanitizePdfFileName(`${'😀'.repeat(150)}.pdf`);
    expect(name.endsWith('.pdf')).toBe(true);
    expect([...name.replace(/\.pdf$/, '')]).toHaveLength(100);
    expect(name).not.toContain('\uFFFD');
  });
});

describe('editor — multi-line text', () => {
  it('draws lines separately; newline/tab are not replaced chars', async () => {
    const pdf = await makeSamplePdf(1);
    const result = await applyEditorItemsToPdf(pdf, {
      1: [
        {
          id: 'x',
          kind: 'text',
          x: 50,
          y: 700,
          text: 'line1\nline2\ttabbed 😀',
          size: 14,
          color: '#000000',
          bold: false,
        },
      ],
    });
    // Only the emoji is un-drawable — counted once, not per surrogate.
    expect(result.replacedChars).toBe(1);
    expect(result.blob.size).toBeGreaterThan(0);
  }, 60000);
});

describe('compressor — no size cap (owner order 22 Dec 2026)', () => {
  it('never refuses a file for its size: a >50 MB non-PDF fails as unreadable, not as too large', async () => {
    const big = new Blob([new Uint8Array(51 * 1024 * 1024)], {
      type: 'application/pdf',
    });
    await expect(compressPdf(big)).rejects.toThrow(/Could not read this file as a PDF/);
  }, 60000);
});
