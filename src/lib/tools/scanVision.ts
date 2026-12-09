// Eduvelto — Doc Scanner vision engine (v2 Phase 1, 9 Dec 2026).
//
// The jscanify pipeline in pure TypeScript, no heavy dependency:
// downscale → grayscale → blur → Otsu threshold (both polarities) →
// largest connected component → convex hull → Douglas–Peucker quad →
// corner order + score. The detector sits behind `detectDocumentQuad`
// so OpenCV.js can replace it later (see ARCHITECTURE.md §Phase 1)
// without touching the UI, the `VisionQuad` type, or the pipeline.
//
// Everything here is pure and node-testable: detection and warp work on
// `ImageDataLike`, never on a live canvas. The only browser-only helper
// is `warpQuadToDataUrl`, which is a thin canvas wrapper.

import type { ImageDataLike } from './pdfRender';

/** A point in normalised (0..1) image coordinates. */
export interface VisionPoint {
  x: number;
  y: number;
}

/** A detected document outline: four corners, normalised 0..1. */
export interface VisionQuad {
  tl: VisionPoint;
  tr: VisionPoint;
  br: VisionPoint;
  bl: VisionPoint;
}

/** BT.601 luminance (same weights as pdfRender's grayscaleValue). Pure. */
export function visionLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Order four unordered corners into top-left / top-right / bottom-right /
 * bottom-left (sum-and-difference method). Pure.
 */
export function orderQuadPoints(points: VisionPoint[]): VisionQuad {
  if (points.length !== 4) {
    throw new Error(`orderQuadPoints needs exactly 4 points, got ${points.length}`);
  }
  const bySum = [...points].sort((a, b) => a.x + a.y - (b.x + b.y));
  const byDiff = [...points].sort((a, b) => a.x - a.y - (b.x - b.y));
  const tl = bySum[0];
  const br = bySum[3];
  const tr = byDiff[3];
  const bl = byDiff[0];
  return { tl, tr, br, bl };
}

/** Shoelace area of a quad, in pixel coordinates. Pure. */
export function quadPixelArea(quad: VisionQuad, width: number, height: number): number {
  const p = [quad.tl, quad.tr, quad.br, quad.bl].map((pt) => ({
    x: pt.x * width,
    y: pt.y * height,
  }));
  let area = 0;
  for (let i = 0; i < 4; i += 1) {
    const a = p[i];
    const b = p[(i + 1) % 4];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area) / 2;
}

