// Unit tests for the Doc Scanner image export (v0.2.8, audit Phase 1 / S1).
// Runs in plain Node (test:unit) — the canvas render path needs a
// browser, so it is asserted to throw here; the pure helpers and the
// ZIP assembly are tested for real. The live probe covers the real
// render (edited pixels -> JPG/PNG/ZIP downloads).
// Run: npx vitest run src/lib/__tests__/tools/scanExport.test.ts --environment node
import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import {
  buildImagesZip,
  collageLayout,
  exportScanCollage,
  exportScanPagesZip,
  pageImageBlob,
  scanImageFileName,
  scanImageMime,
  scanImagesZipName,
} from '../../tools/scanExport';
import { DEFAULT_SCAN_EDIT } from '../../tools/scanToPdf';

describe('scanImageFileName', () => {
  it('names pages as scan-page-N.ext', () => {
    expect(scanImageFileName('scan', 1, 'jpg')).toBe('scan-page-1.jpg');
    expect(scanImageFileName('scan', 2, 'png')).toBe('scan-page-2.png');
  });

  it('clamps page numbers to at least 1 and sanitises the base', () => {
    expect(scanImageFileName('scan', 0, 'jpg')).toBe('scan-page-1.jpg');
    expect(scanImageFileName('my/scan:1', 3, 'png')).toBe('my-scan-1-page-3.png');
    expect(scanImageFileName('', 1, 'jpg')).toBe('scan-page-1.jpg');
    expect(scanImageFileName('   ', 1, 'jpg')).toBe('scan-page-1.jpg');
  });
});

describe('scanImagesZipName', () => {
  it('names the zip per format', () => {
    expect(scanImagesZipName('scan', 'jpg')).toBe('scan-all-jpg.zip');
    expect(scanImagesZipName('scan', 'png')).toBe('scan-all-png.zip');
  });
});

describe('scanImageMime', () => {
  it('maps formats to MIME types', () => {
    expect(scanImageMime('jpg')).toBe('image/jpeg');
    expect(scanImageMime('png')).toBe('image/png');
  });
});

describe('buildImagesZip', () => {
  it('zips one file per page with the right names and bytes', async () => {
    const first = new Blob(['fake-jpg-bytes'], { type: 'image/jpeg' });
    const second = new Blob(['fake-png-bytes'], { type: 'image/png' });
    const zipBlob = await buildImagesZip(
      [
        { name: 'scan-page-1.jpg', blob: first },
        { name: 'scan-page-2.png', blob: second },
      ],
      'jpg',
    );
    expect(zipBlob.type).toBe('application/zip');
    const zip = await JSZip.loadAsync(zipBlob);
    const names = Object.keys(zip.files).sort();
    expect(names).toEqual(['scan-page-1.jpg', 'scan-page-2.png']);
    expect(await zip.files['scan-page-1.jpg'].async('string')).toBe('fake-jpg-bytes');
    expect(await zip.files['scan-page-2.png'].async('string')).toBe('fake-png-bytes');
  });

  it('refuses an empty file list', async () => {
    await expect(buildImagesZip([], 'jpg')).rejects.toThrow('at least one file');
  });
});

describe('browser-only render path', () => {
  it('pageImageBlob throws outside a browser (no document/canvas)', async () => {
    await expect(
      pageImageBlob('data:image/jpeg;base64,/9j/', DEFAULT_SCAN_EDIT, 'jpg'),
    ).rejects.toThrow('Doc Scanner needs a browser');
  });

  it('exportScanPagesZip refuses an empty page list', async () => {
    await expect(exportScanPagesZip([], 'png')).rejects.toThrow('at least one page');
  });
});

describe('collageLayout (audit S13)', () => {
  it('lays out a near-square grid with gaps', () => {
    expect(collageLayout(1, 800, 1200)).toEqual({ cols: 1, rows: 1, width: 832, height: 1232 });
    expect(collageLayout(4, 800, 1200)).toEqual({ cols: 2, rows: 2, width: 1648, height: 2448 });
    expect(collageLayout(5, 800, 1200).cols).toBe(3);
    expect(collageLayout(5, 800, 1200).rows).toBe(2);
  });

  it('exportScanCollage refuses an empty page list', async () => {
    await expect(exportScanCollage([], 'jpg')).rejects.toThrow('at least one page');
  });
});
