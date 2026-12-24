// Image Resizer (Tool #12) — unit tests.
//
// Same DOM note as the compressor tests: the pipeline is tested with
// injected fake DOM deps (wiring + math), the pure dimension helper
// directly. A real-browser check of an actual resize is still owed
// before the UI ships.
import { describe, it, expect } from 'vitest';
import {
  resizeImage,
  resizeImageDetailed,
  computeResizeDimensions,
  IMAGE_RESIZE_PRESETS,
} from '../../tools/imageResizer';
import type { ImageDomDeps, MinimalCanvas } from '../../tools/imageCompressor';

function makeImageFile(size = 1000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'image/jpeg' });
}

function fakeDeps(
  imageWidth: number,
  imageHeight: number,
): {
  deps: ImageDomDeps;
  drawn: Array<{ width: number; height: number }>;
  drawnImg: unknown[];
  fakeImg: HTMLImageElement;
  canvasSize: { width: number; height: number };
} {
  const drawn: Array<{ width: number; height: number }> = [];
  const drawnImg: unknown[] = [];
  const canvasSize = { width: 0, height: 0 };
  // Fake element: a plain size object cast to HTMLImageElement — the
  // fake drawImage ignores the source, so only the size matters here.
  // (The real default resolves a true element; see the module.)
  const fakeImg = {
    naturalWidth: imageWidth,
    naturalHeight: imageHeight,
  } as unknown as HTMLImageElement;
  const deps: ImageDomDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => {
      canvasSize.width = width;
      canvasSize.height = height;
      return {
        width,
        height,
        getContext: () => ({
          drawImage: (img: unknown, _x: number, _y: number, w: number, h: number) => {
            drawnImg.push(img);
            drawn.push({ width: w, height: h });
          },
        }),
        toBlob: (callback: (blob: Blob | null) => void, type?: string) => {
          callback(new Blob([new Uint8Array(500)], { type: type ?? 'image/jpeg' }));
        },
      };
    },
  };
  return { deps, drawn, drawnImg, fakeImg, canvasSize };
}

describe('computeResizeDimensions', () => {
  it('width only keeps aspect: 800x600 -> width 400 = 400x300', () => {
    expect(computeResizeDimensions(800, 600, { width: 400 })).toEqual({ width: 400, height: 300 });
  });

  it('height only keeps aspect: 800x600 -> height 300 = 400x300', () => {
    expect(computeResizeDimensions(800, 600, { height: 300 })).toEqual({ width: 400, height: 300 });
  });

  it('both dims without lock give the exact size (stretch): 800x600 -> 400x400', () => {
    expect(computeResizeDimensions(800, 600, { width: 400, height: 400 })).toEqual({
      width: 400,
      height: 400,
    });
  });

  it('both dims WITH lock fit inside the box: 800x600 -> 400x400 box = 400x300', () => {
    expect(
      computeResizeDimensions(800, 600, { width: 400, height: 400, lockAspectRatio: true }),
    ).toEqual({ width: 400, height: 300 });
  });

  it('lock fits a portrait image by height: 600x800 -> 400x400 box = 300x400', () => {
    expect(
      computeResizeDimensions(600, 800, { width: 400, height: 400, lockAspectRatio: true }),
    ).toEqual({ width: 300, height: 400 });
  });

  it('rejects missing targets and non-positive values', () => {
    expect(() => computeResizeDimensions(800, 600, {})).toThrow(/width, a target height/);
    expect(() => computeResizeDimensions(800, 600, { width: 0 })).toThrow(/between 1 and 8000/);
    expect(() => computeResizeDimensions(800, 600, { height: -10 })).toThrow(/between 1 and 8000/);
    expect(() => computeResizeDimensions(0, 600, { width: 100 })).toThrow(/positive numbers/);
  });

  it('dontEnlarge caps the result at the source size (P1-2)', () => {
    expect(
      computeResizeDimensions(200, 200, { width: 600, height: 600, dontEnlarge: true }),
    ).toEqual({ width: 200, height: 200 });
    expect(
      computeResizeDimensions(200, 200, { width: 600, dontEnlarge: true }),
    ).toEqual({ width: 200, height: 200 });
    expect(
      computeResizeDimensions(800, 600, { width: 1200, height: 1200, lockAspectRatio: true, dontEnlarge: true }),
    ).toEqual({ width: 800, height: 600 });
    // Off by default: the exact-size contract is unchanged.
    expect(computeResizeDimensions(200, 200, { width: 600, height: 600 })).toEqual({
      width: 600,
      height: 600,
    });
    // A downscale is unaffected by the guard.
    expect(
      computeResizeDimensions(800, 600, { width: 400, height: 400, dontEnlarge: true }),
    ).toEqual({ width: 400, height: 400 });
  });
});

