// Depth12 slice A regression tests (17 Dec 2026): pdf-redactor,
// pdf-signer, pdf-to-markdown, pdf-repairer, markdown-to-pdf,
// csv-to-pdf, image-dpi-checker, placeholder-image-generator.
import { describe, expect, it } from 'vitest';
import { redactionsOnPage, redactPdf } from '../../tools/pdfRedactor';
import { emptyItems, addItem, makeRectItem } from '../../tools/pdfCanvasEditor';
import {
  formatSignatureDate, loadSavedSignatures, saveSignature,
  SIGNATURE_STORAGE_KEY, type SignatureStorage,
} from '../../tools/pdfSigner';
import {
  classifyLine, detectBodyFontSize, headingLevelOf, linesToMarkdown, markdownFileName,
} from '../../tools/pdfToMarkdown';
import { repairPdf } from '../../tools/pdfRepairer';
import { flattenInlineTokens, headingSizeForDepth, markdownPdfFileName, markdownToPdf } from '../../tools/markdownToPdf';
import { csvTableToPdfBytes, csvTextToPdfBytes } from '../../tools/csvToPdf';
import { dpiFileName, isSupportedDpiFile } from '../../tools/imageDpi';
import { buildPlaceholderSvg, placeholderFileName } from '../../tools/placeholderImage';

