// Censor Photo — unit tests (pi7 image-tools build, 5 Dec 2026).
//
// Validation helpers are tested directly; the canvas pipeline is
// tested with injected fake DOM deps. The pixelate path proves the
// region's pixels are actually block-filled (via the shared
// pixelateImageData); the blur path proves the region is drawn through
// a blur filter. A real-browser check is still owed before the UI ships.
import { describe, it, expect } from 'vitest';
import {
  censorImage,
  validateBlurPx,
  validatePixelBlockPx,
  type CensorCanvas,
  type CensorCanvasDeps,
} from '../../tools/censorPhoto';

function makeImageFile(size = 1000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'image/jpeg' });
}

interface FakeCtx {
  drawnFull: boolean;
  putData: Array<{ x: number; y: number; data: Uint8ClampedArray }>;
  filters: string[];
  drawnRegion: Array<{ x: number; y: number }>;
}

function fakeDeps(
  imageWidth: number,
  imageHeight: number,
): { deps: CensorCanvasDeps; ctx: FakeCtx; canvasSizes: Array<{ width: number; height: number }> } {
  const ctx: FakeCtx = { drawnFull: false, putData: [], filters: [], drawnRegion: [] };
  const canvasSizes: Array<{ width: number; height: number }> = [];
  const fakeImg = { naturalWidth: imageWidth, naturalHeight: imageHeight } as unknown as HTMLImageElement;
  // Region pixels: a 4x4 grid where each pixel's red channel is its
  // index, so a block-fill is detectable after pixelation.
  const regionData = new Uint8ClampedArray(4 * 4 * 4);
  for (let i = 0; i < 16; i += 1) {
    regionData[i * 4] = i;
    regionData[i * 4 + 1] = 0;
    regionData[i * 4 + 2] = 0;
    regionData[i * 4 + 3] = 255;
  }
  const fullCtx = {
    save: () => {},
    restore: () => {},
    fillStyle: '',
    fillRect: () => {},
    beginPath: () => {},
    rect: () => {},
    clip: () => {},
    set filter(v: string) {
      ctx.filters.push(v);
    },
    get filter() {
      return '';
    },
    drawImage: (...args: unknown[]) => {
      if (args.length === 5) {
        // Full draw: drawImage(img, 0, 0, width, height)
        ctx.drawnFull = true;
      } else if (args.length === 9) {
        // Region copy: drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
      } else if (args.length === 3) {
        // Blurred region draw onto the main canvas: drawImage(canvas, x, y)
        ctx.drawnRegion.push({ x: args[1] as number, y: args[2] as number });
      }
    },
    getImageData: (_x: number, _y: number, w: number, h: number) => ({
      data: w === 4 && h === 4 ? regionData : new Uint8ClampedArray(w * h * 4),
      width: w,
      height: h,
    }),
    putImageData: (imageData: { data: Uint8ClampedArray }, x: number, y: number) => {
      ctx.putData.push({ x, y, data: imageData.data });
    },
  };
  const deps: CensorCanvasDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): CensorCanvas => {
      canvasSizes.push({ width, height });
      return {
        width,
        height,
        getContext: () => fullCtx as unknown as CanvasRenderingContext2D,
        toBlob: (callback: (blob: Blob | null) => void, type?: string) => {
          callback(new Blob([new Uint8Array(500)], { type: type ?? 'image/jpeg' }));
        },
      };
    },
  };
  return { deps, ctx, canvasSizes };
}

describe('validatePixelBlockPx', () => {
  it('accepts 8–40', () => {
    expect(validatePixelBlockPx(8)).toBe(8);
    expect(validatePixelBlockPx(40)).toBe(40);
  });

  it('rejects below 8 and above 40', () => {
    expect(() => validatePixelBlockPx(7)).toThrow(/8 to 40/);
    expect(() => validatePixelBlockPx(41)).toThrow(/8 to 40/);
  });
});

describe('validateBlurPx', () => {
  it('accepts 5–25', () => {
    expect(validateBlurPx(5)).toBe(5);
    expect(validateBlurPx(25)).toBe(25);
  });

  it('rejects below 5 and above 25', () => {
    expect(() => validateBlurPx(4)).toThrow(/5 to 25/);
    expect(() => validateBlurPx(26)).toThrow(/5 to 25/);
  });
});

describe('censorImage (fake-DOM wiring)', () => {
  it('pixelate: the region is block-filled and put back at the right spot', async () => {
    const { deps, ctx } = fakeDeps(8, 8);
    const out = await censorImage(
      makeImageFile(),
      { region: { x: 0, y: 0, w: 0.5, h: 0.5 }, mode: 'pixelate', blockPx: 8 },
      deps,
    );
    expect(out.width).toBe(8);
    expect(out.height).toBe(8);
    expect(ctx.putData).toHaveLength(1);
    expect(ctx.putData[0].x).toBe(0);
    expect(ctx.putData[0].y).toBe(0);
    // 4x4 region, block 8 -> the whole region takes the top-left pixel (red 0).
    const reds = Array.from({ length: 16 }, (_, i) => ctx.putData[0].data[i * 4]);
    expect(reds.every((r) => r === 0)).toBe(true);
  });

  it('pixelate: a 0.5,0.5 offset region is put back at (4,4) on an 8x8 image', async () => {
    const { deps, ctx } = fakeDeps(8, 8);
    await censorImage(
      makeImageFile(),
      { region: { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }, mode: 'pixelate', blockPx: 8 },
      deps,
    );
    expect(ctx.putData).toHaveLength(1);
    expect(ctx.putData[0].x).toBe(4);
    expect(ctx.putData[0].y).toBe(4);
  });

  it('blur: the region is drawn through a blur filter at the right spot', async () => {
    const { deps, ctx, canvasSizes } = fakeDeps(800, 600);
    const out = await censorImage(
      makeImageFile(),
      { region: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, mode: 'blur', blurPx: 12 },
      deps,
    );
    expect(out.width).toBe(800);
    expect(out.height).toBe(600);
    // A temp canvas holds the region (400x300) before the blurred draw.
    expect(canvasSizes).toContainEqual({ width: 400, height: 300 });
    expect(ctx.filters).toContain('blur(12px)');
    // Drawn three times inside the clip so the blurred edge is opaque.
    expect(ctx.drawnRegion).toEqual([
      { x: 200, y: 150 },
      { x: 200, y: 150 },
      { x: 200, y: 150 },
    ]);
  });

  it('rejects a non-image file, bad strength and a region outside the image', async () => {
    const { deps } = fakeDeps(800, 600);
    await expect(
      censorImage(new Blob(['x'], { type: 'text/plain' }), { region: { x: 0, y: 0, w: 1, h: 1 }, mode: 'pixelate' }, deps),
    ).rejects.toThrow(/Expected an image file/);
    await expect(
      censorImage(makeImageFile(), { region: { x: 0, y: 0, w: 1, h: 1 }, mode: 'pixelate', blockPx: 100 }, deps),
    ).rejects.toThrow(/8 to 40/);
    await expect(
      censorImage(makeImageFile(), { region: { x: 0, y: 0, w: 1, h: 1 }, mode: 'blur', blurPx: 1 }, deps),
    ).rejects.toThrow(/5 to 25/);
    await expect(
      censorImage(makeImageFile(), { region: { x: 0.9, y: 0, w: 0.5, h: 1 }, mode: 'pixelate' }, deps),
    ).rejects.toThrow(/stay inside the image/);
  });
});
