// Depth-8 image slice B — regression tests for proven gaps (17 Dec 2026).
import { describe, it, expect } from 'vitest';
import { computeCollageLayout, coverCropRect } from '../../tools/photoCollage';
import { censorImage } from '../../tools/censorPhoto';
import { computeSubjectRect, renderBlurredBackground } from '../../tools/blurBackground';
import { circleCropImage } from '../../tools/imageCircleCrop';
import { applyRoundedCorners, radiusPxFor, roundedOutputName } from '../../tools/imageRoundCorners';
import { padImage } from '../../tools/imagePadNoCrop';
import { buildIco, faviconCropRect, memeFontSize, memeMaxChars, wrapMemeText } from '../../tools/faviconMeme';
import { fitTitle, ogContrastRatio, wrapTextLines, type MeasureFn } from '../../tools/ogImageMaker';

const imgFile = () => new Blob([new Uint8Array(100)], { type: 'image/png' });

/** Minimal real PNG header: signature + IHDR with the given size. */
function pngBytes(size: number): ArrayBuffer {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const v = new DataView(b.buffer);
  v.setUint32(8, 13);
  b.set([0x49, 0x48, 0x44, 0x52], 12); // IHDR
  v.setUint32(16, size);
  v.setUint32(20, size);
  return b.buffer;
}

describe('photoCollage', () => {
  it('rejects a gap so large the cells would be negative', () => {
    expect(() => computeCollageLayout(6, 'sideBySide', 300, 100, 60)).toThrow(/gap/i);
    expect(() => computeCollageLayout(3, 'bigPlus2', 100, 100, 40)).toThrow(/gap/i);
  });
  it('coverCropRect centre-crops instead of overflowing the cell', () => {
    // 1000x500 photo into a 485x485 cell: crop width to 500, centred.
    expect(coverCropRect(1000, 500, 485, 485)).toEqual({ x: 250, y: 0, w: 500, h: 500 });
    // 500x1000 into 485x485: crop height to 500.
    expect(coverCropRect(500, 1000, 485, 485)).toEqual({ x: 0, y: 250, w: 500, h: 500 });
    expect(() => coverCropRect(0, 100, 10, 10)).toThrow();
  });
});

describe('censorPhoto', () => {
  it('rejects an unknown output format instead of silently exporting PNG', async () => {
    await expect(
      censorImage(imgFile(), { region: { x: 0, y: 0, w: 0.5, h: 0.5 }, mode: 'pixelate', format: 'image/gif' as never }),
    ).rejects.toThrow(/format/i);
  });
});

