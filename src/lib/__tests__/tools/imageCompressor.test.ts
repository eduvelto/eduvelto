// Image Compressor (Tool #11) — unit tests.
//
// The real canvas path needs a DOM, which the Node test run does not have,
// so the full pipeline is tested with injected fake DOM deps (verifying the
// wiring, the dimension math and the byte accounting), while the pure
// helpers are tested directly. A real-browser check of an actual JPEG
// encode is still owed before the UI ships — see the note in the module.
import { describe, it, expect } from 'vitest';
import {
  compressImage,
  computeTargetDimensions,
  assertImageFile,
  imageTargetQualitySteps,
  imageTargetSizeSteps,
  nextBinaryQuality,
  parseTargetBytes,
  IMAGE_TARGET_PRESETS_KB,
  IMAGE_TARGET_MIN_QUALITY,
  type ImageDomDeps,
  type MinimalCanvas,
} from '../../tools/imageCompressor';

function makeImageFile(size = 1000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'image/jpeg' });
}

interface FakeDraw {
  width: number;
  height: number;
}

/**
 * Fake DOM deps: a pretend 4000x3000 (or given size) image, and a canvas
 * whose toBlob returns a blob of `outBytes` bytes.
 */
function fakeDeps(
  imageWidth: number,
  imageHeight: number,
  outBytes: number,
): {
  deps: ImageDomDeps;
  drawn: FakeDraw[];
  drawnImg: unknown[];
  fakeImg: HTMLImageElement;
  toBlobArgs: Array<{ type?: string; quality?: number }>;
} {
  const drawn: FakeDraw[] = [];
  const drawnImg: unknown[] = [];
  const toBlobArgs: Array<{ type?: string; quality?: number }> = [];
  // Fake element: a plain size object cast to HTMLImageElement — the
  // fake drawImage ignores the source, so only the size matters here.
  // (The real default resolves a true element; see the module.)
  const fakeImg = {
    naturalWidth: imageWidth,
    naturalHeight: imageHeight,
  } as unknown as HTMLImageElement;
  const deps: ImageDomDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => ({
      width,
      height,
      getContext: () => ({
        drawImage: (img: unknown, _x: number, _y: number, w: number, h: number) => {
          drawnImg.push(img);
          drawn.push({ width: w, height: h });
        },
      }),
      toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => {
        toBlobArgs.push({ type, quality });
        callback(new Blob([new Uint8Array(outBytes)], { type: type ?? 'image/jpeg' }));
      },
    }),
  };
  return { deps, drawn, drawnImg, fakeImg, toBlobArgs };
}

describe('computeTargetDimensions', () => {
  it('downscales 4000x3000 to max 1920 -> 1920x1440', () => {
    expect(computeTargetDimensions(4000, 3000, 1920)).toEqual({ width: 1920, height: 1440 });
  });

  it('never upscales: 800x600 at max 1920 stays 800x600', () => {
    expect(computeTargetDimensions(800, 600, 1920)).toEqual({ width: 800, height: 600 });
  });

  it('scales a portrait image by its long side: 600x800 at max 300 -> 225x300', () => {
    expect(computeTargetDimensions(600, 800, 300)).toEqual({ width: 225, height: 300 });
  });

  it('rejects non-positive dimensions', () => {
    expect(() => computeTargetDimensions(0, 600, 1920)).toThrow(/positive numbers/);
    expect(() => computeTargetDimensions(800, 600, 0)).toThrow(/positive number/);
  });
});

describe('assertImageFile', () => {
  it('accepts an image blob and rejects anything else', () => {
    expect(() => assertImageFile(makeImageFile())).not.toThrow();
    expect(() => assertImageFile(new Blob(['x'], { type: 'text/plain' }))).toThrow(
      /Expected an image file/,
    );
    expect(() => assertImageFile(new Blob([], { type: 'image/jpeg' }))).toThrow(/empty or missing/);
  });
});

