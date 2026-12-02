// Image grid splitter + SVG→PNG helpers — unit tests (2 Dec 2026).
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  MAX_IMAGE_FILE_BYTES,
  clampDimension,
  gridCells,
  looksLikeSvg,
  parseSvgSize,
  svgPngSize,
} from '../../tools/imageTools';

describe('gridCells', () => {
  it('2×2 on 1000×600 gives 4 cells of 500×300', () => {
    const cells = gridCells(1000, 600, 2, 2);
    expect(cells).toEqual([
      { index: 0, row: 0, col: 0, x: 0, y: 0, width: 500, height: 300 },
      { index: 1, row: 0, col: 1, x: 500, y: 0, width: 500, height: 300 },
      { index: 2, row: 1, col: 0, x: 0, y: 300, width: 500, height: 300 },
      { index: 3, row: 1, col: 1, x: 500, y: 300, width: 500, height: 300 },
    ]);
  });

  it('3×3 on 1000×1000 covers the whole image with 1 px leftovers up front', () => {
    // 1000 ÷ 3 = 333 remainder 1 → first column/row gets 334.
    const cells = gridCells(1000, 1000, 3, 3);
    expect(cells).toHaveLength(9);
    expect(cells?.[0]).toEqual({ index: 0, row: 0, col: 0, x: 0, y: 0, width: 334, height: 334 });
    expect(cells?.[1]).toEqual({ index: 1, row: 0, col: 1, x: 334, y: 0, width: 333, height: 334 });
    expect(cells?.[2]).toEqual({ index: 2, row: 0, col: 2, x: 667, y: 0, width: 333, height: 334 });
    // Last cell ends exactly at the image edge.
    expect(cells?.[8]).toEqual({ index: 8, row: 2, col: 2, x: 667, y: 667, width: 333, height: 333 });
  });

  it('5×5 gives 25 cells', () => {
    expect(gridCells(500, 500, 5, 5)).toHaveLength(25);
  });

  it('returns null for invalid rows, cols or sizes', () => {
    expect(gridCells(1000, 600, 0, 2)).toBeNull();
    expect(gridCells(1000, 600, 2, 11)).toBeNull();
    expect(gridCells(0, 600, 2, 2)).toBeNull();
    expect(gridCells(1000, 600, 2.5, 2)).toBeNull();
  });
});

describe('svgPngSize', () => {
  it('a 4:3 SVG at width 1024 keeps aspect at 1024×768', () => {
    expect(svgPngSize(4, 3, 1024)).toEqual({ width: 1024, height: 768 });
  });

  it('a square SVG at width 512 stays square', () => {
    expect(svgPngSize(100, 100, 512)).toEqual({ width: 512, height: 512 });
  });

  it('returns null for non-positive inputs', () => {
    expect(svgPngSize(0, 3, 512)).toBeNull();
    expect(svgPngSize(4, 0, 512)).toBeNull();
    expect(svgPngSize(4, 3, 0)).toBeNull();
  });
});

describe('clampDimension', () => {
  it('clamps into 1–8192 and floors', () => {
    expect(clampDimension(512)).toBe(512);
    expect(clampDimension(0)).toBe(1);
    expect(clampDimension(-5)).toBe(1);
    expect(clampDimension(99999)).toBe(8192);
    expect(clampDimension(100.9)).toBe(100);
    expect(clampDimension(Number.NaN)).toBe(1);
  });
});

describe('parseSvgSize', () => {
  it('reads width/height attributes', () => {
    expect(parseSvgSize('<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg"></svg>'))
      .toEqual({ width: 400, height: 200 });
  });

  it('falls back to the viewBox when no size attributes exist', () => {
    expect(parseSvgSize('<svg viewBox="0 0 300 150"></svg>')).toEqual({ width: 300, height: 150 });
  });

  it('ignores percentage widths and returns null when nothing usable exists', () => {
    expect(parseSvgSize('<svg width="100%" height="100%"></svg>')).toBeNull();
    expect(parseSvgSize('<svg></svg>')).toBeNull();
    expect(parseSvgSize('not svg at all')).toBeNull();
  });
});

describe('looksLikeSvg', () => {
  it('detects an <svg> tag and rejects plain text', () => {
    expect(looksLikeSvg('<svg xmlns="http://www.w3.org/2000/svg"><circle/></svg>')).toBe(true);
    expect(looksLikeSvg('hello world')).toBe(false);
  });
});

describe('MAX_IMAGE_FILE_BYTES', () => {
  it('is a 10 MB guard', () => {
    expect(MAX_IMAGE_FILE_BYTES).toBe(10 * 1024 * 1024);
  });
});
