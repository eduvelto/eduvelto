// Eduvelto — Crop PDF (PDF batch, final edit quintet, 6 Dec 2026).
//
// Trims the white edges off pages, or keeps one rectangle. Three
// modes (spec §2.15): Auto-detect content (render the page, find the
// non-white edges, add breathing room), Margins (cut a set amount off
// each side), Region (keep one rectangle). The crop changes only the
// page's visible frame (CropBox) — the trimmed area is HIDDEN, not
// deleted, so the crop can be undone later and the file does not
// shrink. That is also why this is NOT a privacy control: hidden text
// can be revealed by resetting the frame (the UI warns and points to
// pdf-redactor).
//
// Rotation-aware: typed edges match the page as seen on screen even
// when the page is stored rotated 90°/270° — the visual rectangle is
// converted to the page's own coordinate space with
// visualRectToCropBox() (pdfVisualCoords.ts). The base box is the
// page's CropBox (what the reader shows), not the MediaBox.
//
// Engine: pdf-lib (dynamic import) + pdf.js render via the shared
// pdfRender.ts helper (auto-detect only).

import { mmToPt, displayedSize } from './pdfPrintLayout';
import { openPdfForRender, renderPdfPages, type ImageDataLike } from './pdfRender';
import { parsePageSelection } from './pdfSplitter';
import { defaultPdfDomDeps, type PdfDomDeps } from './pdfToJpg';
import {
  visualRectToCropBox,
  type MediaBox,
  type VisualRect,
} from './pdfVisualCoords';

export type { VisualRect } from './pdfVisualCoords';

export type CropMode = 'auto' | 'margins' | 'region';
export type CropUnit = 'mm' | 'pt' | 'percent';

export interface CropOptions {
  mode: CropMode;
  /** Unit for the four edge inputs (margins / region). Default 'mm'. */
  unit?: CropUnit;
  /** Margins mode: amount to cut off each side. Region mode: edges
   *  measured from the TOP-LEFT corner (Right > Left, Bottom > Top). */
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
  /** Page list such as "1, 3-5"; empty = every page. */
  pages?: string;
  /** Breathing room added around detected content (auto mode). Default 10 pt. */
  autoPaddingPt?: number;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
  /** Called after each page is processed: (done, total). */
  onProgress?: (done: number, total: number) => void;
}

export interface CropResult {
  blob: Blob;
  pageCount: number;
  /** 1-based pages that were cropped. */
  croppedPages: number[];
  /** 1-based blank pages (auto mode) left alone. */
  skippedBlankPages: number[];
}

/** Pixels darker than this (any channel) count as ink. Same as pdfRender. */
export const CROP_INK_DARK_BELOW = 240;

/**
 * Smallest rectangle holding all ink in the image (inclusive pixel
 * bounds, origin top-left). Returns null when the image holds no ink.
 * Pure.
 */
export function inkBoundingBox(
  imageData: ImageDataLike,
  darkBelow = CROP_INK_DARK_BELOW,
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const { data, width, height } = imageData;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      // A fully transparent pixel reads (0,0,0,0) — black by the
      // channel test alone. Pages rendered without a white
      // background would then look like solid ink and auto-crop
      // would silently keep the whole page (depth8).
      if (
        data[i + 3] > 0 &&
        (data[i] < darkBelow || data[i + 1] < darkBelow || data[i + 2] < darkBelow)
      ) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { minX, minY, maxX, maxY };
}

/** One edge value in the chosen unit -> points, against a page side. */
export function edgeToPt(value: number, unit: CropUnit, pageSidePt: number): number {
  if (unit === 'mm') return mmToPt(value);
  if (unit === 'pt') return value;
  return (value / 100) * pageSidePt;
}

/**
 * Visual rectangle (top-left origin, points) for the margins / region
 * modes, from the four edge inputs. Throws on out-of-range input.
 * Pure — the page size is the DISPLAYED size (rotation applied).
 */