describe('compressImage (fake-DOM wiring)', () => {
  it('downscales, exports at the requested quality, and reports real byte counts', async () => {
    const { deps, drawn, toBlobArgs } = fakeDeps(4000, 3000, 400);
    const result = await compressImage(makeImageFile(1000), { maxDimension: 1920, quality: 0.8 }, deps);
    expect(result.width).toBe(1920);
    expect(result.height).toBe(1440);
    expect(drawn).toEqual([{ width: 1920, height: 1440 }]);
    expect(toBlobArgs).toEqual([{ type: 'image/jpeg', quality: 0.8 }]);
    expect(result.originalBytes).toBe(1000);
    expect(result.newBytes).toBe(400);
    // (1000 - 400) / 1000 * 100 = 60% saved.
    expect(result.savedPercent).toBe(60);
    expect(result.blob.size).toBe(400);
  });

  it('passes the loaded image element itself through to drawImage (not just its size)', async () => {
    const { deps, drawnImg, fakeImg } = fakeDeps(800, 600, 500);
    await compressImage(makeImageFile(1000), {}, deps);
    // drawImage needs a real image source; a plain {naturalWidth,
    // naturalHeight} object would throw in a browser (fixed 26 Nov 2026).
    expect(drawnImg).toHaveLength(1);
    expect(drawnImg[0]).toBe(fakeImg);
  });

  it('reports 0% saved when the output is not smaller', async () => {
    const { deps } = fakeDeps(800, 600, 1500);
    const result = await compressImage(makeImageFile(1000), {}, deps);
    expect(result.newBytes).toBe(1500);
    expect(result.savedPercent).toBe(0);
  });

  it('uses the defaults (max 1920, quality 0.8, JPEG) when no options are given', async () => {
    const { deps, toBlobArgs } = fakeDeps(800, 600, 500);
    const result = await compressImage(makeImageFile(1000), {}, deps);
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
    expect(toBlobArgs).toEqual([{ type: 'image/jpeg', quality: 0.8 }]);
  });

  it('rejects a non-image file, a bad quality and a bad max dimension', async () => {
    const { deps } = fakeDeps(800, 600, 500);
    await expect(
      compressImage(new Blob(['x'], { type: 'text/plain' }), {}, deps),
    ).rejects.toThrow(/Expected an image file/);
    await expect(compressImage(makeImageFile(), { quality: 0 }, deps)).rejects.toThrow(/quality/);
    await expect(compressImage(makeImageFile(), { quality: 1.5 }, deps)).rejects.toThrow(/quality/);
    await expect(compressImage(makeImageFile(), { maxDimension: 0 }, deps)).rejects.toThrow(
      /maxDimension/,
    );
    await expect(
      compressImage(makeImageFile(), { outputType: 'image/gif' as 'image/jpeg' }, deps),
    ).rejects.toThrow(/outputType/);
  });
});

/**
 * Fake DOM deps whose output size depends on the encode quality and
 * the canvas size — the shape real JPEG encoding has (higher quality
 * and more pixels cost more bytes). Size = quality * w * h / 1000.
 */
function fakeDepsSized(
  imageWidth: number,
  imageHeight: number,
  sizeFn: (quality: number, width: number, height: number) => number = (q, w, h) =>
    Math.round((q * w * h) / 1000),
): {
  deps: ImageDomDeps;
  toBlobArgs: Array<{ type?: string; quality?: number }>;
} {
  const toBlobArgs: Array<{ type?: string; quality?: number }> = [];
  let canvasW = 0;
  let canvasH = 0;
  const fakeImg = {
    naturalWidth: imageWidth,
    naturalHeight: imageHeight,
  } as unknown as HTMLImageElement;
  const deps: ImageDomDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => {
      canvasW = width;
      canvasH = height;
      return {
        width,
        height,
        getContext: () => ({
          drawImage: () => {},
        }),
        toBlob: (callback: (blob: Blob | null) => void, type?: string, quality?: number) => {
          toBlobArgs.push({ type, quality });
          callback(
            new Blob([new Uint8Array(sizeFn(quality ?? 0.8, canvasW, canvasH))], {
              type: type ?? 'image/jpeg',
            }),
          );
        },
      };
    },
  };
  return { deps, toBlobArgs };
}

describe('imageTargetQualitySteps', () => {
  it('starts at the requested quality, then steps down in fine steps, max 6', () => {
    expect(imageTargetQualitySteps(0.95)).toEqual([0.95, 0.9, 0.85, 0.8, 0.7, 0.6]);
    expect(imageTargetQualitySteps(0.8)).toEqual([0.8, 0.7, 0.6, 0.5, 0.4, 0.3]);
    expect(imageTargetQualitySteps(0.5)).toEqual([0.5, 0.4, 0.3, 0.2, 0.1]);
    expect(imageTargetQualitySteps(0.1)).toEqual([0.1]);
  });
});