describe('blurBackground', () => {
  it('subject rect never spills past the image edge after rounding', () => {
    const r = computeSubjectRect(3, 3, { x: 0.99, y: 0.99, w: 0.01, h: 0.01 });
    expect(r.x + r.w).toBeLessThanOrEqual(3);
    expect(r.y + r.h).toBeLessThanOrEqual(3);
    expect(r.w).toBeGreaterThanOrEqual(1);
  });
  it('rejects a non-image file before decoding', async () => {
    await expect(
      renderBlurredBackground(new Blob(['x'], { type: 'text/plain' }), { subject: { x: 0, y: 0, w: 0.5, h: 0.5 } }),
    ).rejects.toThrow(/image file/i);
  });
  it('blurred layer is drawn expanded past the edges (no transparent fringe)', async () => {
    const draws: unknown[][] = [];
    const ctx = { drawImage: (...a: unknown[]) => draws.push(a), filter: '' };
    await renderBlurredBackground(
      imgFile(),
      { subject: { x: 0.25, y: 0.2, w: 0.5, h: 0.6 }, blurPx: 15 },
      {
        loadImage: () => Promise.resolve({ naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement),
        createCanvas: (width: number, height: number) => ({
          width, height, getContext: () => ctx,
          toBlob: (cb: (b: Blob | null) => void, type?: string) => cb(new Blob(['x'], { type })),
        }),
      },
    );
    // First draw covers beyond all four edges by the blur radius.
    expect(draws[0].slice(1)).toEqual([-15, -15, 830, 630]);
  });
});

describe('imageCircleCrop', () => {
  it('rejects bad quality and unknown square format', async () => {
    const crop = { x: 0, y: 0, w: 1, h: 1 };
    await expect(circleCropImage(imgFile(), { crop, mode: 'circle', quality: 2 })).rejects.toThrow(/quality/i);
    await expect(
      circleCropImage(imgFile(), { crop, mode: 'square', format: 'image/gif' as never }),
    ).rejects.toThrow(/format/i);
  });
});

describe('imageRoundCorners', () => {
  it('rejects NaN radius / fractional size instead of silently doing nothing', () => {
    const data = new Uint8ClampedArray(4 * 4 * 4).fill(255);
    expect(() => applyRoundedCorners(data, 4, 4, Number.NaN)).toThrow(/radius/i);
    expect(() => radiusPxFor(Number.NaN, 'px', 100, 100)).toThrow();
  });
  it('output name survives dotfiles and trailing dots', () => {
    expect(roundedOutputName('.png', 'png')).toBe('image-rounded.png');
    expect(roundedOutputName('photo.', 'webp')).toBe('photo-rounded.webp');
    expect(roundedOutputName('my.photo.jpg', 'png')).toBe('my.photo-rounded.png');
  });
});

describe('imagePadNoCrop', () => {
  it('rejects unknown format and invalid custom colour', async () => {
    await expect(
      padImage(imgFile(), { aspect: '1:1', style: 'white', format: 'image/gif' as never }),
    ).rejects.toThrow(/format/i);
    await expect(
      padImage(imgFile(), { aspect: '1:1', style: 'custom', customColor: 'not-a-colour' }),
    ).rejects.toThrow(/colour|color/i);
  });
});

describe('faviconMeme', () => {
  it('buildIco rejects non-PNG bytes and PNGs whose size disagrees', () => {
    expect(() => buildIco([{ size: 16, png: new Uint8Array([1, 2, 3, 4]).buffer }])).toThrow(/PNG/);
    expect(() => buildIco([{ size: 32, png: pngBytes(16) }])).toThrow(/32/);
    expect(buildIco([{ size: 16, png: pngBytes(16) }]).type).toBe('image/x-icon');
  });
  it('faviconCropRect centre-crops a wide image to a square (no stretch)', () => {
    expect(faviconCropRect(800, 400)).toEqual({ x: 200, y: 0, w: 400, h: 400 });
    expect(faviconCropRect(400, 800)).toEqual({ x: 0, y: 200, w: 400, h: 400 });
  });
  it('meme text fits tiny images: font and chars shrink with the image', () => {
    expect(memeFontSize(50)).toBeLessThan(20);
    // Estimated line width (chars x 0.55em) must not exceed the image.
    expect(memeMaxChars(50) * memeFontSize(50) * 0.55).toBeLessThanOrEqual(50);
    expect(memeMaxChars(1000)).toBeGreaterThan(10);
  });
  it('wrapMemeText does not split a Bangla conjunct cluster', () => {
    // ক্ষ = ক + ্ + ষ is one grapheme cluster; splitting every 4
    // UTF-16 units would tear it. Lines must keep clusters whole.
    const lines = wrapMemeText('ক্ষক্ষক্ষক্ষক্ষ', 4);
    for (const line of lines) {
      expect(line.startsWith('্')).toBe(false);
      expect(line.endsWith('্')).toBe(false);
    }
    expect(lines.join('')).toBe('ক্ষক্ষক্ষক্ষক্ষ');
  });
});

describe('ogImageMaker', () => {
  const measure: MeasureFn = (text, fontSize) => text.length * fontSize * 0.5;
  it('a title naturally ending in … is not treated as truncated', () => {
    const fitted = fitTitle('Wait for it…', 2000, measure, 96, 36, 4);
    expect(fitted.fontSize).toBe(96);
    expect(fitted.truncated).toBe(false);
    expect(fitted.lines).toEqual(['Wait for it…']);
  });
  it('wrapTextLines validates its inputs', () => {
    expect(() => wrapTextLines('hello', 100, measure, 40, 0)).toThrow();
    expect(() => wrapTextLines('hello', -5, measure, 40, 2)).toThrow();
  });
  it('ogContrastRatio: white on Eduvelto green is readable, same colour is 1', () => {
    expect(ogContrastRatio('#ffffff', '#0a3d2c')).toBeGreaterThan(7);
    expect(ogContrastRatio('#0a3d2c', '#0a3d2c')).toBeCloseTo(1);
    expect(ogContrastRatio('nope', '#ffffff')).toBeNull();
  });
});