/** True when the four corners turn the same way (convex, no bow-tie). Pure. */
export function isConvexQuad(quad: VisionQuad): boolean {
  const p = [quad.tl, quad.tr, quad.br, quad.bl];
  let sign = 0;
  for (let i = 0; i < 4; i += 1) {
    const a = p[i];
    const b = p[(i + 1) % 4];
    const c = p[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (cross === 0) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (sign !== s) return false;
  }
  return sign !== 0;
}

/** Shortest edge of the quad, as a fraction of the frame's longest side. Pure. */
export function quadMinEdgeFraction(quad: VisionQuad, width: number, height: number): number {
  const p = [quad.tl, quad.tr, quad.br, quad.bl].map((pt) => ({ x: pt.x * width, y: pt.y * height }));
  const longest = Math.max(width, height);
  let min = Infinity;
  for (let i = 0; i < 4; i += 1) {
    const a = p[i];
    const b = p[(i + 1) % 4];
    min = Math.min(min, Math.hypot(b.x - a.x, b.y - a.y));
  }
  return min / longest;
}

/**
 * Score a candidate quad (0..1): area share, convexity, edge length.
 * A real document is a large convex quad; a speck or a sliver scores low.
 * Pure.
 */
export function scoreQuad(quad: VisionQuad, width: number, height: number): number {
  if (!isConvexQuad(quad)) return 0;
  const frame = width * height;
  const areaShare = quadPixelArea(quad, width, height) / frame;
  // Too small to be a page; too big to need a warp at all (a page
  // filling the frame is captured as-is — returning it would only
  // "detect" the frame itself, which also beats real pages in
  // score). Reject both.
  if (areaShare < 0.05 || areaShare > 0.97) return 0;
  const minEdge = quadMinEdgeFraction(quad, width, height);
  if (minEdge < 0.1) return 0;
  // Area share is the main signal; a full-frame page scores ~1.
  return Math.min(1, areaShare * 1.1) * (minEdge >= 0.2 ? 1 : 0.7 + minEdge);
}

/**
 * Solve for the 3×3 homography (8 unknowns, h33 = 1) mapping `src` to
 * `dst` (four point pairs). Returns the matrix row-major, or null when
 * the system is degenerate. Pure.
 */
export function solveHomography(src: VisionPoint[], dst: VisionPoint[]): number[] | null {
  if (src.length !== 4 || dst.length !== 4) return null;
  // 8 equations: for each pair, [x y 1 0 0 0 -x'·x -x'·y] · h = x'
  //                              [0 0 0 x y 1 -y'·x -y'·y] · h = y'
  const a: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i += 1) {
    const { x, y } = src[i];
    const { x: xp, y: yp } = dst[i];
    a.push([x, y, 1, 0, 0, 0, -xp * x, -xp * y]);
    b.push(xp);
    a.push([0, 0, 0, x, y, 1, -yp * x, -yp * y]);
    b.push(yp);
  }
  // Gaussian elimination with partial pivoting.
  const n = 8;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return null;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const factor = m[r][col] / m[col][col];
      for (let c = col; c <= n; c += 1) m[r][c] -= factor * m[col][c];
    }
  }
  const h = m.map((row, i) => row[n] / m[i][i]);
  return [...h, 1];
}

/** Apply a homography to one point. Pure. */
export function applyHomography(h: number[], x: number, y: number): VisionPoint {
  const w = h[6] * x + h[7] * y + h[8];
  if (Math.abs(w) < 1e-12) return { x: 0, y: 0 };
  return {
    x: (h[0] * x + h[1] * y + h[2]) / w,
    y: (h[3] * x + h[4] * y + h[5]) / w,
  };
}

/** Output size of a rectified quad: mean edge lengths, capped at maxEdge. Pure. */
export function quadOutputSize(
  quad: VisionQuad,
  width: number,
  height: number,
  maxEdge = 2400,
): { width: number; height: number } {
  const px = (p: VisionPoint): VisionPoint => ({ x: p.x * width, y: p.y * height });
  const tl = px(quad.tl);
  const tr = px(quad.tr);
  const br = px(quad.br);
  const bl = px(quad.bl);
  const topW = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const botW = Math.hypot(br.x - bl.x, br.y - bl.y);
  const leftH = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const rightH = Math.hypot(br.x - tr.x, br.y - tr.y);
  const outW = Math.max(1, Math.round((topW + botW) / 2));
  const outH = Math.max(1, Math.round((leftH + rightH) / 2));
  const longest = Math.max(outW, outH);
  if (longest <= maxEdge) return { width: outW, height: outH };
  const scale = maxEdge / longest;
  return { width: Math.max(1, Math.round(outW * scale)), height: Math.max(1, Math.round(outH * scale)) };
}

/**
 * Perspective-warp a quad into a rectangle: for every output pixel, map
 * back through the inverse homography and bilinearly sample the source.
 * Pixels outside the quad become white. Pure.
 */
