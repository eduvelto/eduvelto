// Eduvelto — PDF batch 4 convert-trio lib tests (6 Dec 2026).
//
// Covers the pure parts of htmlCanvasToPdf, markdownToPdf and
// scanToPdf. The browser-only builders (htmlElementToPdf,
// processScanImage) need DOM + canvas and are NOT run here; the pages
// call them with the same options these tests pin down.

import { describe, expect, it } from 'vitest';
import {
  HTML_PDF_PAGE_SIZES,
  htmlMmToPt,
  pageCountForCanvas,
  sanitizeHtml,
} from '../../tools/htmlCanvasToPdf';
import {
  MARKDOWN_PREVIEW_CSS,
  SAMPLE_MARKDOWN,
  flattenInlineTokens,
  headingSizeForDepth,
  markdownPdfFileName,
  markdownToHtml,
  markdownToPdf,
  splitRunIntoPieces,
  wrapRuns,
} from '../../tools/markdownToPdf';
import { lexer } from 'marked';
import {
  SCAN_MAX_EDGE,
  applyAutoContrast,
  applyScanCleanup,
  capCaptureSize,
  contrastStretchLevels,
  scanLuminance,
} from '../../tools/scanToPdf';
import type { ImageDataLike } from '../../tools/pdfRender';

function fakeImageData(width: number, height: number, fill: (x: number, y: number) => [number, number, number]): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = fill(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('sanitizeHtml', () => {
  it('removes script tags and their content', () => {
    const out = sanitizeHtml('<p>hi</p><script>alert(1)</script><p>bye</p>');
    expect(out).toContain('hi');
    expect(out).toContain('bye');
    expect(out).not.toContain('script');
    expect(out).not.toContain('alert');
  });

  it('removes iframe, link, style and object/embed', () => {
    const out = sanitizeHtml(
      '<link rel="stylesheet" href="x.css"><style>p{color:red}</style><iframe src="evil"></iframe><object data="x"></object><p>ok</p>',
    );
    expect(out).toContain('ok');
    expect(out).not.toMatch(/<link|<style|<iframe|<object/i);
  });

  it('strips inline event handlers and javascript: links', () => {
    const out = sanitizeHtml(
      '<p onclick="steal()">text</p><a href="javascript:bad()">link</a>',
    );
    expect(out).not.toContain('onclick');
    expect(out).not.toContain('javascript:');
    expect(out).toContain('text');
    expect(out).toContain('link');
  });

  it('keeps inline styles and normal content', () => {
    const out = sanitizeHtml('<h1 style="color:#0a3d2c;">Title</h1><ul><li>one</li></ul>');
    expect(out).toContain('style="color:#0a3d2c;"');
    expect(out).toContain('Title');
    expect(out).toContain('<li>one</li>');
  });

  it('handles unclosed script and bare script tags', () => {
    expect(sanitizeHtml('<script src="x.js">')).not.toContain('script');
    expect(sanitizeHtml('plain text')).toBe('plain text');
  });
});

describe('html canvas pagination math', () => {
  it('page sizes are A4 and Letter in points', () => {
    expect(HTML_PDF_PAGE_SIZES.a4.width).toBeCloseTo(595.28, 1);
    expect(HTML_PDF_PAGE_SIZES.a4.height).toBeCloseTo(841.89, 1);
    expect(HTML_PDF_PAGE_SIZES.letter.width).toBe(612);
    expect(HTML_PDF_PAGE_SIZES.letter.height).toBe(792);
  });

  it('mmToPt converts 25.4 mm to 72 pt', () => {
    expect(htmlMmToPt(25.4)).toBeCloseTo(72, 6);
    expect(htmlMmToPt(10)).toBeCloseTo(28.35, 1);
  });

  it('pageCountForCanvas counts exact, partial and empty canvases', () => {
    expect(pageCountForCanvas(1000, 1000)).toBe(1);
    expect(pageCountForCanvas(1001, 1000)).toBe(2);
    expect(pageCountForCanvas(2000, 1000)).toBe(2);
    expect(pageCountForCanvas(0, 1000)).toBe(1);
  });

  it('pageCountForCanvas rejects bad inputs', () => {
    expect(() => pageCountForCanvas(100, 0)).toThrow();
    expect(() => pageCountForCanvas(-5, 100)).toThrow();
    expect(() => pageCountForCanvas(100, -1)).toThrow();
  });
});

describe('markdownToHtml', () => {
  it('renders headings, bold, lists and code', async () => {
    const html = await markdownToHtml('# Title\n\nSome **bold** text.\n\n- one\n- two\n\n`code`');
    expect(html).toContain('<h1');
    expect(html).toContain('Title');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<li>one</li>');
    expect(html).toContain('<code>code</code>');
  });

  it('renders a table and a link', async () => {
    const html = await markdownToHtml('| A | B |\n| --- | --- |\n| 1 | 2 |\n\n[Eduvelto](https://eduvelto.com)');
    expect(html).toContain('<table>');
    expect(html).toContain('href="https://eduvelto.com"');
  });

  it('keeps Bangla text and strips injected scripts', async () => {
    const html = await markdownToHtml('# বাংলা শিরোনাম\n\n<script>alert(1)</script>\n\nসাধারণ লেখা');
    expect(html).toContain('বাংলা শিরোনাম');
    expect(html).toContain('সাধারণ লেখা');
    expect(html).not.toContain('script');
    expect(html).not.toContain('alert');
  });

  it('returns empty for empty input', async () => {
    expect(await markdownToHtml('')).toBe('');
    expect(await markdownToHtml('   \n  ')).toBe('');
  });

  it('sample markdown renders every feature the page promises', async () => {
    const html = await markdownToHtml(SAMPLE_MARKDOWN);
    expect(html).toContain('<h1');
    expect(html).toContain('<h2');
    expect(html).toContain('<ul>');
    expect(html).toContain('<ol>');
    expect(html).toContain('<table>');
    expect(html).toContain('<blockquote>');
    expect(html).toContain('<pre>');
    expect(html).toContain('https://eduvelto.com');
  });

  it('preview CSS covers the rendered elements', () => {
    for (const selector of ['.ev-md-preview h1', '.ev-md-preview table', '.ev-md-preview pre', '.ev-md-preview blockquote', '.ev-md-preview code']) {
      expect(MARKDOWN_PREVIEW_CSS).toContain(selector);
    }
  });
});

describe('markdownPdfFileName', () => {
  it('strips .md/.pdf and appends .pdf', () => {
    expect(markdownPdfFileName('notes.md')).toBe('notes.pdf');
    expect(markdownPdfFileName('notes.pdf')).toBe('notes.pdf');
    expect(markdownPdfFileName('my file')).toBe('my file.pdf');
  });

  it('falls back to document.pdf and removes unsafe chars', () => {
    expect(markdownPdfFileName('')).toBe('document.pdf');
    expect(markdownPdfFileName('   ')).toBe('document.pdf');
    expect(markdownPdfFileName('a/b:c')).toBe('a_b_c.pdf');
  });
});

describe('capCaptureSize', () => {
  it('leaves small images alone', () => {
    expect(capCaptureSize(800, 600)).toEqual({ width: 800, height: 600 });
    expect(capCaptureSize(2400, 1800)).toEqual({ width: 2400, height: 1800 });
  });

  it('caps the longest edge at 2400 by default', () => {
    expect(SCAN_MAX_EDGE).toBe(2400);
    expect(capCaptureSize(4000, 3000)).toEqual({ width: 2400, height: 1800 });
    expect(capCaptureSize(3000, 4000)).toEqual({ width: 1800, height: 2400 });
  });

  it('respects a custom max edge and rejects bad inputs', () => {
    expect(capCaptureSize(2000, 1000, 1000)).toEqual({ width: 1000, height: 500 });
    expect(() => capCaptureSize(0, 100)).toThrow();
    expect(() => capCaptureSize(100, 100, 0)).toThrow();
  });
});

describe('scan cleanup pixel passes', () => {
  it('scanLuminance uses BT.601 weights', () => {
    expect(scanLuminance(255, 0, 0)).toBeCloseTo(76.245, 1);
    expect(scanLuminance(0, 255, 0)).toBeCloseTo(149.685, 1);
    expect(scanLuminance(0, 0, 255)).toBeCloseTo(29.07, 1);
    expect(scanLuminance(255, 255, 255)).toBeCloseTo(255, 1);
  });

  it('applyScanCleanup greyscale makes R=G=B and keeps alpha', () => {
    const img = fakeImageData(2, 1, (x) => (x === 0 ? [200, 100, 50] : [10, 20, 30]));
    applyScanCleanup(img, { grayscale: true });
    const [r0, g0, b0, a0] = img.data.slice(0, 4);
    expect(r0).toBe(g0);
    expect(g0).toBe(b0);
    expect(a0).toBe(255);
    expect(r0).toBeCloseTo(0.299 * 200 + 0.587 * 100 + 0.114 * 50, 0);
  });

  it('contrastStretchLevels finds the 1st/99th percentiles', () => {
    // 100 px: 1 black, 98 mid-grey (128), 1 white.
    const img = fakeImageData(10, 10, (_x, y) => {
      if (y === 0) return [0, 0, 0];
      if (y === 9) return [255, 255, 255];
      return [128, 128, 128];
    });
    const { lo, hi } = contrastStretchLevels(img);
    expect(lo).toBe(0);
    expect(hi).toBe(255);
  });

  it('applyAutoContrast stretches a narrow range to full range', () => {
    // Gradient 100..150 across 51 px — range 50, well above the flat guard.
    const img = fakeImageData(51, 1, (x) => [100 + x, 100 + x, 100 + x]);
    applyAutoContrast(img);
    expect(img.data[0]).toBe(0);
    expect(img.data[200]).toBe(255);
    // Midpoint stays near the middle.
    expect(img.data[100]).toBeGreaterThan(100);
    expect(img.data[100]).toBeLessThan(160);
  });

  it('applyAutoContrast leaves a flat image alone', () => {
    const img = fakeImageData(4, 4, () => [120, 120, 120]);
    applyAutoContrast(img);
    expect(img.data[0]).toBe(120);
    expect(img.data[4]).toBe(120);
  });

  it('applyScanCleanup with no options changes nothing', () => {
    const img = fakeImageData(2, 2, () => [90, 140, 200]);
    const before = Array.from(img.data);
    applyScanCleanup(img, {});
    expect(Array.from(img.data)).toEqual(before);
  });
});

describe('markdownToPdf builder', () => {
  it('flattenInlineTokens keeps bold, italic, code and link runs', () => {
    const para = (md: string) => {
      const toks = lexer(md);
      const p = toks[0] as { tokens?: Parameters<typeof flattenInlineTokens>[0] };
      return flattenInlineTokens(p.tokens);
    };
    expect(para('**bold**')).toEqual([{ text: 'bold', bold: true }]);
    expect(para('*em*')).toEqual([{ text: 'em', italic: true }]);
    expect(para('`code`')).toEqual([{ text: 'code', code: true }]);
    expect(para('[Eduvelto](https://eduvelto.com)')).toEqual([
      { text: 'Eduvelto', link: 'https://eduvelto.com' },
    ]);
    // Nested strong+em yields one run with both styles.
    expect(para('**bold _both_**')).toEqual([
      { text: 'bold ', bold: true },
      { text: 'both', bold: true, italic: true },
    ]);
    // Images are never embedded — their alt text is kept in brackets.
    expect(para('![alt text](https://example.com/y.png)')).toEqual([{ text: '[alt text]' }]);
  });

  it('headingSizeForDepth mirrors the preview CSS sizes', () => {
    expect(headingSizeForDepth(1)).toBe(26);
    expect(headingSizeForDepth(2)).toBe(21);
    expect(headingSizeForDepth(3)).toBe(18);
    expect(headingSizeForDepth(4)).toBe(16);
    expect(headingSizeForDepth(6)).toBe(16);
  });

  it('splitRunIntoPieces keeps whitespace as its own pieces', () => {
    expect(splitRunIntoPieces('hello world')).toEqual(['hello', ' ', 'world']);
    expect(splitRunIntoPieces('a  b')).toEqual(['a', '  ', 'b']);
  });

  it('wrapRuns wraps words, hard-splits over-long words, drops leading whitespace', () => {
    const measure = (s: string) => s.length * 5;
    // 'hello' (25) + ' ' (5) = 30 fits; 'world' (25) wraps.
    const wrapped = wrapRuns([{ text: 'hello world' }], 30, measure);
    expect(wrapped.length).toBe(2);
    expect(wrapped[0].map((r) => r.text).join('')).toBe('hello ');
    expect(wrapped[1].map((r) => r.text).join('')).toBe('world');
    // One 10-char word at width 20 (4 chars/line) hard-splits.
    const split = wrapRuns([{ text: 'abcdefghij' }], 20, measure);
    expect(split.map((line) => line.map((r) => r.text).join(''))).toEqual(['abcd', 'efgh', 'ij']);
    // Whitespace that caused the break is dropped at the new line start.
    const dropped = wrapRuns([{ text: 'aaaa bbbb' }], 20, measure);
    expect(dropped.map((line) => line.map((r) => r.text).join(''))).toEqual(['aaaa', 'bbbb']);
  });

  it('markdownToPdf builds selectable Latin text in node', async () => {
    const blob = await markdownToPdf(
      '# Hello World\n\nSome body text here.\n\n- item one\n- item two\n\n| A | B |\n| --- | --- |\n| AlphaCell | 2 |\n',
    );
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(0);
    const bytes = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    // wrapRuns splits lines into word pieces and each piece is drawn
    // as its own jsPDF text call, so multi-word strings are NOT
    // contiguous in the bytes — assert the words separately.
    expect(bytes).toContain('Hello');
    expect(bytes).toContain('World');
    expect(bytes).toContain('item');
    expect(bytes).toContain('one');
    expect(bytes).toContain('AlphaCell');
  });

  it('markdownToPdf rejects empty input and a bad pageSize', async () => {
    await expect(markdownToPdf('')).rejects.toThrow();
    await expect(markdownToPdf('   ')).rejects.toThrow();
    await expect(markdownToPdf('# Hi', { pageSize: 'nope' as never })).rejects.toThrow();
  });

  it('markdownToPdf with Bangla input in node throws the clear canvas error', async () => {
    await expect(markdownToPdf('# বাংলা শিরোনাম\n\nসাধারণ লেখা')).rejects.toThrow(
      'Bangla lines need a browser canvas',
    );
  });

  it('markdownToPdf multi-page: a 200-line input produces several pages', async () => {
    const long = Array.from({ length: 200 }, (_, i) => `Line number ${i + 1} of the long document.`).join('\n\n');
    const blob = await markdownToPdf(long);
    const bytes = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    expect((bytes.match(/\/Type \/Page/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});
