// Image Pad (No Crop) — unit tests (pi7 image-tools build, 5 Dec 2026).
//
// Pure layout math is tested directly; the canvas pipeline is tested
// with injected fake DOM deps (wiring + fill/blur/draw calls), like the
// resizer tests. A real-browser check of an actual pad is still owed
// before the UI ships.
import { describe, it, expect } from 'vitest';
import {
  computePadLayout,
  padImage,
  type PadCanvas,
  type PadCanvasDeps,
} from '../../tools/imagePadNoCrop';

function makeImageFile(size = 1000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'image/jpeg' });
}

interface FakeCtx {
  fillStyles: string[];
  fills: Array<{ x: number; y: number; w: number; h: number }>;
  filters: string[];
  drawn: Array<{ x: number; y: number; w: number; h: number }>;
}

function fakeDeps(
  imageWidth: number,
  imageHeight: number,
): { deps: PadCanvasDeps; ctx: FakeCtx; canvasSize: { width: number; height: number } } {
  const ctx: FakeCtx = { fillStyles: [], fills: [], filters: [], drawn: [] };
  const canvasSize = { width: 0, height: 0 };
  const fakeImg = { naturalWidth: imageWidth, naturalHeight: imageHeight } as unknown as HTMLImageElement;
  const fullCtx = {
    save: () => {},
    restore: () => {},
    set filter(v: string) {
      ctx.filters.push(v);
    },
    get filter() {
      return '';
    },
    fillStyle: '',
    fillRect: (x: number, y: number, w: number, h: number) => {
      ctx.fillStyles.push(fullCtx.fillStyle);
      ctx.fills.push({ x, y, w, h });
    },
    drawImage: (_img: unknown, x: number, y: number, w: number, h: number) => {
      ctx.drawn.push({ x, y, w, h });
    },
  };
  const deps: PadCanvasDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): PadCanvas => {
      canvasSize.width = width;
      canvasSize.height = height;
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
  return { deps, ctx, canvasSize };
}

describe('computePadLayout', () => {
  it('800x600 at 1:1, 0% extra -> 800x800 canvas, photo at (0,100)', () => {
    expect(computePadLayout(800, 600, '1:1', 0)).toEqual({
      canvasWidth: 800,
      canvasHeight: 800,
      drawX: 0,
      drawY: 100,
      drawWidth: 800,
      drawHeight: 600,
    });
  });

  it('800x600 at 1:1, 50% extra -> 1200x1200 canvas, photo at (200,300)', () => {
    expect(computePadLayout(800, 600, '1:1', 50)).toEqual({
      canvasWidth: 1200,
      canvasHeight: 1200,
      drawX: 200,
      drawY: 300,
      drawWidth: 800,
      drawHeight: 600,
    });
  });

  it('600x800 portrait at 16:9 -> canvas 1422x800 (width grows to fit the ratio)', () => {
    const layout = computePadLayout(600, 800, '16:9', 0);
    expect(layout.canvasHeight).toBe(800);
    expect(layout.canvasWidth).toBe(1422);
    expect(layout.drawX).toBe(411);
    expect(layout.drawY).toBe(0);
  });

  it('an image already at the target aspect gets no padding at 0%', () => {
    expect(computePadLayout(1600, 900, '16:9', 0)).toEqual({
      canvasWidth: 1600,
      canvasHeight: 900,
      drawX: 0,
      drawY: 0,
      drawWidth: 1600,
      drawHeight: 900,
    });
  });

  it('rejects bad dimensions, unknown aspects and padding outside 0–50', () => {
    expect(() => computePadLayout(0, 600, '1:1')).toThrow(/positive numbers/);
    expect(() => computePadLayout(800, 600, '2:1' as never)).toThrow(/Unknown aspect/);
    expect(() => computePadLayout(800, 600, '1:1', 51)).toThrow(/0 to 50/);
    expect(() => computePadLayout(800, 600, '1:1', -1)).toThrow(/0 to 50/);
  });
});

describe('padImage (fake-DOM wiring)', () => {
  it('white pad: fills white and draws the whole photo centred', async () => {
    const { deps, ctx, canvasSize } = fakeDeps(800, 600);
    const out = await padImage(makeImageFile(), { aspect: '1:1', style: 'white' }, deps);
    expect(canvasSize).toEqual({ width: 800, height: 800 });
    expect(ctx.fillStyles).toEqual(['#ffffff']);
    expect(ctx.fills).toEqual([{ x: 0, y: 0, w: 800, h: 800 }]);
    expect(ctx.drawn).toEqual([{ x: 0, y: 100, w: 800, h: 600 }]);
    expect(out.width).toBe(800);
    expect(out.height).toBe(800);
  });

  it('black pad fills black; custom pad uses the given colour', async () => {
    const { deps, ctx } = fakeDeps(800, 600);
    await padImage(makeImageFile(), { aspect: '1:1', style: 'black' }, deps);
    expect(ctx.fillStyles).toEqual(['#000000']);
    const second = fakeDeps(800, 600);
    await padImage(makeImageFile(), { aspect: '1:1', style: 'custom', customColor: '#123456' }, second.deps);
    expect(second.ctx.fillStyles).toEqual(['#123456']);
  });

  it('blur pad draws a blurred cover copy first, then the sharp photo', async () => {
    const { deps, ctx } = fakeDeps(800, 600);
    await padImage(makeImageFile(), { aspect: '1:1', style: 'blur' }, deps);
    expect(ctx.filters).toContain('blur(24px)');
    expect(ctx.filters).toContain('none');
    // Two draws: the blurred background, then the sharp photo.
    expect(ctx.drawn).toHaveLength(2);
    expect(ctx.drawn[1]).toEqual({ x: 0, y: 100, w: 800, h: 600 });
  });

  it('rejects a non-image file and an unknown style', async () => {
    const { deps } = fakeDeps(800, 600);
    await expect(
      padImage(new Blob(['x'], { type: 'text/plain' }), { aspect: '1:1', style: 'white' }, deps),
    ).rejects.toThrow(/Expected an image file/);
    await expect(
      padImage(makeImageFile(), { aspect: '1:1', style: 'rainbow' as never }, deps),
    ).rejects.toThrow(/Unknown pad style/);
  });
});
