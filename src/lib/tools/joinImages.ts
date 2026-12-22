// Eduvelto — Join multiple images tool (pi7 image-tools build, 5 Dec 2026).
//
// Joins 2 or more images into one strip, horizontally or vertically, with a
// gap and a background colour. All processing is 100% in the browser via
// canvas; the images never leave the device. No AI involved.

import { assertImageFile, realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';

export type JoinDirection = 'horizontal' | 'vertical';

export const JOIN_MIN_IMAGES = 2;

export interface JoinImagesOptions {
  direction?: JoinDirection;
  /** Gap between images in px (default 8). */
  gap?: number;
  /** Background colour, e.g. '#ffffff' (default white). */
  background?: string;
  outputType?: 'image/jpeg' | 'image/png' | 'image/webp';
  /** JPG/WebP quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface JoinLayout {
  canvas: { width: number; height: number };
  rects: Rect[];
}

/**
 * Total size + per-image rects for a join. Pure. Images keep their own
 * size and are centred on the cross axis.
 *
 * Hand-checks (gap 10): horizontal [400x300, 200x300] -> canvas
 * 610x300, rects (0,0,400,300) + (410,0,200,300). Vertical [400x300,
 * 400x200] -> canvas 400x510, rects (0,0,400,300) + (0,310,400,200).
 * A shorter image is centred: vertical [400x300, 200x200] -> second
 * rect x = 100.
 */
export function computeJoinLayout(
  sizes: { width: number; height: number }[],
  direction: JoinDirection = 'horizontal',
  gap = 8,
): JoinLayout {
  if (sizes.length < JOIN_MIN_IMAGES) {
    throw new Error(`Join needs at least ${JOIN_MIN_IMAGES} images, got ${sizes.length}`);
  }
  for (const s of sizes) {
    if (!Number.isFinite(s.width) || s.width <= 0 || !Number.isFinite(s.height) || s.height <= 0) {
      throw new Error(`Image dimensions must be positive numbers, got ${s.width}x${s.height}`);
    }
  }
  if (!Number.isFinite(gap) || gap < 0 || gap > 100) {
    throw new Error(`Gap must be between 0 and 100 px, got ${gap}`);
  }
  const g = Math.round(gap);
  if (direction === 'horizontal') {
    const width = sizes.reduce((sum, s) => sum + s.width, 0) + g * (sizes.length - 1);
    const height = Math.max(...sizes.map((s) => s.height));
    let x = 0;
    const rects = sizes.map((s) => {
      const rect = { x, y: Math.round((height - s.height) / 2), w: s.width, h: s.height };
      x += s.width + g;
      return rect;
    });
    return { canvas: { width, height }, rects };
  }
  const width = Math.max(...sizes.map((s) => s.width));
  const height = sizes.reduce((sum, s) => sum + s.height, 0) + g * (sizes.length - 1);
  let y = 0;
  const rects = sizes.map((s) => {
    const rect = { x: Math.round((width - s.width) / 2), y, w: s.width, h: s.height };
    y += s.height + g;
    return rect;
  });
  return { canvas: { width, height }, rects };
}

// Minimal canvas surface this tool needs (structural, injectable for tests).
interface JoinCtx {
  drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  fillStyle?: string;
}
interface JoinCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => JoinCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface JoinImagesDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => JoinCanvas;
}

export interface JoinImagesResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Join the images into one strip and export it. */
export async function renderJoinedImages(
  files: Blob[],
  options: JoinImagesOptions = {},
  deps: JoinImagesDeps = {},
): Promise<JoinImagesResult> {
  if (files.length < JOIN_MIN_IMAGES) {
    throw new Error(`Join needs at least ${JOIN_MIN_IMAGES} images, got ${files.length}`);
  }
  const direction = options.direction ?? 'horizontal';
  const gap = options.gap ?? 8;
  const background = options.background ?? '#ffffff';
  const outputType = options.outputType ?? 'image/jpeg';
  const quality = options.quality ?? 0.92;
  if (!/^#[0-9a-fA-F]{6}$/.test(background)) {
    throw new Error(`Background must be a #rrggbb colour, got "${background}"`);
  }
  if (outputType !== 'image/jpeg' && outputType !== 'image/png' && outputType !== 'image/webp') {
    throw new Error(`outputType must be image/jpeg, image/png or image/webp, got ${outputType}`);
  }
  for (const f of files) assertImageFile(f);
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas =
    deps.createCanvas ??
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as JoinCanvas);
  // Load one by one so a long batch does not decode every photo at once.
  const images = [];
  for (const f of files) images.push(await loadImage(f));
  const sizes = images.map((img) => ({ width: img.naturalWidth, height: img.naturalHeight }));
  const rawLayout = computeJoinLayout(sizes, direction, gap);
  // Crash-safe canvas cap (processing cap, not a file/count reject):
  // a very long strip is scaled down proportionally to fit.
  const JOIN_MAX_CANVAS_SIDE = 16384;
  const JOIN_MAX_CANVAS_PIXELS = 64_000_000;
  const scale = Math.min(
    1,
    JOIN_MAX_CANVAS_SIDE / Math.max(rawLayout.canvas.width, rawLayout.canvas.height),
    Math.sqrt(JOIN_MAX_CANVAS_PIXELS / (rawLayout.canvas.width * rawLayout.canvas.height)),
  );
  const layout = scale >= 1 ? rawLayout : {
    canvas: {
      width: Math.max(1, Math.floor(rawLayout.canvas.width * scale)),
      height: Math.max(1, Math.floor(rawLayout.canvas.height * scale)),
    },
    rects: rawLayout.rects.map((r) => ({
      x: Math.floor(r.x * scale), y: Math.floor(r.y * scale),
      w: Math.max(1, Math.floor(r.w * scale)), h: Math.max(1, Math.floor(r.h * scale)),
    })),
  };
  const canvas = createCanvas(layout.canvas.width, layout.canvas.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw these images');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, layout.canvas.width, layout.canvas.height);
  images.forEach((img, i) => {
    const r = layout.rects[i];
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
  });
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for these images'))),
      outputType,
      quality,
    );
  });
  return { blob, width: layout.canvas.width, height: layout.canvas.height };
}
