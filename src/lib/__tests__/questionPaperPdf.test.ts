import { describe, expect, it } from 'vitest';
import {
  addCanvasPagesToPdf,
  QPG_PDF_IMAGE_FORMAT,
  QPG_PDF_IMAGE_QUALITY,
} from '../questionPaperPdf';

/** QPG free-PDF size fix (2 Dec 2026): a 3-page watermarked paper was
 *  27 MB as PNG — pages now embed as JPEG 0.92 (~1–2 MB) with no
 *  visible difference at print size. */

function fakeCanvas(width: number, height: number): HTMLCanvasElement {
  return {
    width,
    height,
    toDataURL: (mime: string, quality?: number) => `data:${mime};q=${quality};base64,AAAA`,
  } as unknown as HTMLCanvasElement;
}

describe('QPG PDF image format (JPEG 0.92)', () => {
  it('declares JPEG at 0.92', () => {
    expect(QPG_PDF_IMAGE_FORMAT).toBe('JPEG');
    expect(QPG_PDF_IMAGE_QUALITY).toBe(0.92);
  });

  it('embeds each canvas page as JPEG at 0.92, one page per canvas', () => {
    const calls: Array<{ imageData: string; format: string; w: number; h: number }> = [];
    const pdf = {
      addPage: () => calls.push({ imageData: '__page__', format: '__page__', w: 0, h: 0 }),
      addImage: (imageData: string, format: string, _x: number, _y: number, w: number, h: number) => {
        calls.push({ imageData, format, w, h });
      },
      setFontSize: () => {},
      text: () => {},
      save: () => {},
    };
    addCanvasPagesToPdf(pdf, [fakeCanvas(794, 1123), fakeCanvas(794, 1123), fakeCanvas(794, 1123)]);
    const images = calls.filter((c) => c.format !== '__page__');
    const pages = calls.filter((c) => c.format === '__page__');
    expect(images).toHaveLength(3);
    expect(pages).toHaveLength(2); // first page is the open page
    for (const img of images) {
      expect(img.format).toBe('JPEG');
      expect(img.imageData.startsWith('data:image/jpeg;q=0.92;')).toBe(true);
      expect(img.w).toBe(210);
      // Capped at A4 height (297mm) — never clipped past the page.
      expect(img.h).toBeLessThanOrEqual(297);
      expect(img.h).toBeCloseTo(Math.min(297, 210 * (1123 / 794)), 5);
    }
  });
});
