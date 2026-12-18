// Phase2 slice B (18 Dec 2026) — image-tool gap fixes:
// DPI on EXIF-first JPEGs, exact-box signature, exact-size merge,
// increase-target validation. Pure logic + fake-DOM wiring.
import { describe, it, expect } from 'vitest';
import { readJpegDpi, setJpegDpi, readJpegPixelSize } from '../../tools/imageCanvas';
import { printSizeAtDpi, readPixelSize, verifyDpiWritten, readDpi, setDpi } from '../../tools/imageDpi';
import { computeSignaturePadLayout, renderSignatureExactBox } from '../../tools/resizeSignature';
import { computeExactMergeLayout, containRect, renderMergedPhotoSignature, MERGE_EXACT_PRESETS } from '../../tools/mergePhotoSignature';
import { assessIncreaseResult, validateIncreaseTargetKb, MAX_INCREASE_TARGET_KB } from '../../tools/increaseImageSize';

/** EXIF-first JPEG (no JFIF): SOI + APP1 Exif (72 DPI) + SOF0 1200x1800. */
function makeExifJpeg(dpi = 72, unit = 2): Uint8Array {
  const tiff = new Uint8Array(66);
  const dv = new DataView(tiff.buffer);
  tiff.set([0x49, 0x49], 0); // II little-endian
  dv.setUint16(2, 42, true);
  dv.setUint32(4, 8, true); // IFD0 at offset 8
  dv.setUint16(8, 3, true); // 3 entries
  const entry = (i: number, tag: number, type: number, value: number) => {
    const off = 10 + i * 12;
    dv.setUint16(off, tag, true);
    dv.setUint16(off + 2, type, true);
    dv.setUint32(off + 4, 1, true);
    dv.setUint32(off + 8, value, true);
  };
  entry(0, 0x011a, 5, 50); // XResolution -> rational at 50
  entry(1, 0x011b, 5, 58); // YResolution -> rational at 58
  entry(2, 0x0128, 3, unit); // ResolutionUnit
  dv.setUint32(46, 0, true); // next IFD
  dv.setUint32(50, dpi, true); dv.setUint32(54, 1, true);
  dv.setUint32(58, dpi, true); dv.setUint32(62, 1, true);
  const app1Len = 6 + tiff.length + 2;
  const sof = [0xff, 0xc0, 0x00, 0x11, 0x08, 0x07, 0x08, 0x04, 0xb0, 0x03, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1];
  // SOF height 0x0708=1800, width 0x04b0=1200
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe1, (app1Len >> 8) & 0xff, app1Len & 0xff,
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00,
    ...tiff,
    ...sof,
    0xff, 0xd9,
  ]);
}

describe('DPI: EXIF-first JPEGs (phone photos)', () => {
  it('reads DPI from EXIF when there is no JFIF header', () => {
    expect(readJpegDpi(makeExifJpeg(72))).toBe(72);
    expect(readDpi(makeExifJpeg(300))).toBe(300);
  });
  it('converts EXIF per-cm resolution to DPI', () => {
    // 118 per cm * 2.54 = 299.72 -> 300
    expect(readJpegDpi(makeExifJpeg(118, 3))).toBe(300);
  });
  it('setDpi inserts JFIF and rewrites EXIF instead of failing', () => {
    const out = setJpegDpi(makeExifJpeg(72), 300);
    expect(out.length).toBe(makeExifJpeg(72).length + 18);
    expect(readJpegDpi(out)).toBe(300);
    expect(verifyDpiWritten(out, 300)).toBe(true);
    // EXIF rational was rewritten too (30000/100), not left at 72.
    const text = Array.from(out);
    expect(text).toContain(0x45); // 'E' of Exif still present
    // Re-reading with JFIF removed would still see 300 via EXIF:
    const noJfif = new Uint8Array([...out.subarray(0, 2), ...out.subarray(20)]);
    expect(readJpegDpi(noJfif)).toBe(300);
  });
  it('reads pixel size from SOF and via the dispatch layer', () => {
    expect(readJpegPixelSize(makeExifJpeg())).toEqual({ width: 1200, height: 1800 });
    expect(readPixelSize(makeExifJpeg())).toEqual({ width: 1200, height: 1800 });
    expect(readPixelSize(new Uint8Array([1, 2, 3]))).toBeNull();
  });
  it('setDpi round-trips through the dispatch layer on EXIF JPEGs', () => {
    expect(readDpi(setDpi(makeExifJpeg(72), 150))).toBe(150);
  });
});

describe('printSizeAtDpi / verifyDpiWritten', () => {
  it('1200x1800 at 300 DPI = 4x6 in = 10.16x15.24 cm', () => {
    expect(printSizeAtDpi(1200, 1800, 300)).toEqual({ widthIn: 4, heightIn: 6, widthCm: 10.16, heightCm: 15.24 });
  });
  it('rejects bad pixel sizes and DPI', () => {
    expect(() => printSizeAtDpi(0, 100, 300)).toThrow(/above 0/);
    expect(() => printSizeAtDpi(100, 100, 0)).toThrow(/between 1 and 10000/);
  });
});

