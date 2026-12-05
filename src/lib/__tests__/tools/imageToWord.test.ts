// Image to Word — unit tests (pi7 image-tools build, 5 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  buildImagesDocx,
  docxImageType,
  fitImageToPage,
  pxToEmu,
} from '../../tools/imageToWord';

// A real 1x1 transparent PNG (docx parses the PNG header for dimensions).
const PNG_1X1_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function pngEntry(width = 1200, height = 800) {
  const bytes = Buffer.from(PNG_1X1_B64, 'base64');
  const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return { data, type: 'png' as const, width, height };
}

describe('pxToEmu', () => {
  it('96 px at 96 dpi = 914400 EMU (1 inch)', () => {
    expect(pxToEmu(96)).toBe(914400);
  });

  it('1 px at 96 dpi = 9525 EMU', () => {
    expect(pxToEmu(1)).toBe(9525);
  });

  it('scales with DPI: 192 px at 192 dpi is still 1 inch', () => {
    expect(pxToEmu(192, 192)).toBe(914400);
  });

  it('rejects negative pixels and non-positive DPI', () => {
    expect(() => pxToEmu(-1)).toThrow(/0 or more/);
    expect(() => pxToEmu(10, 0)).toThrow(/above 0/);
  });
});

describe('fitImageToPage', () => {
  it('1200x800 landscape fits the 624px page width: 624x416', () => {
    expect(fitImageToPage(1200, 800)).toEqual({ width: 624, height: 416 });
  });

  it('800x1200 portrait fits the 864px page height: 576x864', () => {
    expect(fitImageToPage(800, 1200)).toEqual({ width: 576, height: 864 });
  });

  it('a small image is never upscaled', () => {
    expect(fitImageToPage(400, 300)).toEqual({ width: 400, height: 300 });
  });

  it('rejects non-positive dimensions', () => {
    expect(() => fitImageToPage(0, 100)).toThrow(/positive numbers/);
    expect(() => fitImageToPage(100, -5)).toThrow(/positive numbers/);
  });
});

describe('docxImageType', () => {
  it('maps JPG/PNG/GIF/BMP MIME types', () => {
    expect(docxImageType('image/jpeg')).toBe('jpg');
    expect(docxImageType('image/png')).toBe('png');
    expect(docxImageType('image/gif')).toBe('gif');
    expect(docxImageType('image/bmp')).toBe('bmp');
  });

  it('returns null for WebP (needs a canvas conversion first)', () => {
    expect(docxImageType('image/webp')).toBeNull();
    expect(docxImageType('image/svg+xml')).toBeNull();
  });
});

describe('buildImagesDocx', () => {
  it('builds a non-empty .docx blob (ZIP signature PK) for one image', async () => {
    const blob = await buildImagesDocx([pngEntry()]);
    expect(blob.size).toBeGreaterThan(1000);
    const buf = await blob.arrayBuffer();
    const head = new Uint8Array(buf.slice(0, 2));
    expect(head[0]).toBe(0x50); // 'P'
    expect(head[1]).toBe(0x4b); // 'K'
  });

  it('builds a larger .docx for three images than for one', async () => {
    const one = await buildImagesDocx([pngEntry()]);
    const three = await buildImagesDocx([pngEntry(), pngEntry(800, 600), pngEntry(400, 400)]);
    expect(three.size).toBeGreaterThan(one.size);
  });

  it('rejects an empty list and bad dimensions', async () => {
    await expect(buildImagesDocx([])).rejects.toThrow(/At least one image/);
    await expect(buildImagesDocx([pngEntry(0, 100)])).rejects.toThrow(/positive numbers/);
  });
});