export function warpQuadToImageData(
  image: ImageDataLike,
  quad: VisionQuad,
  outWidth: number,
  outHeight: number,
): ImageDataLike {
  const { data, width, height } = image;
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  const dst: VisionPoint[] = [
    { x: 0, y: 0 },
    { x: outWidth - 1, y: 0 },
    { x: outWidth - 1, y: outHeight - 1 },
    { x: 0, y: outHeight - 1 },
  ];
  const src: VisionPoint[] = [
    { x: quad.tl.x * width, y: quad.tl.y * height },
    { x: quad.tr.x * width, y: quad.tr.y * height },
    { x: quad.br.x * width, y: quad.br.y * height },
    { x: quad.bl.x * width, y: quad.bl.y * height },
  ];
  const h = solveHomography(dst, src);
  if (!h) {
    // Degenerate quad: return a white page rather than garbage.
    for (let i = 0; i < out.length; i += 4) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = 255;
    }
    return { data: out, width: outWidth, height: outHeight };
  }
  const sample = (sx: number, sy: number, ch: number): number => {
    const x0 = Math.floor(sx);
    const y0 = Math.floor(sy);
    const x1 = Math.min(width - 1, x0 + 1);
    const y1 = Math.min(height - 1, y0 + 1);
    const fx = sx - x0;
    const fy = sy - y0;
    const at = (x: number, y: number): number => data[(y * width + x) * 4 + ch];
    const top = at(x0, y0) * (1 - fx) + at(x1, y0) * fx;
    const bottom = at(x0, y1) * (1 - fx) + at(x1, y1) * fx;
    return top * (1 - fy) + bottom * fy;
  };
  for (let y = 0; y < outHeight; y += 1) {
    for (let x = 0; x < outWidth; x += 1) {
      const p = applyHomography(h, x, y);
      const i = (y * outWidth + x) * 4;
      // The homography maps the output rect onto the quad, so every
      // pixel belongs to the quad; the corners sit at `width` (not
      // `width - 1`), so edge samples land a fraction past the last
      // pixel — clamp them instead of painting white. Only a grossly
      // out-of-range mapping (a broken homography) paints white.
      if (p.x < -1 || p.y < -1 || p.x > width + 1 || p.y > height + 1) {
        out[i] = 255;
        out[i + 1] = 255;
        out[i + 2] = 255;
      } else {
        const sx = Math.min(width - 1, Math.max(0, p.x));
        const sy = Math.min(height - 1, Math.max(0, p.y));
        out[i] = Math.round(sample(sx, sy, 0));
        out[i + 1] = Math.round(sample(sx, sy, 1));
        out[i + 2] = Math.round(sample(sx, sy, 2));
      }
      out[i + 3] = 255;
    }
  }
  return { data: out, width: outWidth, height: outHeight };
}

// ---- detection internals (all pure) ----

/** Grayscale plane of an image (0..255). Pure. */
function grayscalePlane(image: ImageDataLike): { gray: Uint8ClampedArray; width: number; height: number } {
  const { data, width, height } = image;
  const gray = new Uint8ClampedArray(width * height);
  for (let i = 0; i < width * height; i += 1) {
    gray[i] = Math.round(visionLuminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]));
  }
  return { gray, width, height };
}

/** 3×3 Gaussian blur (kernel [1,2,1;2,4,2;1,2,1]/16), in place on a plane. Pure. */
function blurPlane(gray: Uint8ClampedArray, width: number, height: number): void {
  const src = new Uint8ClampedArray(gray);
  const at = (x: number, y: number): number => src[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      gray[y * width + x] = Math.round(
        (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1) +
          2 * at(x - 1, y) + 4 * at(x, y) + 2 * at(x + 1, y) +
          at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) / 16,
      );
    }
  }
}

/** Otsu's threshold for a grayscale plane. Pure. */
function otsuLevel(gray: Uint8ClampedArray): number {
  const histogram = new Array<number>(256).fill(0);
  for (const v of gray) histogram[v] += 1;
  const pixels = gray.length;
  let sum = 0;
  for (let v = 0; v < 256; v += 1) sum += v * histogram[v];
  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;
  for (let v = 0; v < 256; v += 1) {
    wB += histogram[v];
    if (wB === 0) continue;
    const wF = pixels - wB;
    if (wF === 0) break;
    sumB += v * histogram[v];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxVar) {
      maxVar = between;
      threshold = v;
    }
  }
  return threshold;
}

/**
 * Largest 4-connected component of a binary plane (true = foreground).
 * Returns its pixel indices, or an empty array when the plane is empty.
 * Iterative stack flood fill; the biggest component wins. Pure.
 */
