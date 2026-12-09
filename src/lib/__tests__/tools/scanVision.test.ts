// Eduvelto — Doc Scanner v2 vision-engine tests (9 Dec 2026).
//
// Covers the pure parts of scanVision: corner ordering, homography,
// quad scoring, document detection on synthetic photos, and the
// perspective warp. The browser-only wrapper (warpQuadToDataUrl) needs
// DOM + canvas and is NOT run here.

import { describe, expect, it } from 'vitest';
import {
  applyHomography,
  detectDocumentQuad,
  orderQuadPoints,
  quadOutputSize,
  scoreQuad,
  solveHomography,
  warpQuadToImageData,
  type VisionQuad,
} from '../../tools/scanVision';
import type { ImageDataLike } from '../../tools/pdfRender';

function fakeImageData(width: number, height: number, fill: (x: number, y: number) => [number, number, number]): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = fill(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

/** True when (x, y) lies inside the convex quad (pixel coords). */
function insideQuad(x: number, y: number, quad: { x: number; y: number }[]): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i += 1) {
    const a = quad[i];
    const b = quad[(i + 1) % 4];
    const cross = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    if (cross === 0) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (sign !== s) return false;
  }
  return true;
}

describe('orderQuadPoints', () => {
  it('orders shuffled corners into tl/tr/br/bl', () => {
    const quad = orderQuadPoints([
      { x: 0.9, y: 0.8 },
      { x: 0.1, y: 0.1 },
      { x: 0.1, y: 0.8 },
      { x: 0.9, y: 0.1 },
    ]);
    expect(quad.tl).toEqual({ x: 0.1, y: 0.1 });
    expect(quad.tr).toEqual({ x: 0.9, y: 0.1 });
    expect(quad.br).toEqual({ x: 0.9, y: 0.8 });
    expect(quad.bl).toEqual({ x: 0.1, y: 0.8 });
  });

  it('rejects anything but four points', () => {
    expect(() => orderQuadPoints([{ x: 0, y: 0 }])).toThrow();
  });
});

describe('solveHomography + applyHomography', () => {
  it('identity maps points to themselves', () => {
    const unit = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ];
    const h = solveHomography(unit, unit);
    expect(h).not.toBeNull();
    const p = applyHomography(h as number[], 0.3, 0.7);
    expect(p.x).toBeCloseTo(0.3, 6);
    expect(p.y).toBeCloseTo(0.7, 6);
  });

  it('scales a unit square to 2×3', () => {
    const src = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ];
    const dst = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 3 },
      { x: 0, y: 3 },
    ];
    const h = solveHomography(src, dst);
    expect(h).not.toBeNull();
    const p = applyHomography(h as number[], 0.5, 0.5);
    expect(p.x).toBeCloseTo(1, 6);
    expect(p.y).toBeCloseTo(1.5, 6);
  });

  it('returns null for a degenerate (collinear) source', () => {
    const line = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
    ];
    expect(solveHomography(line, line)).toBeNull();
  });
});

describe('scoreQuad', () => {
  it('scores a full-frame quad high and a sliver zero', () => {
    const full: VisionQuad = {
      tl: { x: 0.05, y: 0.05 },
      tr: { x: 0.95, y: 0.05 },
      br: { x: 0.95, y: 0.95 },
      bl: { x: 0.05, y: 0.95 },
    };
    expect(scoreQuad(full, 400, 300)).toBeGreaterThan(0.8);
    const sliver: VisionQuad = {
      tl: { x: 0.4, y: 0.4 },
      tr: { x: 0.6, y: 0.4 },
      br: { x: 0.6, y: 0.45 },
      bl: { x: 0.4, y: 0.45 },
    };
    expect(scoreQuad(sliver, 400, 300)).toBe(0);
  });
});

