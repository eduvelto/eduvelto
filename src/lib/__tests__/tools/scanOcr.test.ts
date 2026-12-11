// Scanner OCR — recognizer injection + text joining (v0.2.8,
// Phase 2). The injected recognizer + render stand in for
// tesseract.js and the canvas, so no language data is downloaded
// here; the real engine path is covered by the live probe.
import { describe, it, expect } from 'vitest';
import {
  buildScanOcrText,
  ocrScanPage,
  ocrScanPageImage,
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
