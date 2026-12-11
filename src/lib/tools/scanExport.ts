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
): Promise<Blob> {
  const { canvas } = await renderScanPageCanvas(dataUrl, edit);
  const blob = await new Promise<Blob | null>((resolve) => {
    if (format === 'png') canvas.toBlob(resolve, 'image/png');
    else canvas.toBlob(resolve, 'image/jpeg', 0.92);
  });
  if (!blob) throw new Error('Could not render the page as an image');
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
): Promise<Blob> {
  if (pages.length === 0) throw new Error('exportScanPagesZip needs at least one page');
  const files: { name: string; blob: Blob }[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    const blob = await pageImageBlob(pages[i].dataUrl, pages[i].edit, format);
    files.push({ name: scanImageFileName(baseName, i + 1, format), blob });
    onProgress?.(i + 1, pages.length);
  }
  return buildImagesZip(files, format);
}
