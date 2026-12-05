// Merge photo + signature — unit tests (pure layout + fake-DOM wiring).
import { describe, it, expect } from 'vitest';
import {
  computeMergeLayout,
  renderMergedPhotoSignature,
  type MergePhotoSignatureDeps,
} from '../../tools/mergePhotoSignature';

function fakeDeps(
  photo: { w: number; h: number },
  sig: { w: number; h: number },
): { deps: MergePhotoSignatureDeps; drawn: { x: number; y: number; w: number; h: number }[]; size: { w: number; h: number } } {
  const drawn: { x: number; y: number; w: number; h: number }[] = [];
  const size = { w: 0, h: 0 };
  const queue = [photo, sig];
  let i = 0;
  const deps: MergePhotoSignatureDeps = {
    loadImage: () => {
      const s = queue[i++];
      return Promise.resolve({ naturalWidth: s.w, naturalHeight: s.h } as unknown as HTMLImageElement);
    },
    createCanvas: (width: number, height: number) => {
      size.w = width;
      size.h = height;
      return {
        width,
        height,
        getContext: () => ({
          drawImage: (_img: unknown, x: number, y: number, w: number, h: number) => {
            drawn.push({ x, y, w, h });
          },
          fillRect: () => {},
        }),
        toBlob: (cb: (b: Blob | null) => void, type?: string) => {
          cb(new Blob([new Uint8Array(10)], { type: type ?? 'image/jpeg' }));
        },
      };
    },
  };
  return { deps, drawn, size };
}

describe('computeMergeLayout', () => {
  it('below: signature centred under the photo (600x800 + 300x80 @50%)', () => {
    const layout = computeMergeLayout(600, 800, 300, 80, 'below', 50);
    expect(layout.canvas).toEqual({ width: 600, height: 880 });
    expect(layout.photo).toEqual({ x: 0, y: 0, w: 600, h: 800 });
    expect(layout.signature).toEqual({ x: 150, y: 800, w: 300, h: 80 });
  });
  it('overlay: signature at bottom-right with 12px padding', () => {
    const layout = computeMergeLayout(600, 800, 300, 80, 'overlay-bottom-right', 50);
    expect(layout.canvas).toEqual({ width: 600, height: 800 });
    expect(layout.signature).toEqual({ x: 288, y: 708, w: 300, h: 80 });
  });
  it('scales the signature by width % and keeps its aspect', () => {
    const layout = computeMergeLayout(600, 800, 300, 80, 'below', 25);
    expect(layout.signature.w).toBe(150);
    expect(layout.signature.h).toBe(40);
    expect(layout.canvas.height).toBe(840);
  });
  it('rejects bad percentages and sizes', () => {
    expect(() => computeMergeLayout(600, 800, 300, 80, 'below', 5)).toThrow(/between 10% and 100%/);
    expect(() => computeMergeLayout(600, 800, 300, 80, 'below', 120)).toThrow(/between 10% and 100%/);
    expect(() => computeMergeLayout(0, 800, 300, 80, 'below', 50)).toThrow(/positive numbers/);
  });
});

describe('renderMergedPhotoSignature (fake-DOM wiring)', () => {
  it('merges below: canvas 600x880, photo then signature drawn', async () => {
    const { deps, drawn, size } = fakeDeps({ w: 600, h: 800 }, { w: 300, h: 80 });
    const photo = new Blob([new Uint8Array(10)], { type: 'image/jpeg' });
    const sig = new Blob([new Uint8Array(10)], { type: 'image/png' });
    const result = await renderMergedPhotoSignature(photo, sig, { arrangement: 'below' }, deps);
    expect(size).toEqual({ w: 600, h: 880 });
    expect(drawn).toEqual([
      { x: 0, y: 0, w: 600, h: 800 },
      { x: 150, y: 800, w: 300, h: 80 },
    ]);
    expect(result.width).toBe(600);
    expect(result.height).toBe(880);
  });
});
