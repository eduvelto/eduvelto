// Image DPI checker — unit tests.
//
// The byte-level helpers live in imageCanvas.ts (imported here, per the
// pi7 brief); the dispatch/validation layer is tested via imageDpi.ts.
import { describe, it, expect } from 'vitest';
import { readJpegDpi, setJpegDpi, readPngDpi, setPngDpi } from '../../tools/imageCanvas';
import {
  validateDpi,
  detectDpiFileKind,
  isSupportedDpiFile,
  readDpi,
  setDpi,
  dpiFileName,
  DPI_PRESETS,
} from '../../tools/imageDpi';

/** Minimal JFIF JPEG: SOI + APP0 with units=1, X=Y=300 DPI. */
function makeJpeg(dpi = 300): Uint8Array {
  const bytes = new Uint8Array(20);
  bytes[0] = 0xff;
  bytes[1] = 0xd8; // SOI
  bytes[2] = 0xff;
  bytes[3] = 0xe0; // APP0
  bytes[4] = 0x00;
  bytes[5] = 0x10; // length 16
  bytes.set([0x4a, 0x46, 0x49, 0x46, 0x00], 6); // 'JFIF\0'
  bytes[11] = 1;
  bytes[12] = 1; // version
  bytes[13] = 1; // units: dots per inch
  bytes[14] = (dpi >> 8) & 0xff;
  bytes[15] = dpi & 0xff;
  bytes[16] = (dpi >> 8) & 0xff;
  bytes[17] = dpi & 0xff;
  return bytes;
}

/** Minimal PNG: signature + IHDR + IEND (no pHYs). CRCs are dummies — the helpers parse lengths only. */
function makePng(): Uint8Array {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ihdrData = [0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]; // 1x1, 8-bit, truecolour
  const out: number[] = [...sig];
  const pushChunk = (type: string, data: number[]) => {
    out.push((data.length >> 24) & 0xff, (data.length >> 16) & 0xff, (data.length >> 8) & 0xff, data.length & 0xff);
    for (const c of type) out.push(c.charCodeAt(0));
    out.push(...data);
    out.push(0, 0, 0, 0); // dummy CRC
  };
  pushChunk('IHDR', ihdrData);
  pushChunk('IEND', []);
  return new Uint8Array(out);
}

describe('JPEG DPI (imageCanvas helpers)', () => {
  it('reads 300 DPI from a JFIF header', () => {
    expect(readJpegDpi(makeJpeg(300))).toBe(300);
  });
  it('rewrites DPI and leaves the rest of the bytes alone', () => {
    const rewritten = setJpegDpi(makeJpeg(300), 150);
    expect(readJpegDpi(rewritten)).toBe(150);
    expect(rewritten.length).toBe(20);
    expect(rewritten[0]).toBe(0xff);
    expect(rewritten[1]).toBe(0xd8);
  });
  it('returns null when there is no JFIF density', () => {
    const noDensity = makeJpeg(300);
    noDensity[13] = 0; // units 0 = aspect ratio only
    expect(readJpegDpi(noDensity)).toBeNull();
    expect(readJpegDpi(new Uint8Array([1, 2, 3]))).toBeNull();
  });
  it('rejects out-of-range DPI and non-JPEG input', () => {
    expect(() => setJpegDpi(makeJpeg(), 0)).toThrow(/between 1 and 65535/);
    expect(() => setJpegDpi(new Uint8Array([1, 2, 3]), 300)).toThrow(/Not a JPEG/);
  });
});

describe('PNG DPI (imageCanvas helpers)', () => {
  it('returns null with no pHYs chunk, then round-trips a set DPI', () => {
    const png = makePng();
    expect(readPngDpi(png)).toBeNull();
    const rewritten = setPngDpi(png, 300);
    expect(readPngDpi(rewritten)).toBe(300);
    expect(rewritten.length).toBe(png.length + 21); // one inserted pHYs chunk
    // Rewriting again replaces in place (no second chunk).
    expect(setPngDpi(rewritten, 150).length).toBe(rewritten.length);
    expect(readPngDpi(setPngDpi(rewritten, 150))).toBe(150);
  });
  it('rejects non-PNG input', () => {
    expect(() => setPngDpi(new Uint8Array([1, 2, 3]), 300)).toThrow(/Not a PNG/);
  });
});

describe('imageDpi dispatch layer', () => {
  it('detects jpeg/png by magic bytes and nothing else', () => {
    expect(detectDpiFileKind(makeJpeg())).toBe('jpeg');
    expect(detectDpiFileKind(makePng())).toBe('png');
    expect(detectDpiFileKind(new Uint8Array([0x47, 0x49, 0x46]))).toBeNull(); // GIF
  });
  it('readDpi dispatches, setDpi rewrites, unsupported types throw', () => {
    expect(readDpi(makeJpeg(96))).toBe(96);
    expect(readDpi(makePng())).toBeNull();
    expect(readDpi(setDpi(makeJpeg(72), 600))).toBe(600);
    expect(readDpi(setDpi(makePng(), 150))).toBe(150);
    expect(() => setDpi(new Uint8Array([0x47, 0x49, 0x46, 0x38]), 300)).toThrow(/only be set on JPG and PNG/);
  });
  it('isSupportedDpiFile accepts JPG/PNG only', () => {
    expect(isSupportedDpiFile(new Blob([], { type: 'image/jpeg' }))).toBe(true);
    expect(isSupportedDpiFile(new Blob([], { type: 'image/png' }))).toBe(true);
    expect(isSupportedDpiFile(new Blob([], { type: 'image/webp' }))).toBe(false);
    expect(isSupportedDpiFile(new Blob([], { type: 'image/gif' }))).toBe(false);
  });
  it('validateDpi accepts 1–10000 whole numbers', () => {
    expect(validateDpi(300)).toBe(300);
    expect(() => validateDpi(0)).toThrow(/between 1 and 10000/);
    expect(() => validateDpi(72.5)).toThrow(/between 1 and 10000/);
    expect(DPI_PRESETS).toEqual([72, 96, 150, 300, 600]);
  });
  it('dpiFileName inserts the DPI before the extension', () => {
    expect(dpiFileName('photo.jpg', 300)).toBe('photo-300dpi.jpg');
    expect(dpiFileName('my.photo.png', 150)).toBe('my.photo-150dpi.png');
  });
});
