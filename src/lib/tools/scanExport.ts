// Eduvelto — Doc Scanner image export (v0.2.8, audit Phase 1 / S1).
//
// CamScanner parity the owner ordered (11 Dec 2026): alongside "Save
// as PDF", the scanner offers "Save as image" — JPG/PNG per page and
// all pages in a ZIP. The exported pixels are exactly what the PDF
// would contain: the same render pipeline (warp → crop → trim →
// rotate → erase → enhance) in scanToPdf.ts, shared via
// renderScanPageCanvas().
//
// No new dependency (jszip is already in the tree). The caller owns
// the download path: in the app, downloadBlob() (pdfSample) already
// routes through downloadBlobInApp (Filesystem cache + Share sheet),
// so image saves work in the APK the same way the PDF save does
// (v0.2.7 finding A1 — plain blob anchors silently fail in-app).

import JSZip from 'jszip';
import { renderScanPageCanvas, type ScanEditState } from './scanToPdf';

/** Image formats the scanner exports. */
export type ScanImageFormat = 'jpg' | 'png';

export function scanImageMime(format: ScanImageFormat): string {
  return format === 'png' ? 'image/png' : 'image/jpeg';
}

/** "scan" + page 1 + jpg -> "scan-page-1.jpg". Sanitised, never empty. Pure. */
export function scanImageFileName(
  baseName: string,
  pageNumber: number,
  format: ScanImageFormat,
): string {
  const base =
    (baseName || 'scan')
      .trim()
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, ' ')
      .trim() || 'scan';
  const n = Math.max(1, Math.floor(pageNumber) || 1);
  return `${base}-page-${n}.${format}`;
}

/** "scan" + jpg -> "scan-all-jpg.zip". Pure. */
export function scanImagesZipName(baseName: string, format: ScanImageFormat): string {
  const base =
    (baseName || 'scan')
      .trim()
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, ' ')
      .trim() || 'scan';
  return `${base}-all-${format}.zip`;
}

/**
 * Render one edited page to a JPG/PNG Blob — the finished pixels,
 * not the raw photo. Browser-only (needs a canvas).
 */
export async function pageImageBlob(
  dataUrl: string,
  edit: ScanEditState,
  format: ScanImageFormat,
  watermark = '',
): Promise<Blob> {
  const { canvas } = await renderScanPageCanvas(dataUrl, edit);
  if (watermark.trim()) drawWatermark(canvas, watermark.trim());
  const blob = await new Promise<Blob | null>((resolve) => {
    if (format === 'png') canvas.toBlob(resolve, 'image/png');
    else canvas.toBlob(resolve, 'image/jpeg', 0.92);
  });
  if (!blob) throw new Error('Could not render the page as an image');
  return blob;
}

/**
 * Opt-in watermark (audit S14): the user's own text, drawn diagonally
 * across the centre at low opacity. Only ever applied when the user
 * typed text and pressed an export button — never a default.
 */
export function drawWatermark(canvas: HTMLCanvasElement, text: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx || !text) return;
  const size = Math.max(24, Math.round(canvas.width / 14));
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 6);
  ctx.font = `700 ${size}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#444444';
  ctx.fillText(text, 0, 0, canvas.width * 1.1);
  ctx.restore();
}

/** Grid layout for a doc collage (audit S13). Pure. */
export function collageLayout(
  pageCount: number,
  cellW: number,
  cellH: number,
  gap = 16,
): { cols: number; rows: number; width: number; height: number } {
  const n = Math.max(1, Math.floor(pageCount) || 1);
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return {
    cols,
    rows,
    width: cols * cellW + (cols + 1) * gap,
    height: rows * cellH + (rows + 1) * gap,
  };
}

/**
 * Combine all pages into ONE image (audit S13 doc collage) — each
 * page rendered through the same pipeline, scaled to a common cell
 * height, laid out in a grid on white. Browser-only.
 */
export async function exportScanCollage(
  pages: ScanExportPage[],
  format: ScanImageFormat,
  watermark = '',
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  if (pages.length === 0) throw new Error('exportScanCollage needs at least one page');
  const rendered: HTMLCanvasElement[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    const { canvas } = await renderScanPageCanvas(pages[i].dataUrl, pages[i].edit);
    rendered.push(canvas);
    onProgress?.(i + 1, pages.length);
  }
  const cellH = 1200;
  const widths = rendered.map((c) => Math.round((c.width / c.height) * cellH));
  const cellW = Math.max(...widths);
  const gap = 16;
  const { cols, width, height } = collageLayout(rendered.length, cellW, cellH, gap);
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) throw new Error('Could not render the collage');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  rendered.forEach((c, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = gap + col * (cellW + gap) + Math.round((cellW - widths[i]) / 2);
    const y = gap + row * (cellH + gap);
    ctx.drawImage(c, x, y, widths[i], cellH);
  });
  if (watermark.trim()) drawWatermark(out, watermark.trim());
  const blob = await new Promise<Blob | null>((resolve) => {
    if (format === 'png') out.toBlob(resolve, 'image/png');
    else out.toBlob(resolve, 'image/jpeg', 0.92);
  });
  if (!blob) throw new Error('Could not render the collage');
  return blob;
}

/** One ZIP blob from rendered page files (name + bytes). Pure except JSZip. */
export async function buildImagesZip(
  files: { name: string; blob: Blob }[],
  format: ScanImageFormat,
): Promise<Blob> {
  if (files.length === 0) throw new Error('buildImagesZip needs at least one file');
  const zip = new JSZip();
  for (const file of files) zip.file(file.name, file.blob);
  // JPGs are already compressed (STORE); PNGs compress well (DEFLATE).
  return zip.generateAsync({
    type: 'blob',
    compression: format === 'jpg' ? 'STORE' : 'DEFLATE',
  });
}

export interface ScanExportPage {
  dataUrl: string;
  edit: ScanEditState;
}

/**
 * Render every page and zip them, one file per page. Browser-only.
 * onProgress fires (done, total) after each page renders, so the UI
 * can show "Preparing pages… 2 / 5".
 */
export async function exportScanPagesZip(
  pages: ScanExportPage[],
  format: ScanImageFormat,
  baseName = 'scan',
  onProgress?: (done: number, total: number) => void,
  watermark = '',
): Promise<Blob> {
  if (pages.length === 0) throw new Error('exportScanPagesZip needs at least one page');
  const files: { name: string; blob: Blob }[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    const blob = await pageImageBlob(pages[i].dataUrl, pages[i].edit, format, watermark);
    files.push({ name: scanImageFileName(baseName, i + 1, format), blob });
    onProgress?.(i + 1, pages.length);
  }
  return buildImagesZip(files, format);
}
