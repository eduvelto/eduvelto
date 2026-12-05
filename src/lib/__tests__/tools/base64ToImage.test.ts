// Base64 to Image — unit tests (Images batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  decodeBase64ToBytes, detectImageFormat, extractDataUrl, imageFileName,
} from '../../tools/base64ToImage';

/** 1x1 red PNG. */
const RED_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('extractDataUrl', () => {
  it('pulls the payload out of a full data URL', () => {
    const out = extractDataUrl(`data:image/png;base64,${RED_PNG_B64}`);
    expect(out?.mimeHint).toBe('image/png');
    expect(out?.base64).toBe(RED_PNG_B64);
  });

  it('finds a data URL inside HTML or CSS', () => {
    const out = extractDataUrl(`<img src="data:image/jpeg;base64,QUJD">`);
    expect(out?.mimeHint).toBe('image/jpeg');
    expect(out?.base64).toBe('QUJD');
    const css = extractDataUrl(`background: url(data:image/gif;base64,R0lH);`);
    expect(css?.base64).toBe('R0lH');
  });

  it('accepts bare Base64 and ignores line breaks', () => {
    const out = extractDataUrl('QUJD\nREVG');
    expect(out?.mimeHint).toBeNull();
    expect(out?.base64).toBe('QUJDREVG');
  });

  it('returns null for empty or non-Base64 text', () => {
    expect(extractDataUrl('')).toBeNull();
    expect(extractDataUrl('   ')).toBeNull();
    expect(extractDataUrl('hello world!')).toBeNull();
  });
});

describe('decodeBase64ToBytes', () => {
  it('decodes standard and URL-safe Base64, padding optional', () => {
    expect(Array.from(decodeBase64ToBytes('QUJD'))).toEqual([65, 66, 67]);
    expect(Array.from(decodeBase64ToBytes('QUJDRA=='))).toEqual([65, 66, 67, 68]);
    expect(Array.from(decodeBase64ToBytes('QUJDRA'))).toEqual([65, 66, 67, 68]);
    // URL-safe: - and _ map to + and /.
    expect(Array.from(decodeBase64ToBytes('--8'))).toEqual(Array.from(decodeBase64ToBytes('++8')));
  });

  it('rejects stray characters and empty input', () => {
    expect(() => decodeBase64ToBytes('')).toThrow(/Nothing to decode/);
    expect(() => decodeBase64ToBytes('QUJD!')).toThrow(/Base64/);
  });

  it('round-trips the example PNG', () => {
    const bytes = decodeBase64ToBytes(RED_PNG_B64);
    expect(bytes.length).toBeGreaterThan(0);
    expect(bytes[0]).toBe(0x89); // PNG signature
  });
});

describe('detectImageFormat', () => {
  it('reads the format from the bytes, not the label', () => {
    const png = decodeBase64ToBytes(RED_PNG_B64);
    expect(detectImageFormat(png)?.format).toBe('png');
    expect(detectImageFormat(png)?.extension).toBe('png');
    // A PNG mislabelled as JPEG in the data URL is still PNG.
    const labelled = extractDataUrl(`data:image/jpeg;base64,${RED_PNG_B64}`);
    expect(labelled?.mimeHint).toBe('image/jpeg');
    expect(detectImageFormat(decodeBase64ToBytes(labelled!.base64))?.format).toBe('png');
  });

  it('recognises JPEG, GIF, WebP, BMP, ICO, TIFF by signature', () => {
    expect(detectImageFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.format).toBe('jpeg');
    expect(detectImageFormat(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))?.format).toBe('gif');
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    expect(detectImageFormat(webp)?.format).toBe('webp');
    expect(detectImageFormat(new Uint8Array([0x42, 0x4d, 0, 0]))?.format).toBe('bmp');
    expect(detectImageFormat(new Uint8Array([0x00, 0x00, 0x01, 0x00]))?.format).toBe('ico');
    expect(detectImageFormat(new Uint8Array([0x49, 0x49, 0x2a, 0x00]))?.format).toBe('tiff');
    expect(detectImageFormat(new Uint8Array([0x4d, 0x4d, 0x00, 0x2a]))?.format).toBe('tiff');
  });

  it('recognises AVIF / HEIC from the ftyp brand', () => {
    const box = (brand: string): Uint8Array => {
      const out = new Uint8Array(12);
      out.set([0, 0, 0, 24], 0);
      out.set([0x66, 0x74, 0x79, 0x70], 4); // 'ftyp'
      for (let i = 0; i < 4; i += 1) out[8 + i] = brand.charCodeAt(i);
      return out;
    };
    expect(detectImageFormat(box('avif'))?.format).toBe('avif');
    expect(detectImageFormat(box('heic'))?.format).toBe('heic');
    expect(detectImageFormat(box('mif1'))?.format).toBe('heic');
  });

  it('recognises SVG text, with or without an XML declaration', () => {
    const svg = new TextEncoder().encode('<svg width="10" height="10" xmlns="http://www.w3.org/2000/svg"></svg>');
    expect(detectImageFormat(svg)?.format).toBe('svg');
    const declared = new TextEncoder().encode('<?xml version="1.0"?><svg width="1"></svg>');
    expect(detectImageFormat(declared)?.format).toBe('svg');
  });

  it('returns null for non-image bytes (PDF, font, plain text)', () => {
    expect(detectImageFormat(new TextEncoder().encode('%PDF-1.7'))).toBeNull();
    expect(detectImageFormat(new TextEncoder().encode('hello, this is plain text'))).toBeNull();
    expect(detectImageFormat(new Uint8Array([]))).toBeNull();
  });
});

describe('imageFileName', () => {
  it('adds the right extension and sanitises the stem', () => {
    expect(imageFileName('my-icon', { format: 'png', mime: 'image/png', extension: 'png' })).toBe('my-icon.png');
    expect(imageFileName('  ', { format: 'jpeg', mime: 'image/jpeg', extension: 'jpg' })).toBe('image.jpg');
    expect(imageFileName('a/b:c', { format: 'svg', mime: 'image/svg+xml', extension: 'svg' })).toBe('a_b_c.svg');
  });
});
