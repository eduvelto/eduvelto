// Eduvelto — Image grid splitter + SVG→PNG size helpers (2 Dec 2026).
//
// Pure geometry for the two image tools: splitting an image into an
// equal grid (cell rectangles, with leftover pixels spread over the
// leading rows/columns so the cells cover the image exactly) and
// sizing a PNG from an SVG's aspect ratio. Canvas rasterization and
// downloads live in the page components.
// Pure logic: no React, no network, no storage.

/** Upload size guard shared by the image tools (10 MB). */
export const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024;

export interface GridCell {
  index: number;
  row: number;
  col: number;
  /** Top-left corner in the source image, in pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Cell rectangles for a rows × cols grid over an image of the given
 * size. Rows/cols must be whole numbers from 1 to 10; image sides must
 * be positive. Returns null for invalid input. When a side does not
 * divide evenly, the leftover pixels go one each to the leading cells
 * (so cells differ by at most 1 px and together cover the whole image).
 * Hand-check: 1000×600 at 2×2 → four 500×300 cells.
 */
export function gridCells(
  imageWidth: number,
  imageHeight: number,
  rows: number,
  cols: number,
): GridCell[] | null {
  if (
    !Number.isInteger(imageWidth) || !Number.isInteger(imageHeight) ||
    !Number.isInteger(rows) || !Number.isInteger(cols) ||
    imageWidth <= 0 || imageHeight <= 0 || rows < 1 || rows > 10 || cols < 1 || cols > 10 ||
    // A grid finer than the pixels would make zero-size pieces,
    // which canvas cannot encode.
    cols > imageWidth || rows > imageHeight
  ) {
    return null;
  }
  const colBase = Math.floor(imageWidth / cols);
  const colRem = imageWidth - colBase * cols;
  const rowBase = Math.floor(imageHeight / rows);
  const rowRem = imageHeight - rowBase * rows;
  const colWidths: number[] = [];
  const colXs: number[] = [];
  let x = 0;
  for (let c = 0; c < cols; c++) {
    const w = colBase + (c < colRem ? 1 : 0);
    colWidths.push(w);
    colXs.push(x);
    x += w;
  }
  const rowHeights: number[] = [];
  const rowYs: number[] = [];
  let y = 0;
  for (let r = 0; r < rows; r++) {
    const h = rowBase + (r < rowRem ? 1 : 0);
    rowHeights.push(h);
    rowYs.push(y);
    y += h;
  }
  const cells: GridCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({
        index: r * cols + c,
        row: r,
        col: c,
        x: colXs[c],
        y: rowYs[r],
        width: colWidths[c],
        height: rowHeights[r],
      });
    }
  }
  return cells;
}

/** Clamps a pixel dimension into 1–8192 (non-numbers become 1). */
export function clampDimension(value: number, min = 1, max = 8192): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

/**
 * PNG size for an SVG of the given aspect, scaled to `targetWidth`
 * with the aspect kept. Returns null for non-positive aspects or
 * widths. Hand-check: a 4:3 SVG at width 1024 → 1024×768.
 */
export function svgPngSize(
  aspectWidth: number,
  aspectHeight: number,
  targetWidth: number,
): { width: number; height: number } | null {
  if (
    !Number.isFinite(aspectWidth) || !Number.isFinite(aspectHeight) || !Number.isFinite(targetWidth) ||
    aspectWidth <= 0 || aspectHeight <= 0 || targetWidth <= 0
  ) {
    return null;
  }
  const width = clampDimension(targetWidth);
  const height = clampDimension(Math.round((width * aspectHeight) / aspectWidth));
  return { width, height };
}

/**
 * Reads an SVG's intrinsic size: width/height attributes first
 * (a trailing "px" is ignored), otherwise the viewBox. Returns null
 * when neither is usable. Units other than px (%, em, …) are ignored
 * so a percentage width is never mistaken for pixels.
 */
export function parseSvgSize(svgText: string): { width: number; height: number } | null {
  const svgTag = svgText.match(/<svg\b[^>]*>/i);
  if (!svgTag) return null;
  const tag = svgTag[0];
  const px = (name: string): number | null => {
    // (?<![-\w]) so stroke-width / data-width are not read as width
    // (depth13: <svg stroke-width="2" viewBox="0 0 400 300"> was
    // sized 2x300-ish instead of from the viewBox).
    const m = tag.match(new RegExp(`(?<![-\\w])${name}\\s*=\\s*["']([0-9]*\\.?[0-9]+)(px)?["']`, 'i'));
    if (!m) return null;
    const value = Number(m[1]);
    return Number.isFinite(value) && value > 0 ? value : null;
  };
  const width = px('width');
  const height = px('height');
  if (width !== null && height !== null) return { width, height };
  const viewBox = tag.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  if (viewBox) {
    const parts = viewBox[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n)) && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }
  return null;
}

/** True when the SVG text contains an <svg> element at all. */
export function looksLikeSvg(svgText: string): boolean {
  return /<svg(?=[\s/>])/i.test(svgText);
}
