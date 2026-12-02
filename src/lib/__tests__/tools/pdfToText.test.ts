// PDF to Text Converter — unit tests.
//
// Only the pure parts are tested here: text joining and input
// validation. No real PDF is rendered in this test — pdf.js runs in
// the browser, where the real extraction is verified.
import { describe, it, expect } from 'vitest';
import {
  PDF_TO_TEXT_MAX_MB,
  extractPdfText,
  joinPages,
  joinTextItems,
  textFileName,
  validatePdfTextFile,
} from '../../tools/pdfToText';

describe('joinTextItems — one page’s text items into a line', () => {
  it('joins items with a space', () => {
    expect(joinTextItems(['Hello', 'world'])).toBe('Hello world');
  });

  it('collapses runs of whitespace and trims', () => {
    // pdf.js items often carry trailing spaces and empty strings.
    expect(joinTextItems(['Hello  ', '', '  world', ' '])).toBe('Hello world');
    expect(joinTextItems(['  line one  ', 'line   two '])).toBe('line one line two');
  });

  it('empty items give an empty string', () => {
    expect(joinTextItems([])).toBe('');
    expect(joinTextItems(['', '  '])).toBe('');
  });

  it('keeps Bangla text intact', () => {
    expect(joinTextItems(['আমি', 'ঢাকা', 'যাবো'])).toBe('আমি ঢাকা যাবো');
  });
});

describe('joinPages — pages separated by a blank line', () => {
  it('joins two pages with a blank line between them', () => {
    expect(
      joinPages([
        { page: 1, text: 'First page' },
        { page: 2, text: 'Second page' },
      ]),
    ).toBe('First page\n\nSecond page');
  });

  it('a single page has no added blank lines', () => {
    expect(joinPages([{ page: 1, text: 'Only page' }])).toBe('Only page');
  });

  it('an empty page still holds its place between pages', () => {
    expect(
      joinPages([
        { page: 1, text: 'First' },
        { page: 2, text: '' },
        { page: 3, text: 'Third' },
      ]),
    ).toBe('First\n\n\n\nThird');
  });

  it('no pages gives an empty string', () => {
    expect(joinPages([])).toBe('');
  });
});

describe('textFileName — .pdf name to .txt download name', () => {
  it('swaps the suffix and keeps the base name', () => {
    expect(textFileName('report.pdf')).toBe('report.txt');
    expect(textFileName('my notes')).toBe('my notes.txt');
  });

  it('replaces unsafe filename characters', () => {
    expect(textFileName('a/b:c.pdf')).toBe('a_b_c.txt');
  });

  it('falls back to "document" for a blank name', () => {
    expect(textFileName('   ')).toBe('document.txt');
  });
});

describe('validatePdfTextFile — input guard (no pdf.js load)', () => {
  it('accepts a non-empty PDF file', () => {
    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' });
    expect(() => validatePdfTextFile(file)).not.toThrow();
  });

  it('accepts a .pdf name even without the PDF mime type', () => {
    const file = new File(['%PDF-1.4'], 'report.PDF', { type: 'application/octet-stream' });
    expect(() => validatePdfTextFile(file)).not.toThrow();
  });

  it('rejects a non-PDF file with a clear error', () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(() => validatePdfTextFile(file)).toThrow(/PDF files only/);
  });

  it('rejects an empty file', () => {
    const file = new File([], 'empty.pdf', { type: 'application/pdf' });
    expect(() => validatePdfTextFile(file)).toThrow(/non-empty/);
  });

  it('rejects a file over the size limit', () => {
    const big = new File([new Uint8Array(PDF_TO_TEXT_MAX_MB * 1024 * 1024 + 1)], 'big.pdf', {
      type: 'application/pdf',
    });
    expect(() => validatePdfTextFile(big)).toThrow(/larger than/);
  });
});

describe('extractPdfText — error path without a real PDF', () => {
  it('rejects a non-PDF file before loading pdf.js', async () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    await expect(extractPdfText(file)).rejects.toThrow(/PDF files only/);
  });

  it('rejects an empty PDF file before loading pdf.js', async () => {
    const file = new File([], 'empty.pdf', { type: 'application/pdf' });
    await expect(extractPdfText(file)).rejects.toThrow(/non-empty/);
  });
});
