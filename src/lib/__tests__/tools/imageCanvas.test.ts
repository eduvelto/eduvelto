// Shared image-canvas helpers — unit tests (pi7 image-tools build, 5 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  pixelateImageData,
  pngToIco,
  pxToUnit,
  readJpegDpi,
  readPngDpi,
  setJpegDpi,
  setPngDpi,
  unitToPx,
} from '../../tools/imageCanvas';

/** Minimal JFIF JPEG header (20 bytes): SOI + APP0 'JFIF', units=1, 300 dpi. */
function jpegHeader(dpi = 300): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    (dpi >> 8) & 0xff, dpi & 0xff, (dpi >> 8) & 0xff, dpi & 0xff, 0x00, 0x00,
  ]);
}

/** Minimal 1x1 PNG: signature + IHDR + IEND (CRC bytes are dummy — readers here don't validate them). */
function pngBytes(): Uint8Array {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ihdrLen = [0, 0, 0, 13];
  const ihdrType = [0x49, 0x48, 0x44, 0x52];
  const ihdrData = [0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0];
  const ihdrCrc = [0, 0, 0, 0];
  const iend = [0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0, 0, 0, 0];
  return new Uint8Array([...sig, ...ihdrLen, ...ihdrType, ...ihdrData, ...ihdrCrc, ...iend]);
}

describe('unitToPx / pxToUnit', () => {
  it('converts cm/mm/inch at DPI', () => {
    expect(unitToPx(2.54, 'cm', 96)).toBe(96);
    expect(unitToPx(1, 'in', 300)).toBe(300);
    expect(unitToPx(25.4, 'mm', 300)).toBe(300);
    expect(unitToPx(3.5, 'cm', 300)).toBe(413); // 3.5cm passport width
    expect(pxToUnit(413, 'cm', 300)).toBeCloseTo(3.5, 1);
    expect(unitToPx(100, 'px', 300)).toBe(100);
  });

  it('rejects bad sizes and DPI', () => {
    expect(() => unitToPx(0, 'cm', 300)).toThrow(/above 0/);
    expect(() => unitToPx(5, 'cm', 0)).toThrow(/DPI/);
  });
});

describe('JPEG DPI', () => {
  it('reads the JFIF density and rewrites it', () => {
    expect(readJpegDpi(jpegHeader(300))).toBe(300);
    expect(readJpegDpi(jpegHeader(72))).toBe(72);
    const out = setJpegDpi(jpegHeader(300), 150);
    expect(readJpegDpi(out)).toBe(150);
    expect(out.length).toBe(jpegHeader().length); // header-only rewrite
    expect(() => setJpegDpi(new Uint8Array([1, 2, 3]), 150)).toThrow(/Not a JPEG/);
    expect(readJpegDpi(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});

describe('PNG DPI', () => {
  it('returns null without pHYs, then reads back a written DPI', () => {
    const png = pngBytes();
    expect(readPngDpi(png)).toBeNull();
    const out = setPngDpi(png, 300);
    expect(readPngDpi(out)).toBe(300);
    const out2 = setPngDpi(out, 150); // rewrite in place
    expect(readPngDpi(out2)).toBe(150);
    expect(out2.length).toBe(out.length);
    expect(() => setPngDpi(new Uint8Array([1, 2, 3]), 150)).toThrow(/Not a PNG/);
  });
});

describe('pngToIco', () => {
  it('builds a valid ICO header embedding the PNG', () => {
    const png = pngBytes();
    const ico = pngToIco(png, [16, 32, 48]);
    expect(ico[0]).toBe(0);
    expect(ico[1]).toBe(0);
    expect(ico[2]).toBe(1); // ICO type
    expect(ico[4]).toBe(3); // 3 entries
    expect(ico[6]).toBe(16);
    expect(ico[22]).toBe(32);
    expect(ico[38]).toBe(48);
    // First entry's PNG bytes are embedded verbatim after the header.
    const headerLen = 6 + 3 * 16;
    expect(Array.from(ico.slice(headerLen, headerLen + 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });

  it('rejects non-PNG input and empty sizes', () => {
    expect(() => pngToIco(new Uint8Array([1, 2, 3]))).toThrow(/Not a PNG/);
    expect(() => pngToIco(pngBytes(), [])).toThrow(/At least one icon size/);
  });
});

describe('pixelateImageData', () => {
  it('fills each block with its top-left pixel', () => {
    const w = 4;
    const h = 4;
    const data = new Uint8ClampedArray(w * h * 4);
    // Top-left 2x2 block: red at (0,0), everything else green.
    for (let i = 0; i < w * h; i += 1) {
      data[i * 4] = 0;
      data[i * 4 + 1] = 255;
      data[i * 4 + 2] = 0;
      data[i * 4 + 3] = 255;
    }
    data[0] = 255;
    data[1] = 0;
    pixelateImageData(data, w, h, 2);
    // (1,1) must now be red like (0,0).
    expect(data[(1 * w + 1) * 4]).toBe(255);
    expect(data[(1 * w + 1) * 4 + 1]).toBe(0);
    // (2,2) stays green (its own block's top-left).
    expect(data[(2 * w + 2) * 4 + 1]).toBe(255);
  });
});