describe('quadOutputSize', () => {
  it('takes the mean edge lengths', () => {
    const quad: VisionQuad = {
      tl: { x: 0, y: 0 },
      tr: { x: 1, y: 0 },
      br: { x: 1, y: 0.5 },
      bl: { x: 0, y: 0.5 },
    };
    expect(quadOutputSize(quad, 400, 200)).toEqual({ width: 400, height: 100 });
  });
});

describe('detectDocumentQuad', () => {
  // A tilted white page (parallelogram) on a dark desk.
  const pageQuad = [
    { x: 50, y: 20 },
    { x: 200, y: 35 },
    { x: 190, y: 160 },
    { x: 40, y: 145 },
  ];

  it('finds a tilted white page on a dark background', () => {
    const img = fakeImageData(240, 180, (x, y) =>
      insideQuad(x, y, pageQuad) ? [245, 245, 245] : [60, 60, 60],
    );
    const found = detectDocumentQuad(img);
    expect(found).not.toBeNull();
    const q = found as VisionQuad;
    const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.06;
    expect(near(q.tl.x, 50 / 240) && near(q.tl.y, 20 / 180)).toBe(true);
    expect(near(q.tr.x, 200 / 240) && near(q.tr.y, 35 / 180)).toBe(true);
    expect(near(q.br.x, 190 / 240) && near(q.br.y, 160 / 180)).toBe(true);
    expect(near(q.bl.x, 40 / 240) && near(q.bl.y, 145 / 180)).toBe(true);
  });

  it('finds a dark page on a light background (inverted polarity)', () => {
    const img = fakeImageData(240, 180, (x, y) =>
      insideQuad(x, y, pageQuad) ? [40, 40, 40] : [240, 240, 240],
    );
    const found = detectDocumentQuad(img);
    expect(found).not.toBeNull();
    const q = found as VisionQuad;
    expect(Math.abs(q.tl.x - 50 / 240)).toBeLessThan(0.06);
    expect(Math.abs(q.br.y - 160 / 180)).toBeLessThan(0.06);
  });

  it('returns null for a blank page (no document outline)', () => {
    const img = fakeImageData(120, 90, () => [250, 250, 250]);
    expect(detectDocumentQuad(img)).toBeNull();
  });
});

describe('warpQuadToImageData', () => {
  it('identity warp preserves pixels', () => {
    const img = fakeImageData(40, 30, (x, y) => [(x * 5) % 256, (y * 7) % 256, 128]);
    const full: VisionQuad = {
      tl: { x: 0, y: 0 },
      tr: { x: 1, y: 0 },
      br: { x: 1, y: 1 },
      bl: { x: 0, y: 1 },
    };
    const out = warpQuadToImageData(img, full, 40, 30);
    expect(out.width).toBe(40);
    expect(out.height).toBe(30);
    // Bilinear resampling of a 39→40 span is near-identity, not exact
    // (edge pixels sample between neighbours); every pixel must be
    // within a few levels of the source.
    let maxDiff = 0;
    for (let i = 0; i < out.data.length; i += 1) {
      maxDiff = Math.max(maxDiff, Math.abs(out.data[i] - img.data[i]));
    }
    expect(maxDiff).toBeLessThanOrEqual(8);
  });

  it('warps a white inset rect to a full white page', () => {
    const img = fakeImageData(100, 100, (x, y) =>
      x >= 20 && x < 80 && y >= 20 && y < 80 ? [255, 255, 255] : [0, 0, 0],
    );
    const quad: VisionQuad = {
      tl: { x: 0.2, y: 0.2 },
      tr: { x: 0.8, y: 0.2 },
      br: { x: 0.8, y: 0.8 },
      bl: { x: 0.2, y: 0.8 },
    };
    const out = warpQuadToImageData(img, quad, 60, 60);
    expect(out.width).toBe(60);
    expect(out.height).toBe(60);
    const center = (30 * 60 + 30) * 4;
    expect(out.data[center]).toBeGreaterThan(250);
    expect(out.data[center + 1]).toBeGreaterThan(250);
  });
});
