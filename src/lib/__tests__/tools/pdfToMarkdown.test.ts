// Slice 2b — PDF to Markdown tests (real pdf.js text extraction;
// standard fonts resolve via the node_modules standard_fonts path,
// same as pdfToText.ts).
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  classifyLine,
  detectBodyFontSize,
  fontSizeOf,
  headingLevelOf,
  itemsToLines,
  linesToMarkdown,
  markdownFileName,
  pdfToMarkdown,
} from '../../tools/pdfToMarkdown';

async function makeNotesPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  const black = rgb(0, 0, 0);
  page.drawText('My Notes', { x: 50, y: 752, size: 24, font, color: black });
  page.drawText('Chapter One', { x: 50, y: 712, size: 18, font, color: black });
  page.drawText('This is the first paragraph of the notes.', { x: 50, y: 682, size: 12, font, color: black });
  page.drawText('It continues on the next line, as one paragraph.', { x: 50, y: 664, size: 12, font, color: black });
  page.drawText('• First point to remember', { x: 50, y: 634, size: 12, font, color: black });
  page.drawText('• Second point to remember', { x: 50, y: 616, size: 12, font, color: black });
  page.drawText('1. Numbered step one', { x: 50, y: 586, size: 12, font, color: black });
  page.drawText('2. Numbered step two', { x: 50, y: 568, size: 12, font, color: black });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeTwoPagePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 2; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Page ${i} text`, { x: 50, y: 752, size: 12, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeBlankPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('markdownFileName', () => {
  it('swaps .pdf for .md and sanitises the stem', () => {
    expect(markdownFileName('report.pdf')).toBe('report.md');
    expect(markdownFileName('a/b/my file.PDF')).toBe('my file.md');
    expect(markdownFileName('plain')).toBe('plain.md');
  });
});

describe('fontSizeOf / detectBodyFontSize / headingLevelOf (pure)', () => {
  it('reads the font size from the text transform', () => {
    expect(fontSizeOf([24, 0, 0, 24, 0, 0])).toBe(24);
    expect(fontSizeOf([0, 18, -18, 0, 0, 0])).toBe(18);
  });

  it('body size is the most common line size', () => {
    const lines = [
      { text: 'H', fontSize: 24, y: 700 },
      { text: 'a', fontSize: 12, y: 680 },
      { text: 'b', fontSize: 12, y: 660 },
      { text: 'c', fontSize: 12, y: 640 },
    ];
    expect(detectBodyFontSize(lines)).toBe(12);
  });

  it('thresholds are 1.6x / 1.35x / 1.15x of body', () => {
    expect(headingLevelOf(24, 12)).toBe(1);
    expect(headingLevelOf(20, 12)).toBe(1);
    expect(headingLevelOf(17, 12)).toBe(2);
    expect(headingLevelOf(14, 12)).toBe(3);
    expect(headingLevelOf(12, 12)).toBe(0);
  });
});

describe('classifyLine / itemsToLines / linesToMarkdown (pure)', () => {
  it('classifies headings, bullets and numbered lines', () => {
    expect(classifyLine({ text: 'Big', fontSize: 24, y: 700 }, 12, 'detect')).toEqual({
      kind: 'heading',
      level: 1,
      text: 'Big',
    });
    expect(classifyLine({ text: '• Point', fontSize: 12, y: 680 }, 12, 'detect')).toEqual({
      kind: 'bullet',
      level: 0,
      text: 'Point',
    });
    expect(classifyLine({ text: '2. Step', fontSize: 12, y: 660 }, 12, 'detect')).toEqual({
      kind: 'numbered',
      level: 0,
      text: '2. Step',
    });
    expect(classifyLine({ text: 'Big', fontSize: 24, y: 700 }, 12, 'plain')).toEqual({
      kind: 'paragraph',
      level: 0,
      text: 'Big',
    });
  });

  it('groups items into lines on hasEOL', () => {
    const lines = itemsToLines([
      { str: 'Hello', transform: [12, 0, 0, 12, 0, 700], hasEOL: false },
      { str: 'world', transform: [12, 0, 0, 12, 0, 700], hasEOL: true },
      { str: 'Next', transform: [12, 0, 0, 12, 0, 680], hasEOL: true },
    ]);
    expect(lines).toHaveLength(2);
    expect(lines[0].text).toBe('Hello world');
    expect(lines[1].text).toBe('Next');
  });

  it('joins close lines into one paragraph and splits on a wide gap', () => {
    const lines = [
      { text: 'First line', fontSize: 12, y: 700 },
      { text: 'second line', fontSize: 12, y: 682 },
      { text: 'New paragraph', fontSize: 12, y: 600 },
    ];
    const md = linesToMarkdown(lines, 12, 'detect');
    expect(md).toBe('First line second line\n\nNew paragraph');
  });
});

describe('pdfToMarkdown (real pdf.js)', () => {
  it('converts headings, paragraphs, bullets and numbered lists', async () => {
    const pdf = await makeNotesPdf();
    const result = await pdfToMarkdown(pdf);
    expect(result.pageCount).toBe(1);
    expect(result.hasText).toBe(true);
    expect(result.markdown).toContain('# My Notes');
    expect(result.markdown).toContain('## Chapter One');
    expect(result.markdown).toContain(
      'This is the first paragraph of the notes. It continues on the next line, as one paragraph.',
    );
    expect(result.markdown).toContain('- First point to remember');
    expect(result.markdown).toContain('- Second point to remember');
    expect(result.markdown).toContain('1. Numbered step one');
    expect(result.markdown).toContain('2. Numbered step two');
  });

  it('plain headings mode keeps headings as paragraphs', async () => {
    const pdf = await makeNotesPdf();
    const result = await pdfToMarkdown(pdf, { headings: 'plain' });
    expect(result.markdown).not.toContain('# My Notes');
    expect(result.markdown).toContain('My Notes');
    expect(result.markdown).toContain('- First point to remember');
  });

  it('rules mode puts --- between pages, continuous mode does not', async () => {
    const pdf = await makeTwoPagePdf();
    const ruled = await pdfToMarkdown(pdf, { pageBreaks: 'rules' });
    expect(ruled.markdown).toContain('\n\n---\n\n');
    const continuous = await pdfToMarkdown(pdf, { pageBreaks: 'continuous' });
    expect(continuous.markdown).not.toContain('---');
    expect(continuous.markdown).toContain('Page 1 text');
    expect(continuous.markdown).toContain('Page 2 text');
  });

  it('a scanned (blank) PDF yields hasText false, not an empty download', async () => {
    const pdf = await makeBlankPdf();
    const result = await pdfToMarkdown(pdf);
    expect(result.hasText).toBe(false);
    expect(result.markdown).toBe('');
  });

  it('reports progress per page and rejects bad input', async () => {
    const pdf = await makeTwoPagePdf();
    const seen: Array<[number, number]> = [];
    await pdfToMarkdown(pdf, { onProgress: (done, total) => seen.push([done, total]) });
    expect(seen).toEqual([
      [1, 2],
      [2, 2],
    ]);
    await expect(pdfToMarkdown(new Blob([]))).rejects.toThrow(/non-empty/);
    await expect(pdfToMarkdown(new Blob([new Uint8Array([1, 2, 3])]))).rejects.toThrow(
      /Could not read/,
    );
  });
});