function largestComponent(mask: Uint8Array, width: number, height: number): number[] {
  const seen = new Uint8Array(width * height);
  let best: number[] = [];
  const stack: number[] = [];
  for (let start = 0; start < width * height; start += 1) {
    if (!mask[start] || seen[start]) continue;
    const comp: number[] = [];
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    while (stack.length > 0) {
      const cur = stack.pop() as number;
      comp.push(cur);
      const x = cur % width;
      const y = Math.floor(cur / width);
      if (x > 0 && mask[cur - 1] && !seen[cur - 1]) {
        seen[cur - 1] = 1;
        stack.push(cur - 1);
      }
      if (x < width - 1 && mask[cur + 1] && !seen[cur + 1]) {
        seen[cur + 1] = 1;
        stack.push(cur + 1);
      }
      if (y > 0 && mask[cur - width] && !seen[cur - width]) {
        seen[cur - width] = 1;
        stack.push(cur - width);
      }
      if (y < height - 1 && mask[cur + width] && !seen[cur + width]) {
        seen[cur + width] = 1;
        stack.push(cur + width);
      }
    }
    if (comp.length > best.length) best = comp;
  }
  return best;
}

/** Boundary pixels of a component set (a pixel with a non-member 4-neighbour). Pure. */
function componentBoundary(comp: number[], width: number, height: number): VisionPoint[] {
  const inSet = new Set(comp);
  const boundary: VisionPoint[] = [];
  for (const idx of comp) {
    const x = idx % width;
    const y = Math.floor(idx / width);
    const outside =
      x === 0 || y === 0 || x === width - 1 || y === height - 1 ||
      !inSet.has(idx - 1) || !inSet.has(idx + 1) || !inSet.has(idx - width) || !inSet.has(idx + width);
    if (outside) boundary.push({ x, y });
  }
  return boundary;
}

