// Image Circle Crop — unit tests (pi7 image-tools build, 5 Dec 2026).
//
// Pure geometry is tested directly; the canvas pipeline is tested with
// injected fake DOM deps (wiring + clip paths), like the resizer tests.
// A real-browser check of an actual circle crop is still owed before
// the UI ships.
import { describe, it, expect } from 'vitest';
import {
  circleCropImage,
  computeCircleCropOutputSize,
  roundedCornerRadiusPx,
  type CircleCanvas,
  type CircleCanvasDeps,
} from '../../tools/imageCircleCrop';

function makeImageFile(size = 1000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'image/jpeg' });
}

interface FakeCtx {
  calls: string[];
  arcArgs: Array<{ x: number; y: number; r: number }>;
  drawn: Array<{ sx: number; sy: number; sw: number; sh: number; dx: number; dy: number; dw: number; dh: number }>;
}

function fakeDeps(
  imageWidth: number,
  imageHeight: number,
): { deps: CircleCanvasDeps; ctx: FakeCtx; canvasSize: { width: number; height: number } } {
  const ctx: FakeCtx = {
    calls: [],
    arcArgs: [],
    drawn: [],
  };
  const canvasSize = { width: 0, height: 0 };
  const fakeImg = { naturalWidth: imageWidth, naturalHeight: imageHeight } as unknown as HTMLImageElement;
  const fullCtx = {
    fillStyle: '',
    fillRect: () => ctx.calls.push('fillRect'),
    save: () => ctx.calls.push('save'),
    restore: () => ctx.calls.push('restore'),
    beginPath: () => ctx.calls.push('beginPath'),
    closePath: () => ctx.calls.push('closePath'),
    clip: () => ctx.calls.push('clip'),
    moveTo: () => ctx.calls.push('moveTo'),
    lineTo: () => ctx.calls.push('lineTo'),
    arcTo: () => ctx.calls.push('arcTo'),
    arc: (x: number, y: number, r: number) => {
      ctx.calls.push('arc');
      ctx.arcArgs.push({ x, y, r });
    },
    drawImage: (
      _img: unknown,
      sx: number,
      sy: number,
      sw: number,
      sh: number,
      dx: number,
      dy: number,
      dw: number,
      dh: number,
    ) => {
      ctx.calls.push('drawImage');
      ctx.drawn.push({ sx, sy, sw, sh, dx, dy, dw, dh });
    },
  };
  const deps: CircleCanvasDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): CircleCanvas => {
      canvasSize.width = width;
      canvasSize.height = height;
      return {
        width,
        height,
        getContext: () => fullCtx as unknown as CanvasRenderingContext2D,
        toBlob: (callback: (blob: Blob | null) => void, type?: string) => {
          callback(new Blob([new Uint8Array(500)], { type: type ?? 'image/png' }));
        },
      };
    },
  };
  return { deps, ctx, canvasSize };
}

describe('computeCircleCropOutputSize', () => {
  it('circle outputs a square of the shorter side: 800x600 rect -> 600x600', () => {
    expect(computeCircleCropOutputSize({ w: 800, h: 600 }, 'circle')).toEqual({ width: 600, height: 600 });
  });

  it('rounded and square keep the rect size', () => {
    expect(computeCircleCropOutputSize({ w: 800, h: 600 }, 'rounded')).toEqual({ width: 800, height: 600 });
    expect(computeCircleCropOutputSize({ w: 800, h: 600 }, 'square')).toEqual({ width: 800, height: 600 });
  });

  it('rejects non-positive sizes and unknown modes', () => {
    expect(() => computeCircleCropOutputSize({ w: 0, h: 600 }, 'circle')).toThrow(/positive numbers/);
    expect(() => computeCircleCropOutputSize({ w: 800, h: 600 }, 'triangle' as never)).toThrow(/Unknown crop mode/);
  });
});

describe('roundedCornerRadiusPx', () => {
  it('50% of half the shorter side: 800x600 at 50% -> 150px', () => {
    expect(roundedCornerRadiusPx(800, 600, 50)).toBe(150);
  });

  it('0% is sharp corners, 25% of 600 -> 75px', () => {
    expect(roundedCornerRadiusPx(800, 600, 0)).toBe(0);
    expect(roundedCornerRadiusPx(800, 600, 25)).toBe(75);
  });

  it('rejects radii outside 0–50', () => {
    expect(() => roundedCornerRadiusPx(800, 600, 51)).toThrow(/0 to 50/);
    expect(() => roundedCornerRadiusPx(800, 600, -1)).toThrow(/0 to 50/);
  });
});

describe('circleCropImage (fake-DOM wiring)', () => {
  it('circle: 800x600 image, full crop -> 600x600 canvas, arc clip, centred draw', async () => {
    const { deps, ctx, canvasSize } = fakeDeps(800, 600);
    const out = await circleCropImage(makeImageFile(), { crop: { x: 0, y: 0, w: 1, h: 1 }, mode: 'circle' }, deps);
    expect(canvasSize).toEqual({ width: 600, height: 600 });
    expect(out.width).toBe(600);
    expect(out.height).toBe(600);
    expect(ctx.calls).toContain('clip');
    expect(ctx.arcArgs).toEqual([{ x: 300, y: 300, r: 300 }]);
    // Centred: the 800-wide rect is centred on the 600 circle (x offset 100).
    expect(ctx.drawn).toEqual([{ sx: 100, sy: 0, sw: 600, sh: 600, dx: 0, dy: 0, dw: 600, dh: 600 }]);
    expect(out.blob.type).toBe('image/png');
  });

  it('rounded: uses an arcTo path and outputs PNG', async () => {
    const { deps, ctx, canvasSize } = fakeDeps(800, 600);
    const out = await circleCropImage(
      makeImageFile(),
      { crop: { x: 0, y: 0, w: 1, h: 1 }, mode: 'rounded', radiusPercent: 25 },
      deps,
    );
    expect(canvasSize).toEqual({ width: 800, height: 600 });
    expect(ctx.calls).toContain('arcTo');
    expect(ctx.calls).toContain('clip');
    expect(out.blob.type).toBe('image/png');
  });

  it('square honours the JPG format choice and draws without a clip', async () => {
    const { deps, ctx, canvasSize } = fakeDeps(800, 600);
    const out = await circleCropImage(
      makeImageFile(),
      { crop: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, mode: 'square', format: 'image/jpeg' },
      deps,
    );
    expect(canvasSize).toEqual({ width: 400, height: 300 });
    expect(ctx.calls).not.toContain('clip');
    expect(ctx.drawn).toEqual([{ sx: 200, sy: 150, sw: 400, sh: 300, dx: 0, dy: 0, dw: 400, dh: 300 }]);
    expect(out.blob.type).toBe('image/jpeg');
  });

  it('rejects a non-image file and a crop outside the image', async () => {
    const { deps } = fakeDeps(800, 600);
    await expect(
      circleCropImage(new Blob(['x'], { type: 'text/plain' }), { crop: { x: 0, y: 0, w: 1, h: 1 }, mode: 'circle' }, deps),
    ).rejects.toThrow(/Expected an image file/);
    await expect(
      circleCropImage(makeImageFile(), { crop: { x: 0.8, y: 0, w: 0.5, h: 1 }, mode: 'circle' }, deps),
    ).rejects.toThrow(/stay inside the image/);
  });
});