describe('exact-KB pure target logic (16 Dec 2026)', () => {
  it('offers the 20/50/100/200 KB presets forms ask for', () => {
    expect([...IMAGE_TARGET_PRESETS_KB]).toEqual([20, 50, 100, 200]);
    expect(IMAGE_TARGET_MIN_QUALITY).toBe(0.3);
  });

  it('parses typed custom targets and rejects invalid ones', () => {
    expect(parseTargetBytes('20', 'KB')).toBe(20 * 1024);
    expect(parseTargetBytes(50, 'KB')).toBe(50 * 1024);
    expect(parseTargetBytes(' 100 ', 'KB')).toBe(100 * 1024);
    expect(parseTargetBytes('1.5', 'MB')).toBe(Math.floor(1.5 * 1024 * 1024));
    expect(parseTargetBytes('', 'KB')).toBeNull();
    expect(parseTargetBytes('abc', 'KB')).toBeNull();
    expect(parseTargetBytes('0', 'KB')).toBeNull();
    expect(parseTargetBytes(-5, 'KB')).toBeNull();
    expect(parseTargetBytes(Number.NaN, 'MB')).toBeNull();
  });

  it('size steps go deep enough for 20 KB and stop at form-photo size', () => {
    const steps = imageTargetSizeSteps(1920, 1440);
    expect(steps[0]).toEqual({ width: 1920, height: 1440 });
    expect(steps[1]).toEqual({ width: 1440, height: 1080 });
    expect(steps[2]).toEqual({ width: 1200, height: 900 });
    // Deep steps the old 0.5x floor never reached:
    expect(steps).toContainEqual({ width: 480, height: 360 });
    expect(steps).toContainEqual({ width: 240, height: 180 });
    expect(steps[steps.length - 1]).toEqual({ width: 77, height: 58 });
    // Strictly shrinking, aspect preserved within rounding:
    for (let i = 1; i < steps.length; i += 1) {
      expect(steps[i].width).toBeLessThan(steps[i - 1].width);
    }
  });

  it('size steps dedupe and stop early for tiny images', () => {
    expect(imageTargetSizeSteps(60, 40)).toEqual([{ width: 60, height: 40 }]);
    expect(imageTargetSizeSteps(100, 80)).toEqual([
      { width: 100, height: 80 },
      { width: 75, height: 60 },
    ]);
    expect(() => imageTargetSizeSteps(0, 40)).toThrow(/positive numbers/);
  });

  it('binary-search midpoint rounds to 2 decimals between the bounds', () => {
    expect(nextBinaryQuality(0.3, 0.95)).toBe(0.63);
    expect(nextBinaryQuality(0.63, 0.95)).toBe(0.79);
    expect(nextBinaryQuality(0.3, 0.63)).toBe(0.47);
    expect(nextBinaryQuality(0.69, 0.71)).toBe(0.7);
  });
});

