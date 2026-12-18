// PDF OCR — unit tests.
//
// The tesseract engine is injected as a stub (no language data is
// downloaded in tests). What is proven here: pages WITH a text
// layer keep their exact text and are never OCR'd; pages WITHOUT
// one are rendered and sent to the recognizer; the joined text
// carries `--- Page N ---` markers.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { cleanOcrWord, ocrPdf, ocrTextFileName, OCR_LANGUAGES } from '../../tools/pdfOcr';
import { fakeRenderDeps } from './pdfRenderFakeDeps';

const FONT_URL = 'node_modules/pdfjs-dist/standard_fonts/';

/** 3-page fixture: text on 1 and 2, blank (scan-like) page 3. */
async function makeMixedPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) {
    const page = doc.addPage([400, 600]);
    if (i === 3) continue;
    page.drawText(`Real text page ${i} with a full sentence of readable words`, { x: 50, y: 500, size: 14, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'mixed.pdf', { type: 'application/pdf' });
}

/** All-blank fixture: every page needs OCR. */
async function makeBlankPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  doc.addPage([400, 600]);
  doc.addPage([400, 600]);
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'scan.pdf', { type: 'application/pdf' });
}

describe('ocrPdf — text layer kept, blank pages OCR’d', () => {
  it('keeps text pages and OCRs only the blank page', async () => {
    const pdf = await makeMixedPdf();
    const seenUrls: string[] = [];
    const result = await ocrPdf(pdf, {
      language: 'eng',
      standardFontDataUrl: FONT_URL,
      deps: fakeRenderDeps(),
      recognize: async (dataUrl) => {
        seenUrls.push(dataUrl);
        return 'scanned words here';
      },
    });
    expect(result.pageCount).toBe(3);
    expect(result.textPages).toEqual([1, 2]);
    expect(result.ocrPages).toEqual([3]);
    expect(result.pages[0].source).toBe('text');
    expect(result.pages[0].text).toContain('Real text page 1');
    expect(result.pages[1].text).toContain('Real text page 2');
    expect(result.pages[2].source).toBe('ocr');
    expect(result.pages[2].text).toBe('scanned words here');
    // The recognizer got exactly one page, as a PNG data URL.
    expect(seenUrls).toHaveLength(1);
    expect(seenUrls[0].startsWith('data:image/png')).toBe(true);
    // Joined text carries page markers.
    expect(result.text).toContain('--- Page 1 ---');
    expect(result.text).toContain('--- Page 3 ---');
    expect(result.text).toContain('scanned words here');
  }, 60000);

  it('OCRs every page of an all-blank file', async () => {
    const pdf = await makeBlankPdf();
    let calls = 0;
    const result = await ocrPdf(pdf, {
      language: 'ben',
      standardFontDataUrl: FONT_URL,
      deps: fakeRenderDeps(),
      recognize: async () => {
        calls += 1;
        return `page ${calls} text`;
      },
    });
    expect(result.ocrPages).toEqual([1, 2]);
    expect(result.textPages).toEqual([]);
    expect(calls).toBe(2);
    expect(result.pages[1].text).toBe('page 2 text');
  }, 60000);

  it('reports progress and rejects empty input', async () => {
    const pdf = await makeMixedPdf();
    const seen: number[] = [];
    await ocrPdf(pdf, {
      standardFontDataUrl: FONT_URL,
      deps: fakeRenderDeps(),
      recognize: async () => 'x',
      onProgress: (done) => {
        seen.push(done);
      },
    });
    expect(seen).toContain(3);
    await expect(
      ocrPdf(new File([], 'empty.pdf', { type: 'application/pdf' }), {
        standardFontDataUrl: FONT_URL,
        recognize: async () => '',
      }),
    ).rejects.toThrow(/non-empty/);
  }, 60000);
});

describe('ocrPdf — helpers', () => {
  it('names the text file after the PDF', () => {
    expect(ocrTextFileName('report.pdf')).toBe('report-ocr.txt');
    expect(ocrTextFileName('my file.PDF')).toBe('my file-ocr.txt');
  });

  it('lists the supported languages', () => {
    expect(Object.keys(OCR_LANGUAGES)).toEqual(['eng', 'ben', 'hin', 'ara', 'spa', 'eng+ben']);
    expect(OCR_LANGUAGES['eng+ben'].bn).toBe('ইংরেজি + বাংলা');
  });
});

describe('cleanOcrWord (searchable-PDF word boxes, 11 Dec 2026)', () => {
  it('keeps a valid word and trims its text', () => {
    expect(
      cleanOcrWord({ text: '  Hello ', bbox: { x0: 10, y0: 20, x1: 90, y1: 50 }, confidence: 91 }),
    ).toEqual({ text: 'Hello', x0: 10, y0: 20, x1: 90, y1: 50, confidence: 91 });
  });

  it('defaults a missing confidence to -1', () => {
    const word = cleanOcrWord({ text: 'Hi', bbox: { x0: 0, y0: 0, x1: 5, y1: 5 } });
    expect(word?.confidence).toBe(-1);
  });

  it('rejects empty text, missing boxes and inverted boxes', () => {
    expect(cleanOcrWord(null)).toBeNull();
    expect(cleanOcrWord({ text: '   ', bbox: { x0: 0, y0: 0, x1: 5, y1: 5 } })).toBeNull();
    expect(cleanOcrWord({ text: 'Hi' })).toBeNull();
    expect(cleanOcrWord({ text: 'Hi', bbox: { x0: 10, y0: 10, x1: 5, y1: 20 } })).toBeNull();
    expect(cleanOcrWord({ text: 'Hi', bbox: { x0: 0, y0: 0, x1: NaN, y1: 5 } })).toBeNull();
  });
});
