// Scanner OCR — recognizer injection + text joining (v0.2.8,
// Phase 2). The injected recognizer + render stand in for
// tesseract.js and the canvas, so no language data is downloaded
// here; the real engine path is covered by the live probe.
import { describe, it, expect } from 'vitest';
import {
  buildScanOcrText,
  ocrScanPage,
  ocrScanPageImage,
  ocrScanPageImageWords,
  ocrScanPageWords,
  scanOcrTextFileName,
  type ScanOcrLanguage,
} from '../../tools/scanOcr';
import { DEFAULT_SCAN_EDIT } from '../../tools/scanToPdf';

describe('ocrScanPageImage', () => {
  it('passes the image + language to the injected recognizer and trims', async () => {
    const seen: { image: string; lang: string }[] = [];
    const text = await ocrScanPageImage(
      'data:image/png;base64,abc',
      'eng+ben',
      async (image, lang) => {
        seen.push({ image, lang });
        return '  Hello world\n';
      },
    );
    expect(text).toBe('Hello world');
    expect(seen).toEqual([{ image: 'data:image/png;base64,abc', lang: 'eng+ben' }]);
  });

  it('throws on an empty image', async () => {
    await expect(ocrScanPageImage('', 'eng', async () => 'x')).rejects.toThrow(/needs a page image/);
  });
});

describe('ocrScanPage', () => {
  it('renders the page first, then recognises the rendered image', async () => {
    const renders: string[] = [];
    const text = await ocrScanPage(
      'data:image/jpeg;base64,raw',
      DEFAULT_SCAN_EDIT,
      'ben',
      {
        renderPage: async () => {
          renders.push('rendered');
          return 'data:image/png;base64,rendered-page';
        },
        recognize: async (image, lang) => {
          expect(image).toBe('data:image/png;base64,rendered-page');
          expect(lang).toBe('ben');
          return 'বাংলা লেখা';
        },
      },
    );
    expect(text).toBe('বাংলা লেখা');
    expect(renders).toEqual(['rendered']);
  });

  it('accepts each scanner language', async () => {
    for (const lang of ['eng', 'ben', 'eng+ben'] as ScanOcrLanguage[]) {
      const text = await ocrScanPage('x', DEFAULT_SCAN_EDIT, lang, {
        renderPage: async () => 'data:image/png;base64,p',
        recognize: async (_image, l) => `lang:${l}`,
      });
      expect(text).toBe(`lang:${lang}`);
    }
  });
});

describe('ocrScanPageImageWords (searchable-PDF word boxes, 11 Dec 2026)', () => {
  const stubWords = async () => ({
    words: [{ text: 'Hello', x0: 10, y0: 20, x1: 90, y1: 50, confidence: 91 }],
    width: 800,
    height: 400,
    text: 'Hello',
  });

  it('passes the rendered image + language to the injected recognizer', async () => {
    const seen: { image: string; lang: string }[] = [];
    const result = await ocrScanPageImageWords('data:image/jpeg;base64,rendered', 'eng', async (image, lang) => {
      seen.push({ image, lang });
      return stubWords();
    });
    expect(result.words).toHaveLength(1);
    expect(result.words[0].text).toBe('Hello');
    expect(result.width).toBe(800);
    expect(result.height).toBe(400);
    expect(seen).toEqual([{ image: 'data:image/jpeg;base64,rendered', lang: 'eng' }]);
  });

  it('falls back to the caller-supplied rendered size when the recognizer reports none', async () => {
    const result = await ocrScanPageImageWords(
      'data:image/jpeg;base64,rendered',
      'eng',
      async () => ({ words: [], width: 0, height: 0, text: '' }),
      640,
      480,
    );
    expect(result.width).toBe(640);
    expect(result.height).toBe(480);
  });

  it('throws on an empty image', async () => {
    await expect(ocrScanPageImageWords('', 'eng', stubWords)).rejects.toThrow(/needs a page image/);
  });
});

describe('ocrScanPageWords', () => {
  it('renders the page first, then recognises words in the rendered image', async () => {
    const result = await ocrScanPageWords('data:image/jpeg;base64,raw', DEFAULT_SCAN_EDIT, 'eng', {
      renderPage: async () => 'data:image/png;base64,rendered',
      recognizeWords: async (image) => {
        expect(image).toBe('data:image/png;base64,rendered');
        return {
          words: [{ text: 'World', x0: 0, y0: 0, x1: 10, y1: 10, confidence: 80 }],
          width: 100,
          height: 50,
          text: 'World',
        };
      },
    });
    expect(result.words[0].text).toBe('World');
    expect(result.width).toBe(100);
  });
});

describe('buildScanOcrText', () => {
  it('joins pages with --- Page N --- markers', () => {
    expect(
      buildScanOcrText([
        { page: 1, text: 'First page' },
        { page: 2, text: '  Second page\n' },
      ]),
    ).toBe('--- Page 1 ---\nFirst page\n\n--- Page 2 ---\nSecond page');
  });

  it('empty pages still get a marker', () => {
    expect(buildScanOcrText([{ page: 1, text: '' }])).toBe('--- Page 1 ---\n');
  });
});

describe('scanOcrTextFileName', () => {
  it('sanitises and appends -ocr.txt', () => {
    expect(scanOcrTextFileName('scan')).toBe('scan-ocr.txt');
    expect(scanOcrTextFileName('my/report.pdf')).toBe('my-report-ocr.txt');
    expect(scanOcrTextFileName('')).toBe('scan-ocr.txt');
  });
});