function fakeStorage(raw?: string): SignatureStorage {
  const store: Record<string, string> = raw ? { [SIGNATURE_STORAGE_KEY]: raw } : {};
  return {
    getItem: (k) => store[k] ?? null,
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
}

describe('pdf-redactor engine guards', () => {
  it('ignores degenerate / non-finite boxes', () => {
    let items = emptyItems();
    items = addItem(items, 1, makeRectItem({ x: 10, y: 10, width: 0, height: 20, color: '#000000', opacity: 1, lineWidth: 1, filled: true }));
    items = addItem(items, 1, makeRectItem({ x: 10, y: 10, width: Number.NaN, height: 20, color: '#000000', opacity: 1, lineWidth: 1, filled: true }));
    items = addItem(items, 1, makeRectItem({ x: 10, y: 10, width: 30, height: 20, color: '#000000', opacity: 1, lineWidth: 1, filled: true }));
    expect(redactionsOnPage(items, 1)).toHaveLength(1);
  });
  it('rejects invalid scale / quality / maxPages before reading', async () => {
    const pdf = new Blob(['%PDF-'], { type: 'application/pdf' });
    let items = emptyItems();
    items = addItem(items, 1, makeRectItem({ x: 0, y: 0, width: 10, height: 10, color: '#000000', opacity: 1, lineWidth: 1, filled: true }));
    await expect(redactPdf(pdf, items, { scale: 0 })).rejects.toThrow(/scale/i);
    await expect(redactPdf(pdf, items, { jpegQuality: 2 })).rejects.toThrow(/quality/i);
    await expect(redactPdf(pdf, items, { maxPages: Number.NaN })).rejects.toThrow(/maxPages/i);
  });
});

describe('pdf-signer storage guards', () => {
  it('drops malformed saved signatures, dedupes and caps', () => {
    const good = { id: 'a', name: 'A', dataUrl: 'data:image/png;base64,AAA', mime: 'image/png', createdAt: 1 };
    const raw = JSON.stringify([
      good, good,
      { id: 'b', name: 'B', dataUrl: 'https://evil.example/x.png', mime: 'image/png', createdAt: 1 },
      { id: 'c', name: 'C', dataUrl: 'data:image/png;base64,AAA', mime: 'text/html', createdAt: 1 },
      { id: 'd', dataUrl: 'data:image/jpeg;base64,AAA', mime: 'image/jpeg', createdAt: 'x' },
      ...Array.from({ length: 8 }, (_, i) => ({ ...good, id: `g${i}` })),
    ]);
    const loaded = loadSavedSignatures(fakeStorage(raw));
    expect(loaded.length).toBeLessThanOrEqual(5);
    expect(new Set(loaded.map((s) => s.id)).size).toBe(loaded.length);
    expect(loaded.every((s) => s.dataUrl.startsWith('data:image/'))).toBe(true);
  });
  it('refuses to save a malformed signature', () => {
    const store = fakeStorage();
    const next = saveSignature(
      { id: 'x', name: 'X', dataUrl: 'javascript:alert(1)', mime: 'image/png', createdAt: 1 },
      store,
    );
    expect(next).toHaveLength(0);
  });
  it('invalid date does not stamp "Invalid Date"', () => {
    expect(formatSignatureDate(new Date(Number.NaN))).toBe('');
  });
});

describe('pdf-to-markdown guards', () => {
  it('zero body size never makes everything a heading', () => {
    expect(headingLevelOf(12, 0)).toBe(0);
    expect(detectBodyFontSize([{ text: 'x', fontSize: 0, y: 0 }])).toBeGreaterThan(0);
  });
  it('Bangla-digit numbered lines are list items', () => {
    const c = classifyLine({ text: '১. প্রথম ধাপ', fontSize: 12, y: 0 }, 12, 'detect');
    expect(c.kind).toBe('numbered');
    expect(linesToMarkdown([{ text: '২) দ্বিতীয় ধাপ', fontSize: 12, y: 0 }], 12, 'detect')).toContain('২)');
  });
  it('file name strips control chars and trailing dots', () => {
    expect(markdownFileName('a/b\\c.pdf')).toBe('c.md');
    expect(markdownFileName('notes...pdf')).not.toMatch(/\.\.md$/);
    expect(markdownFileName('.pdf')).toBe('document.md');
  });
});

describe('pdf-repairer guards', () => {
  it('rejects invalid maxPages instead of bypassing the cap', async () => {
    const pdf = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    await expect(repairPdf(pdf, { maxPages: Number.NaN })).rejects.toThrow(/maxPages/i);
    await expect(repairPdf(pdf, { maxPages: 0 })).rejects.toThrow(/maxPages/i);
  });
});

describe('markdown-to-pdf guards', () => {
  it('file name handles stacked extensions and control chars', () => {
    expect(markdownPdfFileName('notes.pdf.md')).toBe('notes.pdf');
    expect(markdownPdfFileName('a/b')).toBe('a_b.pdf');
    expect(markdownPdfFileName('...')).toBe('document.pdf');
  });
  it('unsafe link schemes are not kept as clickable links', () => {
    const runs = flattenInlineTokens([
      { type: 'link', href: 'javascript:alert(1)', tokens: [{ type: 'text', text: 'x' }] } as never,
      { type: 'link', href: 'https://eduvelto.com', tokens: [{ type: 'text', text: 'y' }] } as never,
    ]);
    expect(runs[0].link).toBeUndefined();
    expect(runs[1].link).toBe('https://eduvelto.com');
  });
  it('NaN margin / depth do not poison layout', async () => {
    expect(headingSizeForDepth(Number.NaN)).toBeGreaterThan(0);
    const blob = await markdownToPdf('# Hi\n\nHello', { marginMm: Number.NaN });
    expect(blob.size).toBeGreaterThan(500);
  });
});

describe('csv-to-pdf guards', () => {
  it('rows wider than the header do not crash', async () => {
    const bytes = await csvTableToPdfBytes({ headers: ['a'], rows: [['1', '2', '3']], delimiter: ',', hasHeader: true, raggedRows: 1 });
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
  });
  it('invalid font size / orientation are honest errors', async () => {
    await expect(csvTextToPdfBytes('a\n1', { fontSize: Number.NaN })).rejects.toThrow(/font/i);
    await expect(csvTextToPdfBytes('a\n1', { fontSize: 500 })).rejects.toThrow(/font/i);
    await expect(
      csvTextToPdfBytes('a\n1', { orientation: 'sideways' as never }),
    ).rejects.toThrow(/orientation/i);
  });
});

describe('image-dpi guards', () => {
  it('empty MIME with .jpg/.png name is supported', () => {
    expect(isSupportedDpiFile(new File(['x'], 'photo.JPG', { type: '' }))).toBe(true);
    expect(isSupportedDpiFile(new File(['x'], 'photo.gif', { type: '' }))).toBe(false);
  });
  it('file name is sanitised and dpi validated', () => {
    expect(dpiFileName('a/b\\photo.jpg', 300)).toBe('photo-300dpi.jpg');
    expect(dpiFileName('.jpg', 300)).toBe('photo-300dpi.jpg');
    expect(() => dpiFileName('photo.jpg', Number.NaN)).toThrow(/DPI/i);
  });
});

describe('placeholder guards', () => {
  it('invalid colours cannot inject into the SVG', () => {
    expect(() =>
      buildPlaceholderSvg({ width: 10, height: 10, bg: '"/><script>alert(1)</script>', fg: '#333333' }),
    ).toThrow(/colour|color/i);
    expect(buildPlaceholderSvg({ width: 10, height: 10, bg: '#ccc', fg: 'red' })).toContain('fill="#ccc"');
  });
  it('custom output name is sanitised, extension forced', () => {
    expect(placeholderFileName({ width: 8, height: 6, bg: '#ccc', fg: '#333' }, 'png', 'my banner.svg'))
      .toBe('my banner.png');
    expect(placeholderFileName({ width: 8, height: 6, bg: '#ccc', fg: '#333' }, 'jpg', 'a/b'))
      .toBe('b.jpg');
  });
});