export function rectForEdges(
  mode: 'margins' | 'region',
  unit: CropUnit,
  edges: { top: number; right: number; bottom: number; left: number },
  displayWidth: number,
  displayHeight: number,
): VisualRect {
  const top = edgeToPt(edges.top, unit, displayHeight);
  const right = edgeToPt(edges.right, unit, displayWidth);
  const bottom = edgeToPt(edges.bottom, unit, displayHeight);
  const left = edgeToPt(edges.left, unit, displayWidth);
  for (const [name, v] of [
    ['Top', top],
    ['Right', right],
    ['Bottom', bottom],
    ['Left', left],
  ] as const) {
    if (!Number.isFinite(v) || v < 0) {
      throw new Error(`${name} edge must be 0 or more, got ${edges[name.toLowerCase() as 'top' | 'right' | 'bottom' | 'left']}`);
    }
  }
  if (mode === 'margins') {
    if (left + right >= displayWidth) {
      throw new Error('Left + right margins must be less than the page width');
    }
    if (top + bottom >= displayHeight) {
      throw new Error('Top + bottom margins must be less than the page height');
    }
    return { left, top, right: displayWidth - right, bottom: displayHeight - bottom };
  }
  if (left >= right) {
    throw new Error('Region needs Right greater than Left (both measured from the top-left corner)');
  }
  if (top >= bottom) {
    throw new Error('Region needs Bottom greater than Top (both measured from the top-left corner)');
  }
  if (right > displayWidth || bottom > displayHeight) {
    throw new Error('Region must fit inside the page');
  }
  return { left, top, right, bottom };
}

/** Render one page and find its content rectangle (auto mode). */
export async function detectContentRect(
  pdf: Blob,
  pageNumber: number,
  paddingPt = 10,
  deps?: PdfDomDeps,
): Promise<{ rect: VisualRect | null; displayWidth: number; displayHeight: number }> {
  if (!Number.isFinite(paddingPt) || paddingPt < 0 || paddingPt > 72) {
    throw new Error(`Auto-detect padding must be between 0 and 72 pt, got ${paddingPt}`);
  }
  const usedDeps = deps ?? defaultPdfDomDeps();
  const { doc } = await openPdfForRender(pdf);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > doc.numPages) {
    throw new Error(`Page ${pageNumber} is out of range: this PDF has ${doc.numPages} page(s)`);
  }
  const page = await doc.getPage(pageNumber);
  const scale = 1;
  const viewport = page.getViewport({ scale });
  const width = Math.max(1, Math.round(viewport.width));
  const height = Math.max(1, Math.round(viewport.height));
  const canvas = usedDeps.createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
  const imageData = ctx.getImageData(0, 0, width, height) as unknown as ImageDataLike;
  const box = inkBoundingBox(imageData);
  if (!box) return { rect: null, displayWidth: width, displayHeight: height };
  const pad = paddingPt * scale;
  return {
    rect: {
      left: Math.max(0, box.minX - pad) / scale,
      top: Math.max(0, box.minY - pad) / scale,
      right: Math.min(width, box.maxX + 1 + pad) / scale,
      bottom: Math.min(height, box.maxY + 1 + pad) / scale,
    },
    displayWidth: width,
    displayHeight: height,
  };
}

/** Render one page to a data-URL thumbnail for the crop preview. */
export async function renderPagePreview(
  pdf: Blob,
  pageNumber: number,
  scale = 1,
  deps?: PdfDomDeps,
): Promise<{ dataUrl: string; displayWidth: number; displayHeight: number }> {
  const usedDeps = deps ?? defaultPdfDomDeps();
  const { doc } = await openPdfForRender(pdf);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > doc.numPages) {
    throw new Error(`Page ${pageNumber} is out of range: this PDF has ${doc.numPages} page(s)`);
  }
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const width = Math.max(1, Math.round(viewport.width));
  const height = Math.max(1, Math.round(viewport.height));
  const canvas = usedDeps.createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context for this page');
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
  const dataUrl = canvas.toDataURL?.('image/jpeg', 0.8) ?? '';
  return { dataUrl, displayWidth: width / scale, displayHeight: height / scale };
}

/**
 * Crop the chosen pages of a PDF. Auto mode renders each page and
 * skips blank pages (counted, never cropped). Margins / region modes
 * apply the same rectangle to every chosen page.
 */