/** Andrew monotone-chain convex hull of 2D points (returns hull in order). Pure. */
function convexHull(points: VisionPoint[]): VisionPoint[] {
  const pts = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o: VisionPoint, a: VisionPoint, b: VisionPoint): number =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: VisionPoint[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: VisionPoint[] = [];
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

/** Perpendicular distance from point p to the line through a–b. Pure. */
function pointLineDistance(p: VisionPoint, a: VisionPoint, b: VisionPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
}

/** Douglas–Peucker on one open chain (inclusive endpoints). Pure. */
function douglasPeucker(chain: VisionPoint[], epsilon: number): VisionPoint[] {
  if (chain.length <= 2) return [...chain];
  let maxDist = 0;
  let index = 0;
  for (let i = 1; i < chain.length - 1; i += 1) {
    const d = pointLineDistance(chain[i], chain[0], chain[chain.length - 1]);
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }
  if (maxDist <= epsilon) return [chain[0], chain[chain.length - 1]];
  const left = douglasPeucker(chain.slice(0, index + 1), epsilon);
  const right = douglasPeucker(chain.slice(index), epsilon);
  return [...left.slice(0, -1), ...right];
}

/**
 * Approximate a convex hull polygon to a quad. Splits the closed hull at
 * its diameter endpoints (the farthest pair — for a document these are
 * opposite corners, never mid-edge points), runs Douglas–Peucker on
 * both chains, and retries with larger epsilons until exactly 4
 * vertices remain. Returns the four corners (unordered) or null. Pure.
 *
 * (Splitting at the leftmost/rightmost points is WRONG: a rasterised
 * edge can put several hull points at the same extreme x, and the
 * first one may sit mid-edge — the true corner then lies within the
 * DP epsilon of the chord and is swallowed. The diameter endpoints
 * are always corners.)
 */
function hullToQuad(hull: VisionPoint[]): VisionPoint[] | null {
  if (hull.length < 4) return null;
  const perimeter = (() => {
    let p = 0;
    for (let i = 0; i < hull.length; i += 1) {
      const a = hull[i];
      const b = hull[(i + 1) % hull.length];
      p += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return p;
  })();
  let endA = 0;
  let endB = 0;
  let maxD = -1;
  for (let i = 0; i < hull.length; i += 1) {
    for (let j = i + 1; j < hull.length; j += 1) {
      const d = (hull[i].x - hull[j].x) ** 2 + (hull[i].y - hull[j].y) ** 2;
      if (d > maxD) {
        maxD = d;
        endA = i;
        endB = j;
      }
    }
  }
  const chainA: VisionPoint[] = [];
  for (let i = endA; ; i = (i + 1) % hull.length) {
    chainA.push(hull[i]);
    if (i === endB) break;
  }
  const chainB: VisionPoint[] = [];
  for (let i = endB; ; i = (i + 1) % hull.length) {
    chainB.push(hull[i]);
    if (i === endA) break;
  }
  for (const frac of [0.01, 0.02, 0.03, 0.05, 0.08]) {
    const eps = frac * perimeter;
    const approx = [...douglasPeucker(chainA, eps), ...douglasPeucker(chainB, eps)];
    // Both chains share the two split endpoints; dedupe them.
    const unique = approx.filter(
      (p, i) => approx.findIndex((q) => q.x === p.x && q.y === p.y) === i,
    );
    if (unique.length === 4) return unique;
    if (unique.length < 4) return null;
  }
  return null;
}

/** Downscale an image to at most `maxEdge` on the longest side (nearest). Pure. */
function downscale(image: ImageDataLike, maxEdge: number): ImageDataLike {
  const { data, width, height } = image;
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return image;
  const scale = maxEdge / longest;
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const sx = Math.min(width - 1, Math.floor(x / scale));
      const sy = Math.min(height - 1, Math.floor(y / scale));
      const si = (sy * width + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = data[si];
      out[di + 1] = data[si + 1];
      out[di + 2] = data[si + 2];
      out[di + 3] = 255;
    }
  }
  return { data: out, width: w, height: h };
}

/**
 * Detect the document outline in a photo: the largest bright-or-dark
 * region's convex hull approximated to a quad. Returns normalised corners
 * (tl/tr/br/bl) or null when nothing document-like is found — a null is
 * normal (cluttered background, low contrast) and the caller must fall
 * back to manual crop, never block the capture. Pure.
 */
export function detectDocumentQuad(
  image: ImageDataLike,
  opts: { maxEdge?: number } = {},
): VisionQuad | null {
  const small = downscale(image, opts.maxEdge ?? 480);
  const { gray, width, height } = grayscalePlane(small);
  blurPlane(gray, width, height);
  const level = otsuLevel(gray);
  let best: VisionQuad | null = null;
  let bestScore = 0;
  for (const bright of [true, false]) {
    const mask = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i += 1) {
      mask[i] = bright ? (gray[i] > level ? 1 : 0) : (gray[i] <= level ? 1 : 0);
    }
    const comp = largestComponent(mask, width, height);
    if (comp.length < width * height * 0.05) continue;
    const boundary = componentBoundary(comp, width, height);
    if (boundary.length < 4) continue;
    const hull = convexHull(boundary);
    const corners = hullToQuad(hull);
    if (!corners) continue;
    const quad = orderQuadPoints(
      corners.map((p) => ({ x: p.x / width, y: p.y / height })),
    );
    const score = scoreQuad(quad, width, height);
    if (score > bestScore) {
      bestScore = score;
      best = quad;
    }
  }
  return bestScore > 0 ? best : null;
}

/**
 * Warp a quad to a rectangle and return a JPEG data URL (browser-only
 * canvas wrapper around the pure `warpQuadToImageData`). Pure core,
 * DOM edge.
 */
export function warpQuadToDataUrl(
  image: ImageDataLike,
  quad: VisionQuad,
  outWidth: number,
  outHeight: number,
): { dataUrl: string; width: number; height: number } {
  if (typeof document === 'undefined') {
    throw new Error('Doc Scanner vision needs a browser');
  }
  const warped = warpQuadToImageData(image, quad, outWidth, outHeight);
  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create a canvas for the warped page');
  ctx.putImageData(new ImageData(new Uint8ClampedArray(warped.data), outWidth, outHeight), 0, 0);
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.92), width: outWidth, height: outHeight };
}
