// Eduvelto — Photo Collage Maker pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Computes the rectangle each photo occupies on the collage canvas.
// Pure geometry — the component draws the loaded images into these rects.

export type CollageLayoutName = 'grid2x2' | 'grid3x2' | 'grid2x3' | 'sideBySide' | 'verticalStrip' | 'bigPlus2';

export interface CollageRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollageLayout {
  canvas: { width: number; height: number };
  rects: CollageRect[];
}

// No photo-count cap (owner order 22 Dec 2026): grid/strip layouts grow
// rows/columns for any count. Only bigPlus2 is a true spec — exactly 3
// (1 big + 2 small) by construction.
export const COLLAGE_LAYOUTS: Record<CollageLayoutName, { min: number; max: number }> = {
  grid2x2: { min: 2, max: Number.POSITIVE_INFINITY },
  grid3x2: { min: 2, max: Number.POSITIVE_INFINITY },
  grid2x3: { min: 2, max: Number.POSITIVE_INFINITY },
  sideBySide: { min: 2, max: Number.POSITIVE_INFINITY },
  verticalStrip: { min: 2, max: Number.POSITIVE_INFINITY },
  bigPlus2: { min: 3, max: 3 },
};

function gridRects(count: number, cols: number, w: number, h: number, gap: number): CollageRect[] {
  const rows = Math.ceil(count / cols);
  const cellW = (w - gap * (cols + 1)) / cols;
  const cellH = (h - gap * (rows + 1)) / rows;
  const rects: CollageRect[] = [];
  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    rects.push({ x: gap + col * (cellW + gap), y: gap + row * (cellH + gap), width: cellW, height: cellH });
  }
  return rects;
}

/**
 * Compute collage rects for `count` photos (2 or more; bigPlus2 exactly 3)
 * in the given layout on a
 * w×h canvas with `gap` px between photos. Pure.
 * Hand-check: 4 photos, grid2x2, 800×800, gap 10 → four 385×385 cells.
 */
export function computeCollageLayout(
  count: number,
  layout: CollageLayoutName,
  w: number,
  h: number,
  gap: number,
): CollageLayout {
  if (!Number.isInteger(count) || count < 2) {
    throw new Error('Collage needs at least 2 photos');
  }
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0) {
    throw new Error('Canvas width and height must be above 0');
  }
  if (!Number.isFinite(gap) || gap < 0) throw new Error('Gap must be 0 or more');
  const spec = COLLAGE_LAYOUTS[layout];
  if (!spec) throw new Error(`Unknown collage layout: ${String(layout)}`);
  if (count < spec.min || count > spec.max) {
    throw new Error(`Layout ${layout} needs ${spec.min === spec.max ? spec.min : `at least ${spec.min}`} photos`);
  }
  let rects: CollageRect[];
  switch (layout) {
    case 'grid2x2':
      rects = gridRects(count, 2, w, h, gap);
      break;
    case 'grid3x2':
      rects = gridRects(count, 3, w, h, gap);
      break;
    case 'grid2x3':
      rects = gridRects(count, 2, w, h, gap);
      break;
    case 'sideBySide':
      rects = gridRects(count, count, w, h, gap);
      break;
    case 'verticalStrip':
      rects = gridRects(count, 1, w, h, gap);
      break;
    case 'bigPlus2': {
      // 1 big photo on the left (60% wide, full height), 2 small stacked right.
      const bigW = (w - gap * 3) * 0.6;
      const smallW = w - gap * 3 - bigW;
      const smallH = (h - gap * 3) / 2;
      rects = [
        { x: gap, y: gap, width: bigW, height: h - gap * 2 },
        { x: gap * 2 + bigW, y: gap, width: smallW, height: smallH },
        { x: gap * 2 + bigW, y: gap * 2 + smallH, width: smallW, height: smallH },
      ];
      break;
    }
    default:
      throw new Error(`Unknown collage layout: ${String(layout)}`);
  }
  if (rects.some((r) => r.width <= 0 || r.height <= 0)) {
    throw new Error('Gap is too large for this canvas — the photo cells would have no room');
  }
  return { canvas: { width: w, height: h }, rects };
}

/**
 * Source rectangle for cover-fitting an image into a cell: the largest
 * centred part of the image with the cell's aspect ratio. Drawing this
 * source rect into the cell fills it with no stretch and — unlike
 * drawing the whole image scaled up — nothing spills over the gap into
 * neighbouring cells. Pure. Hand-check: 1000x500 into 485x485 ->
 * { x: 250, y: 0, w: 500, h: 500 }.
 */
export function coverCropRect(
  imgWidth: number,
  imgHeight: number,
  cellWidth: number,
  cellHeight: number,
): { x: number; y: number; w: number; h: number } {
  if (![imgWidth, imgHeight, cellWidth, cellHeight].every((v) => Number.isFinite(v) && v > 0)) {
    throw new Error('Image and cell sizes must be positive numbers');
  }
  const cellRatio = cellWidth / cellHeight;
  if (imgWidth / imgHeight > cellRatio) {
    const w = imgHeight * cellRatio;
    return { x: (imgWidth - w) / 2, y: 0, w, h: imgHeight };
  }
  const h = imgWidth / cellRatio;
  return { x: 0, y: (imgHeight - h) / 2, w: imgWidth, h };
}