export async function cropPdf(pdf: Blob, options: CropOptions): Promise<CropResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const mode = options.mode;
  if (!['auto', 'margins', 'region'].includes(mode)) {
    throw new Error(`Crop mode must be auto, margins or region, got "${mode}"`);
  }
  const unit = options.unit ?? 'mm';
  if (!['mm', 'pt', 'percent'].includes(unit)) {
    throw new Error(`Crop unit must be mm, pt or percent, got "${unit}"`);
  }
  const paddingPt = options.autoPaddingPt ?? 10;
  if (!Number.isFinite(paddingPt) || paddingPt < 0 || paddingPt > 72) {
    throw new Error(`Auto-detect padding must be between 0 and 72 pt, got ${paddingPt}`);
  }
  const { PDFDocument } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = source.getPageCount();
  const wanted =
    options.pages && options.pages.trim() !== ''
      ? parsePageSelection(options.pages, pageCount)
      : source.getPageIndices().map((i) => i + 1);
  const wantedSet = new Set(wanted);

  // Auto mode: detect the content rectangle of each chosen page first.
  const autoRects = new Map<number, VisualRect>();
  const skippedBlankPages: number[] = [];
  if (mode === 'auto') {
    let renderedWanted = 0;
    await renderPdfPages(
      pdf,
      {
        scale: 1,
        maxPages: pageCount,
        deps: options.deps,
        onProgress: () => {
          // Progress is reported per wanted page in onPage below.
        },
      },
      (rendered) => {
        if (!wantedSet.has(rendered.pageNumber)) return;
        renderedWanted += 1;
        options.onProgress?.(renderedWanted, wanted.length * 2);
        const box = inkBoundingBox(rendered.imageData);
        if (!box) {
          skippedBlankPages.push(rendered.pageNumber);
          return;
        }
        const pad = paddingPt;
        autoRects.set(rendered.pageNumber, {
          left: Math.max(0, box.minX - pad),
          top: Math.max(0, box.minY - pad),
          right: Math.min(rendered.width, box.maxX + 1 + pad),
          bottom: Math.min(rendered.height, box.maxY + 1 + pad),
        });
      },
    );
  }

  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, source.getPageIndices());
  const croppedPages: number[] = [];
  let done = mode === 'auto' ? wanted.length : 0;
  const total = wanted.length * (mode === 'auto' ? 2 : 1);
  copied.forEach((page, i) => {
    const pageNo = i + 1;
    if (!wantedSet.has(pageNo)) {
      output.addPage(page);
      return;
    }
    const cropBox = page.getCropBox();
    const box: MediaBox = {
      x: cropBox.x,
      y: cropBox.y,
      width: cropBox.width,
      height: cropBox.height,
    };
    const rotation = page.getRotation().angle;
    const { width: displayWidth, height: displayHeight } = displayedSize(
      box.width,
      box.height,
      rotation,
    );
    let rect: VisualRect | null = null;
    if (mode === 'auto') {
      rect = autoRects.get(pageNo) ?? null;
      done += 1;
      options.onProgress?.(done, total);
    } else {
      rect = rectForEdges(
        mode,
        unit,
        {
          top: options.top ?? 0,
          right: options.right ?? 0,
          bottom: options.bottom ?? 0,
          left: options.left ?? 0,
        },
        displayWidth,
        displayHeight,
      );
    }
    if (rect) {
      const crop = visualRectToCropBox(rect, box, rotation);
      // Clamp inside the existing crop box (never grow the frame).
      const x = Math.max(box.x, crop.x);
      const y = Math.max(box.y, crop.y);
      const right = Math.min(box.x + box.width, crop.x + crop.width);
      const top = Math.min(box.y + box.height, crop.y + crop.height);
      if (right > x && top > y) {
        page.setCropBox(x, y, right - x, top - y);
        // Count only pages whose frame actually shrank — zero
        // margins used to report every page as "cropped" while
        // changing nothing (depth8).
        if (right - x < box.width - 0.5 || top - y < box.height - 0.5) {
          croppedPages.push(pageNo);
        }
      }
    }
    output.addPage(page);
  });
  const bytes = await output.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    pageCount,
    croppedPages,
    skippedBlankPages,
  };
}
