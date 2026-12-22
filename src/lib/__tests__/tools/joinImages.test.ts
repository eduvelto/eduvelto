// Join multiple images — unit tests (pure layout + fake-DOM wiring).
import { describe, it, expect } from 'vitest';
import {
  computeJoinLayout,
  renderJoinedImages,
  JOIN_MIN_IMAGES,
  type JoinImagesDeps,
} from '../../tools/joinImages';

function fakeDeps(sizes: { width: number; height: number }[]): {
  deps: JoinImagesDeps;
  drawn: { x: number; y: number; w: number; h: number }[];
  size: { w: number; h: number };
} {
  const drawn: { x: number; y: number; w: number; h: number }[] = [];
  const size = { w: 0, h: 0 };
  let i = 0;
  const deps: JoinImagesDeps = {
    loadImage: () => {
      const s = sizes[i++];
      return Promise.resolve({ naturalWidth: s.width, naturalHeight: s.height } as unknown as HTMLImageElement);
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

describe('computeJoinLayout', () => {
  it('horizontal: widths add + gap, height is the max', () => {
    const layout = computeJoinLayout(
      [
        { width: 400, height: 300 },
        { width: 200, height: 300 },
      ],
      'horizontal',
      10,
    );
    expect(layout.canvas).toEqual({ width: 610, height: 300 });
    expect(layout.rects).toEqual([
      { x: 0, y: 0, w: 400, h: 300 },
      { x: 410, y: 0, w: 200, h: 300 },
    ]);
  });
  it('horizontal centres a shorter image on the cross axis', () => {
    const layout = computeJoinLayout(
      [
        { width: 400, height: 300 },
        { width: 200, height: 100 },
      ],
      'horizontal',
      0,
    );
    expect(layout.rects[1]).toEqual({ x: 400, y: 100, w: 200, h: 100 });
  });
  it('vertical: heights add + gap, width is the max, narrower image centred', () => {
    const layout = computeJoinLayout(
      [
        { width: 400, height: 300 },
        { width: 200, height: 200 },
      ],
      'vertical',
      10,
    );
    expect(layout.canvas).toEqual({ width: 400, height: 510 });
    expect(layout.rects).toEqual([
      { x: 0, y: 0, w: 400, h: 300 },
      { x: 100, y: 310, w: 200, h: 200 },
    ]);
  });
  it('rejects 1 image and bad gaps; any count from 2 up works', () => {
    expect(() => computeJoinLayout([{ width: 10, height: 10 }], 'horizontal', 8)).toThrow(/at least 2 images/);
    // 7 images of 10x10, gap 8: width 7*10 + 6*8 = 118.
    expect(
      computeJoinLayout(Array.from({ length: 7 }, () => ({ width: 10, height: 10 })), 'horizontal', 8).canvas,
    ).toEqual({ width: 118, height: 10 });
    expect(() =>
      computeJoinLayout(
        [
          { width: 10, height: 10 },
          { width: 10, height: 10 },
        ],
        'horizontal',
        -1,
      ),
    ).toThrow(/between 0 and 100/);
    expect(JOIN_MIN_IMAGES).toBe(2);
  });
});

describe('renderJoinedImages (fake-DOM wiring)', () => {
  it('joins 3 images vertically with the gap', async () => {
    const sizes = [
      { width: 100, height: 50 },
      { width: 100, height: 50 },
      { width: 100, height: 50 },
    ];
    const { deps, drawn, size } = fakeDeps(sizes);
    const files = sizes.map(() => new Blob([new Uint8Array(10)], { type: 'image/jpeg' }));
    const result = await renderJoinedImages(files, { direction: 'vertical', gap: 10 }, deps);
    expect(size).toEqual({ w: 100, h: 170 });
    expect(drawn).toHaveLength(3);
    expect(drawn[2]).toEqual({ x: 0, y: 120, w: 100, h: 50 });
    expect(result.width).toBe(100);
    expect(result.height).toBe(170);
  });
  it('exports WebP and accepts empty-MIME files with image names (depth-4)', async () => {
    const sizes = [{ width: 100, height: 50 }, { width: 100, height: 50 }];
    const { deps } = fakeDeps(sizes);
    const files = [
      new File([new Uint8Array(10)], 'a.jpg', { type: '' }),
      new File([new Uint8Array(10)], 'b.png', { type: '' }),
    ];
    const result = await renderJoinedImages(files, { outputType: 'image/webp', quality: 0.8 }, deps);
    expect(result.blob.type).toBe('image/webp');
  });

  it('rejects a non-image file in the list (depth-4)', async () => {
    const { deps } = fakeDeps([{ width: 10, height: 10 }, { width: 10, height: 10 }]);
    const files = [
      new Blob([new Uint8Array(10)], { type: 'image/jpeg' }),
      new Blob([new Uint8Array(10)], { type: 'text/plain' }),
    ];
    await expect(renderJoinedImages(files, {}, deps)).rejects.toThrow(/Expected an image/);
  });

  it('rejects fewer than 2 files', async () => {
    const { deps } = fakeDeps([]);
    await expect(
      renderJoinedImages([new Blob([new Uint8Array(10)], { type: 'image/jpeg' })], {}, deps),
    ).rejects.toThrow(/at least 2 images/);
  });
});