describe('compressImage target-size mode', () => {
  it('hits the target at the best quality that fits (1920x1440, target 2000 B)', async () => {
    const { deps, toBlobArgs } = fakeDepsSized(4000, 3000);
    // Probes q0.95 (2627, too big) then q0.3 (829, fits), then the
    // binary search converges on q0.70 (1935 B) — just under the
    // effective target (2000 - 40 margin = 1960).
    const result = await compressImage(makeImageFile(5000), { targetBytes: 2000 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.targetBytes).toBe(2000);
    expect(result.newBytes).toBe(1935);
    expect(result.newBytes).toBeLessThanOrEqual(2000);
    expect(result.qualityUsed).toBe(0.7);
    expect(result.attempts).toBe(8);
    expect(toBlobArgs.map((a) => a.quality)).toEqual([0.95, 0.3, 0.63, 0.79, 0.71, 0.67, 0.69, 0.7]);
  });

  it('a generous target fits at top quality in a single encode', async () => {
    const { deps, toBlobArgs } = fakeDepsSized(4000, 3000);
    // q0.95 at 1920x1440 is 2627 B, under the 3000 B target.
    const result = await compressImage(makeImageFile(5000), { targetBytes: 3000 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(2627);
    expect(result.qualityUsed).toBe(0.95);
    expect(result.attempts).toBe(1);
    expect(toBlobArgs.map((a) => a.quality)).toEqual([0.95]);
  });

  it('steps dimensions down when no quality fits at the current size (target 800 B)', async () => {
    const { deps, toBlobArgs } = fakeDepsSized(4000, 3000);
    // Even q0.3 at 1920x1440 is 829 > 784 (effective target); the
    // 0.75x step (1440x1080) binary-searches to q0.50 with 778.
    const result = await compressImage(makeImageFile(5000), { targetBytes: 800 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(778);
    expect(result.width).toBe(1440);
    expect(result.height).toBe(1080);
    expect(result.qualityUsed).toBe(0.5);
    expect(result.attempts).toBe(10);
    expect(toBlobArgs.map((a) => a.quality)).toEqual([
      0.95, 0.3, 0.3, 0.95, 0.63, 0.47, 0.55, 0.51, 0.49, 0.5,
    ]);
  });

  it('uses the 0.625x step when it is the size that fits (target 400 B)', async () => {
    const { deps } = fakeDepsSized(4000, 3000);
    // 1440x1080 bottoms out at 467 (q0.3) > 392; the 0.625x step
    // (1200x900) fits at q0.36 with 389.
    const result = await compressImage(makeImageFile(5000), { targetBytes: 400 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(389);
    expect(result.width).toBe(1200);
    expect(result.height).toBe(900);
    expect(result.qualityUsed).toBe(0.36);
    expect(result.attempts).toBe(11);
  });

  it('steps dimensions from the CURRENT size, not maxDimension (small image, target 150 B)', async () => {
    // 900x600 image: the old 0.75x step was computed from maxDimension
    // 1920, so it re-encoded the SAME 900x600 and never fit (69 KB in
    // the report). The new step is 675x450 and fits at q0.48.
    const { deps } = fakeDepsSized(900, 600);
    const result = await compressImage(makeImageFile(1000), { targetBytes: 150 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(146);
    expect(result.width).toBe(675);
    expect(result.height).toBe(450);
    expect(result.qualityUsed).toBe(0.48);
    expect(result.attempts).toBe(10);
  });

  it('deep downscale reaches a tight target the old 0.5x floor missed (target 100 B)', async () => {
    const { deps } = fakeDepsSized(4000, 3000);
    // The old search stopped at 960x720 (221 B, target missed). The
    // deep steps reach 614x461, where q0.34 gives 96 B.
    const result = await compressImage(makeImageFile(5000), { targetBytes: 100 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(96);
    expect(result.width).toBe(614);
    expect(result.height).toBe(461);
    expect(result.qualityUsed).toBe(0.34);
    expect(result.attempts).toBe(14);
  });

  it('hits a 20 KB target on a large photo, landing just under it', async () => {
    // Denser fake encoder (size = q*w*h/10): a 4000x3000 photo
    // whose 1920px q0.3 encode alone is ~83 KB.
    const { deps } = fakeDepsSized(4000, 3000, (q, w, h) => Math.round((q * w * h) / 10));
    const target = parseTargetBytes('20', 'KB');
    expect(target).toBe(20480);
    const result = await compressImage(makeImageFile(500000), { targetBytes: target }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBeLessThanOrEqual(20480);
    // Just under, not a tiny fraction of the target:
    expect(result.newBytes).toBeGreaterThan(19000);
    expect(result.width).toBe(768);
    expect(result.height).toBe(576);
    expect(result.qualityUsed).toBe(0.45);
    expect(result.attempts).toBe(13);
  });

  it('PNG downscales step by step until it fits (quality does not apply)', async () => {
    const { deps } = fakeDepsSized(4000, 3000, (_q, w, h) => Math.round((w * h) / 100));
    const result = await compressImage(
      makeImageFile(50000),
      { targetBytes: 2000, outputType: 'image/png' },
      deps,
    );
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(1728);
    expect(result.width).toBe(480);
    expect(result.height).toBe(360);
    expect(result.qualityUsed).toBeNull();
    expect(result.attempts).toBe(7);
  });

  it('reports targetMet false and delivers the smallest attempt when unreachable', async () => {
    // Encoder with a 500 B floor: no size can reach 400 B.
    const { deps } = fakeDepsSized(4000, 3000, (q, w, h) => 500 + Math.round((q * w * h) / 1000));
    const result = await compressImage(makeImageFile(5000), { targetBytes: 400 }, deps);
    expect(result.targetMet).toBe(false);
    expect(result.newBytes).toBe(501);
    expect(result.width).toBe(77);
    expect(result.height).toBe(58);
    expect(result.attempts).toBe(16);
  });

  it('delivers the original untouched when it already fits the target', async () => {
    const { deps, toBlobArgs } = fakeDepsSized(800, 600);
    const file = makeImageFile(1000);
    const result = await compressImage(file, { targetBytes: 2000 }, deps);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(1000);
    expect(result.blob).toBe(file);
    expect(result.attempts).toBe(0);
    expect(result.qualityUsed).toBeNull();
    expect(toBlobArgs).toEqual([]);
  });

  it('delivers the original when every attempt would make it bigger', async () => {
    const { deps } = fakeDepsSized(800, 600, () => 99999);
    const file = makeImageFile(1000);
    const result = await compressImage(file, { targetBytes: 500 }, deps);
    expect(result.targetMet).toBe(false);
    expect(result.newBytes).toBe(1000);
    expect(result.blob).toBe(file);
    expect(result.savedPercent).toBe(0);
  });
});