describe('signature exact box (padded, never stretched)', () => {
  it('800x400 into 300x80 draws 160x80 centred at x=70', () => {
    const layout = computeSignaturePadLayout(800, 400, 300, 80);
    expect(layout.canvas).toEqual({ width: 300, height: 80 });
    expect(layout.draw).toEqual({ x: 70, y: 0, w: 160, h: 80 });
  });
  it('a tall signature still gives the exact preset canvas', () => {
    const layout = computeSignaturePadLayout(200, 800, 709, 236);
    expect(layout.canvas).toEqual({ width: 709, height: 236 });
    expect(layout.draw.h).toBe(236);
    expect(layout.draw.w).toBe(59);
  });
  it('render uses the exact canvas and white padding for JPG', async () => {
    const drawn: number[][] = [];
    let filled = false;
    const result = await renderSignatureExactBox(
      new Blob([new Uint8Array(4)], { type: 'image/jpeg' }), 300, 80, 'image/jpeg', 0.92,
      {
        loadImage: () => Promise.resolve({ naturalWidth: 800, naturalHeight: 400 } as unknown as HTMLImageElement),
        createCanvas: (width, height) => ({
          width, height,
          getContext: () => ({
            drawImage: (_i: unknown, x: number, y: number, w: number, h: number) => { drawn.push([x, y, w, h]); },
            fillRect: () => { filled = true; },
          }),
          toBlob: (cb: (b: Blob | null) => void) => cb(new Blob([new Uint8Array(3)])),
        }),
      },
    );
    expect(result.width).toBe(300);
    expect(result.height).toBe(80);
    expect(drawn).toEqual([[70, 0, 160, 80]]);
    expect(filled).toBe(true);
  });
});

describe('merge exact output size', () => {
  it('presets are 300x380 and 600x760', () => {
    expect(MERGE_EXACT_PRESETS.photo300sig80).toEqual({ width: 300, height: 380 });
    expect(MERGE_EXACT_PRESETS.photo600sig160).toEqual({ width: 600, height: 760 });
  });
  it('below into 300x380: photo area 300x300, signature strip 300x80', () => {
    const layout = computeExactMergeLayout(600, 800, 300, 80, 300, 380, 'below', 50);
    expect(layout.canvas).toEqual({ width: 300, height: 380 });
    expect(layout.photo).toEqual({ x: 38, y: 0, w: 225, h: 300 });
    expect(layout.signature).toEqual({ x: 0, y: 300, w: 300, h: 80 });
  });
  it('overlay into an exact canvas keeps the canvas exact', () => {
    const layout = computeExactMergeLayout(600, 800, 300, 80, 300, 300, 'overlay-bottom-right', 50);
    expect(layout.canvas).toEqual({ width: 300, height: 300 });
    expect(layout.photo).toEqual({ x: 38, y: 0, w: 225, h: 300 });
    expect(layout.signature.w).toBe(150);
    expect(layout.signature.x + layout.signature.w).toBeLessThanOrEqual(300);
    expect(layout.signature.y + layout.signature.h).toBeLessThanOrEqual(300);
  });
  it('rejects out-of-range exact sizes', () => {
    expect(() => computeExactMergeLayout(600, 800, 300, 80, 5, 380)).toThrow(/between 10 and 4000/);
    expect(() => computeExactMergeLayout(600, 800, 300, 80, 300.5, 380)).toThrow(/between 10 and 4000/);
  });
  it('containRect centres and keeps aspect', () => {
    expect(containRect(100, 100, { x: 0, y: 0, w: 300, h: 80 })).toEqual({ x: 110, y: 0, w: 80, h: 80 });
  });
  it('render honours exact output dimensions', async () => {
    const sizes: number[][] = [];
    const queue = [{ w: 600, h: 800 }, { w: 300, h: 80 }];
    let i = 0;
    const result = await renderMergedPhotoSignature(
      new Blob([new Uint8Array(4)]), new Blob([new Uint8Array(4)]),
      { arrangement: 'below', outputWidth: 300, outputHeight: 380 },
      {
        loadImage: () => { const s = queue[i++]; return Promise.resolve({ naturalWidth: s.w, naturalHeight: s.h } as unknown as HTMLImageElement); },
        createCanvas: (width, height) => {
          sizes.push([width, height]);
          return {
            width, height,
            getContext: () => ({ drawImage: () => {}, fillRect: () => {} }),
            toBlob: (cb: (b: Blob | null) => void) => cb(new Blob([new Uint8Array(3)])),
          };
        },
      },
    );
    expect(sizes).toEqual([[300, 380]]);
    expect(result.width).toBe(300);
    expect(result.height).toBe(380);
  });
});

describe('increase target validation + assessment', () => {
  it('accepts sane targets, rejects zero/negative/huge/NaN', () => {
    expect(validateIncreaseTargetKb(200)).toBe(200);
    expect(validateIncreaseTargetKb(MAX_INCREASE_TARGET_KB)).toBe(MAX_INCREASE_TARGET_KB);
    expect(validateIncreaseTargetKb(0)).toBeNull();
    expect(validateIncreaseTargetKb(-5)).toBeNull();
    expect(validateIncreaseTargetKb(999999)).toBeNull();
    expect(validateIncreaseTargetKb(Number.NaN)).toBeNull();
  });
  it('assesses actual vs target honestly', () => {
    expect(assessIncreaseResult(100 * 1024, 100)).toEqual({ reached: true, percentOfTarget: 100, closeToTarget: true });
    expect(assessIncreaseResult(90 * 1024, 100)).toEqual({ reached: false, percentOfTarget: 90, closeToTarget: false });
    expect(assessIncreaseResult(150 * 1024, 100).closeToTarget).toBe(false);
  });
});
