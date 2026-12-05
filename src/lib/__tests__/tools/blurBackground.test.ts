// Blur background — unit tests (pure rect math + fake-DOM wiring).
import { describe, it, expect } from 'vitest';
import {
  computeSubjectRect,
  clampBlurStrength,
  renderBlurredBackground,
  BLUR_SUBJECT_PRESETS,
  type BlurBackgroundDeps,
} from '../../tools/blurBackground';

function fakeDeps(): {
  deps: BlurBackgroundDeps;
  filters: (string | undefined)[];
  draws: unknown[][];
} {
  const filters: (string | undefined)[] = [];
  const draws: unknown[][] = [];
  const fakeImg = { naturalWidth: 800, naturalHeight: 600 } as unknown as HTMLImageElement;
  const ctx: {
    drawImage: (...args: unknown[]) => void;
    filter?: string;
  } = {
    drawImage: (...args: unknown[]) => {
      draws.push(args);
    },
  };
  // Record every filter assignment.
  let currentFilter: string | undefined;
  Object.defineProperty(ctx, 'filter', {
    get: () => currentFilter,
    set: (v: string | undefined) => {
      currentFilter = v;
      filters.push(v);
    },
  });
  const deps: BlurBackgroundDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number) => ({
      width,
      height,
      getContext: () => ctx,
      toBlob: (cb: (b: Blob | null) => void, type?: string) => {
        cb(new Blob([new Uint8Array(10)], { type: type ?? 'image/jpeg' }));
      },
    }),
  };
  return { deps, filters, draws };
}

describe('computeSubjectRect', () => {
  it('converts fractions to pixels: 800x600 centre-ish rect', () => {
    expect(computeSubjectRect(800, 600, { x: 0.25, y: 0.2, w: 0.5, h: 0.6 })).toEqual({
      x: 200,
      y: 120,
      w: 400,
      h: 360,
    });
  });
  it('rejects fractions outside 0–1 and rects spilling outside', () => {
    expect(() => computeSubjectRect(800, 600, { x: -0.1, y: 0, w: 0.5, h: 0.5 })).toThrow(/between 0 and 1/);
    expect(() => computeSubjectRect(800, 600, { x: 0.8, y: 0, w: 0.5, h: 0.5 })).toThrow(/stay inside/);
    expect(() => computeSubjectRect(800, 600, { x: 0, y: 0, w: 0, h: 0.5 })).toThrow(/greater than 0/);
  });
});

describe('BLUR_SUBJECT_PRESETS', () => {
  it('has centre and upper-two-thirds presets inside the frame', () => {
    for (const preset of Object.values(BLUR_SUBJECT_PRESETS)) {
      expect(preset.x + preset.w).toBeLessThanOrEqual(1);
      expect(preset.y + preset.h).toBeLessThanOrEqual(1);
    }
    expect(BLUR_SUBJECT_PRESETS.centre).toEqual({ x: 0.25, y: 0.2, w: 0.5, h: 0.6 });
    expect(BLUR_SUBJECT_PRESETS.upperTwoThirds.h).toBeCloseTo(0.62);
  });
});

describe('clampBlurStrength', () => {
  it('clamps into 5–30 px', () => {
    expect(clampBlurStrength(15)).toBe(15);
    expect(clampBlurStrength(1)).toBe(5);
    expect(clampBlurStrength(99)).toBe(30);
    expect(() => clampBlurStrength(Number.NaN)).toThrow(/must be a number/);
  });
});

describe('renderBlurredBackground (fake-DOM wiring)', () => {
  it('draws the full image blurred, then the sharp subject rect on top', async () => {
    const { deps, filters, draws } = fakeDeps();
    const file = new Blob([new Uint8Array(10)], { type: 'image/jpeg' });
    const result = await renderBlurredBackground(
      file,
      { subject: { x: 0.25, y: 0.2, w: 0.5, h: 0.6 }, blurPx: 15 },
      deps,
    );
    expect(filters).toEqual(['blur(15px)', 'none']);
    expect(draws).toHaveLength(2);
    // Second draw is the sharp subject rect, source and dest identical.
    expect(draws[1].slice(1)).toEqual([200, 120, 400, 360, 200, 120, 400, 360]);
    expect(result.subject).toEqual({ x: 200, y: 120, w: 400, h: 360 });
    expect(result.blurPx).toBe(15);
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
  });
});