/** Fake deps whose encode size depends on canvas area x quality (P1-2 target tests). */
function fakeDepsSized(imageWidth: number, imageHeight: number): ImageDomDeps {
  const fakeImg = {
    naturalWidth: imageWidth,
    naturalHeight: imageHeight,
  } as unknown as HTMLImageElement;
  return {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => ({
      width,
      height,
      getContext: () => ({ drawImage: () => {} }),
      toBlob: (callback: (blob: Blob | null) => void, _type?: string, quality?: number) => {
        const q = typeof quality === 'number' ? quality : 0.9;
        const size = Math.max(1, Math.round((width * height * q) / 100));
        callback(new Blob([new Uint8Array(size)], { type: 'image/jpeg' }));
      },
    }),
  };
}

describe('resizeImageDetailed (P1-2 guards)', () => {
  it('target mode lands just under the target by binary-searching quality', async () => {
    const deps = fakeDepsSized(800, 600);
    // 400x300 at q0.9 = 1080 B; target 1024 B (effective 1004 B).
    const result = await resizeImageDetailed(makeImageFile(100000), {
      width: 400,
      height: 300,
      targetBytes: 1024,
    }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.blob.size).toBeLessThanOrEqual(1004);
    expect(result.blob.size).toBe(990); // best fit: q0.825 at 400x300
    expect(result.width).toBe(400);
    expect(result.height).toBe(300);
    expect(result.attempts).toBe(6); // 1 first + 5 search steps
    expect(result.deliveredOriginal).toBe(false);
  });

  it('target mode reports honestly when the target is unreachable', async () => {
    const deps = fakeDepsSized(800, 600);
    // Even the floor (169x127 at the lowest tried quality, 68 B) is above a 10 B target.
    const result = await resizeImageDetailed(makeImageFile(100000), {
      width: 400,
      height: 300,
      targetBytes: 10,
    }, deps);
    expect(result.targetMet).toBe(false);
    expect(result.blob.size).toBe(68); // smallest attempt delivered
    expect(result.attempts).toBe(21); // 1 first + 4 sizes x 5 search steps
  });

  it('never-bigger guard delivers the original file byte-for-byte', async () => {
    // Fixed 2000 B encodes, source is 1000 B.
    const fakeImg = { naturalWidth: 800, naturalHeight: 600 } as unknown as HTMLImageElement;
    const deps: ImageDomDeps = {
      loadImage: () => Promise.resolve(fakeImg),
      createCanvas: (width: number, height: number): MinimalCanvas => ({
        width,
        height,
        getContext: () => ({ drawImage: () => {} }),
        toBlob: (callback: (blob: Blob | null) => void) => {
          callback(new Blob([new Uint8Array(2000)], { type: 'image/jpeg' }));
        },
      }),
    };
    const file = makeImageFile(1000);
    const result = await resizeImageDetailed(file, {
      width: 400,
      height: 300,
      neverBigger: true,
    }, deps);
    expect(result.deliveredOriginal).toBe(true);
    expect(result.blob).toBe(file);
    expect(result.blob.size).toBe(1000);
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
    // Guard off by default: the bigger re-encode is delivered.
    const plain = await resizeImageDetailed(file, { width: 400, height: 300 }, deps);
    expect(plain.deliveredOriginal).toBe(false);
    expect(plain.blob.size).toBe(2000);
  });

  it('dontEnlarge never upscales the canvas (P1-2)', async () => {
    const deps = fakeDepsSized(200, 200);
    const result = await resizeImageDetailed(makeImageFile(1000), {
      width: 600,
      height: 600,
      lockAspectRatio: true,
      dontEnlarge: true,
    }, deps);
    expect(result.width).toBe(200);
    expect(result.height).toBe(200);
  });

  it('exactDimensions + KB target keeps 300x300 and drops quality instead (Teletalk photo)', async () => {
    const deps = fakeDepsSized(1200, 900);
    // 300x300 encode = 900 x quality bytes; a 100 B target (effective
    // 98 B) needs quality <= ~0.109 — below the old 0.3 floor, which
    // used to step the pixels down to 225x225 and fail the form check.
    const result = await resizeImageDetailed(makeImageFile(100000), {
      width: 300,
      height: 300,
      targetBytes: 100,
      exactDimensions: true,
    }, deps);
    expect(result.width).toBe(300);
    expect(result.height).toBe(300);
    expect(result.targetMet).toBe(true);
    expect(result.blob.size).toBeLessThanOrEqual(98);
    expect(result.quality).toBeLessThan(0.3);
  });

  it('exactDimensions reports honestly and still keeps the pixels when the KB target is unreachable', async () => {
    const deps = fakeDepsSized(1200, 900);
    const result = await resizeImageDetailed(makeImageFile(100000), {
      width: 300,
      height: 80,
      targetBytes: 10,
      exactDimensions: true,
    }, deps);
    expect(result.width).toBe(300);
    expect(result.height).toBe(80);
    expect(result.targetMet).toBe(false);
    expect(result.attempts).toBe(9); // 1 first + 8 quality steps, no dimension steps
  });

  it('exactDimensions overrides lock-aspect, dontEnlarge and neverBigger', async () => {
    const deps = fakeDepsSized(200, 150);
    // Small source, exact 300x300 asked: upscale to the exact pixels
    // and deliver the re-encode even though it is bigger than the file.
    const result = await resizeImageDetailed(makeImageFile(100), {
      width: 300,
      height: 300,
      lockAspectRatio: true,
      dontEnlarge: true,
      neverBigger: true,
      exactDimensions: true,
    }, deps);
    expect(result.width).toBe(300);
    expect(result.height).toBe(300);
    expect(result.deliveredOriginal).toBe(false);
  });

  it('resizeImage still returns just the Blob (other pages rely on it)', async () => {
    const deps = fakeDepsSized(800, 600);
    const blob = await resizeImage(makeImageFile(1000), { width: 400, height: 300 }, deps);
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.size).toBe(1080); // 400x300 at q0.9
  });
});

