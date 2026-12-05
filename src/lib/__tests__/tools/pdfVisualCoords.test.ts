// PDF batch, final edit quintet (6 Dec 2026) — visual coordinate
// mapping. Pure round-trip tests: forward through pdfPrintLayout's
// rotationMatrixFor, back through displayedPointToPdfPoint, must
// return the starting point for every rotation. Plus the crop-box
// mapping and the stamp anchor helpers.
import { describe, it, expect } from 'vitest';
import { rotationMatrixFor, type MediaBox, type RotationMatrix } from '../../tools/pdfPrintLayout';
import {
  displayedPointToPdfPoint,
  visualPointToPdfPoint,
  visualRectToCropBox,
  stampRotation,
  textStampAnchor,
  imageStampAnchor,
} from '../../tools/pdfVisualCoords';

function applyMatrix(m: RotationMatrix, x: number, y: number): { x: number; y: number } {
  return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] };
}

const BOX: MediaBox = { x: 0, y: 0, width: 595, height: 842 };
const POINTS = [
  { x: 0, y: 0 },
  { x: 595, y: 842 },
  { x: 100, y: 200 },
  { x: 300, y: 700 },
];

describe('displayedPointToPdfPoint round-trip', () => {
  it.each([0, 90, 180, 270])('rotation %i: forward then inverse returns the point', (rotation) => {
    const matrix = rotationMatrixFor(BOX, rotation);
    for (const p of POINTS) {
      const displayed = applyMatrix(matrix, p.x, p.y);
      const back = displayedPointToPdfPoint(displayed.x, displayed.y, BOX, rotation);
      expect(back.x).toBeCloseTo(p.x, 6);
      expect(back.y).toBeCloseTo(p.y, 6);
    }
  });

  it('rejects a rotation that is not 0/90/180/270', () => {
    expect(() => displayedPointToPdfPoint(10, 10, BOX, 45)).toThrow('0, 90, 180 or 270');
  });
});

describe('visualRectToCropBox', () => {
  it('rotation 0: visual rect maps straight through', () => {
    const crop = visualRectToCropBox({ left: 50, top: 60, right: 545, bottom: 782 }, BOX, 0);
    expect(crop.x).toBeCloseTo(50, 6);
    expect(crop.y).toBeCloseTo(842 - 782, 6);
    expect(crop.width).toBeCloseTo(495, 6);
    expect(crop.height).toBeCloseTo(722, 6);
  });

  it('rotation 90: visual top-left quarter maps to the matching unrotated rect', () => {
    // Displayed page is 842 wide x 595 high. Visual rect = top-left
    // quarter: left 0, top 0, right 421, bottom 297.5. Forward-check:
    // every corner of the result, pushed through rotationMatrixFor,
    // must land back inside the visual rect.
    const rect = { left: 0, top: 0, right: 421, bottom: 297.5 };
    const crop = visualRectToCropBox(rect, BOX, 90);
    const matrix = rotationMatrixFor(BOX, 90);
    const corners = [
      { x: crop.x, y: crop.y },
      { x: crop.x + crop.width, y: crop.y },
      { x: crop.x, y: crop.y + crop.height },
      { x: crop.x + crop.width, y: crop.y + crop.height },
    ];
    for (const c of corners) {
      const d = applyMatrix(matrix, c.x, c.y);
      // Displayed bottom-left y -> visual top-down y.
      const visualY = 595 - d.y;
      expect(d.x).toBeGreaterThanOrEqual(-1e-6);
      expect(d.x).toBeLessThanOrEqual(421 + 1e-6);
      expect(visualY).toBeGreaterThanOrEqual(-1e-6);
      expect(visualY).toBeLessThanOrEqual(297.5 + 1e-6);
    }
    // The unrotated rect for the top-left quarter of a 90-degree
    // page is the bottom-left quarter of the stored page.
    expect(crop.x).toBeCloseTo(0, 6);
    expect(crop.y).toBeCloseTo(0, 6);
    expect(crop.width).toBeCloseTo(297.5, 6);
    expect(crop.height).toBeCloseTo(421, 6);
  });

  it('visualPointToPdfPoint: rotation 180 mirrors both axes', () => {
    const p = visualPointToPdfPoint(50, 60, BOX, 180);
    expect(p.x).toBeCloseTo(595 - 50, 6);
    expect(p.y).toBeCloseTo(60, 6);
  });
});

describe('stampRotation', () => {
  it('cancels the page rotation', () => {
    expect(stampRotation(0)).toBe(0);
    expect(stampRotation(90)).toBe(270);
    expect(stampRotation(180)).toBe(180);
    expect(stampRotation(270)).toBe(90);
  });
});

describe('textStampAnchor', () => {
  it('bottom-right sits margin in from the right and bottom edges', () => {
    const a = textStampAnchor('bottom-right', 100, 12, 36, 595, 842);
    expect(a.xd).toBeCloseTo(595 - 36 - 100, 6);
    expect(a.yd).toBe(36);
  });

  it('top-center is centred with the baseline a margin below the top', () => {
    const a = textStampAnchor('top-center', 100, 12, 36, 595, 842);
    expect(a.xd).toBeCloseTo((595 - 100) / 2, 6);
    expect(a.yd).toBeCloseTo(842 - 36 - 12, 6);
  });
});

describe('imageStampAnchor', () => {
  it('centre is centred on both axes', () => {
    const a = imageStampAnchor('center', 100, 50, 28, 595, 842);
    expect(a.xd).toBeCloseTo((595 - 100) / 2, 6);
    expect(a.yd).toBeCloseTo((842 - 50) / 2, 6);
  });

  it('top-left sits the edge distance from the top and left', () => {
    const a = imageStampAnchor('top-left', 100, 50, 28, 595, 842);
    expect(a.xd).toBe(28);
    expect(a.yd).toBeCloseTo(842 - 28 - 50, 6);
  });
});
