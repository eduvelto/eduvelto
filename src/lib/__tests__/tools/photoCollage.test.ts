import { describe, it, expect } from 'vitest';
import { computeCollageLayout } from '../../tools/photoCollage';

describe('computeCollageLayout', () => {
  it('grid2x2: 4 photos on 800x800 gap 10 give four 385x385 cells', () => {
    const { rects, canvas } = computeCollageLayout(4, 'grid2x2', 800, 800, 10);
    expect(canvas).toEqual({ width: 800, height: 800 });
    expect(rects).toHaveLength(4);
    expect(rects[0]).toEqual({ x: 10, y: 10, width: 385, height: 385 });
    expect(rects[3]).toEqual({ x: 405, y: 405, width: 385, height: 385 });
  });
  it('sideBySide splits width evenly, verticalStrip splits height evenly', () => {
    const side = computeCollageLayout(2, 'sideBySide', 800, 400, 0);
    expect(side.rects[1].x).toBe(400);
    const strip = computeCollageLayout(3, 'verticalStrip', 400, 900, 0);
    expect(strip.rects[2].y).toBe(600);
    expect(strip.rects[2].height).toBe(300);
  });
  it('bigPlus2: big photo left, two small stacked right', () => {
    const { rects } = computeCollageLayout(3, 'bigPlus2', 900, 600, 10);
    expect(rects).toHaveLength(3);
    expect(rects[0].height).toBe(580);
    expect(rects[1].y).toBe(10);
    expect(rects[2].y).toBeGreaterThan(rects[1].y);
    expect(rects[1].height).toBe(rects[2].height);
  });
  it('no photo-count cap: grids/strips grow past 6; bigPlus2 stays exactly 3', () => {
    expect(computeCollageLayout(6, 'grid3x2', 900, 600, 10).rects).toHaveLength(6);
    expect(computeCollageLayout(5, 'grid2x2', 800, 800, 10).rects).toHaveLength(5);
    expect(computeCollageLayout(12, 'grid3x2', 1200, 800, 10).rects).toHaveLength(12);
    expect(computeCollageLayout(20, 'sideBySide', 2000, 400, 0).rects).toHaveLength(20);
    expect(computeCollageLayout(9, 'verticalStrip', 400, 1800, 0).rects).toHaveLength(9);
    expect(() => computeCollageLayout(2, 'bigPlus2', 800, 800, 10)).toThrow(/needs 3/);
    expect(() => computeCollageLayout(4, 'bigPlus2', 800, 800, 10)).toThrow(/needs 3/);
    expect(() => computeCollageLayout(1, 'sideBySide', 800, 800, 10)).toThrow(/at least 2/);
  });
});