describe('IMAGE_RESIZE_PRESETS', () => {
  it('has the Teletalk and passport sizes from the spec', () => {
    expect(IMAGE_RESIZE_PRESETS.teletalkPhoto).toEqual({ width: 300, height: 300 });
    expect(IMAGE_RESIZE_PRESETS.teletalkSignature).toEqual({ width: 300, height: 80 });
    expect(IMAGE_RESIZE_PRESETS.passport).toEqual({ width: 600, height: 600 });
  });
});

describe('resizeImage (fake-DOM wiring)', () => {
  it('resizes to the Teletalk photo preset: 800x600 -> 300x300 canvas', async () => {
    const { deps, drawn, canvasSize } = fakeDeps(800, 600);
    const blob = await resizeImage(makeImageFile(), 'teletalkPhoto', deps);
    expect(canvasSize).toEqual({ width: 300, height: 300 });
    expect(drawn).toEqual([{ width: 300, height: 300 }]);
    expect(blob.size).toBe(500);
  });

  it('passes the loaded image element itself through to drawImage (not just its size)', async () => {
    const { deps, drawnImg, fakeImg } = fakeDeps(800, 600);
    await resizeImage(makeImageFile(), 'teletalkPhoto', deps);
    // drawImage needs a real image source; a plain {naturalWidth,
    // naturalHeight} object would throw in a browser (fixed 26 Nov 2026).
    expect(drawnImg).toHaveLength(1);
    expect(drawnImg[0]).toBe(fakeImg);
  });

  it('resizes to the passport preset: 800x600 -> 600x600 canvas', async () => {
    const { deps, canvasSize } = fakeDeps(800, 600);
    await resizeImage(makeImageFile(), 'passport', deps);
    expect(canvasSize).toEqual({ width: 600, height: 600 });
  });

  it('honours aspect lock with explicit options: 800x600 -> 400x400 box = 400x300', async () => {
    const { deps, canvasSize } = fakeDeps(800, 600);
    await resizeImage(makeImageFile(), { width: 400, height: 400, lockAspectRatio: true }, deps);
    expect(canvasSize).toEqual({ width: 400, height: 300 });
  });

  it('rejects a non-image file and an empty target', async () => {
    const { deps } = fakeDeps(800, 600);
    await expect(
      resizeImage(new Blob(['x'], { type: 'text/plain' }), 'passport', deps),
    ).rejects.toThrow(/Expected an image file/);
    await expect(resizeImage(makeImageFile(), {}, deps)).rejects.toThrow(/width, a target height/);
  });
});
