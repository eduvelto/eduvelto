// Slice 2b — Extract Images from PDF tests (real pdf-lib fixtures;
// PNG fixtures are built byte-by-byte with node:zlib so the test
// does not depend on a browser canvas).
import { describe, it, expect } from 'vitest';
import { deflateSync } from 'node:zlib';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  extractPdfImages,
  imageFileName,
  unfilterPredictors,
} from '../../tools/pdfImageExtractor';
import { fakeRenderDeps, tinyJpegBytes } from './pdfRenderFakeDeps';

// --- Minimal valid PNG builder (RGB, 8-bit, filter 0 per row) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const crcData = new Uint8Array(typeBytes.length + data.length);
  crcData.set(typeBytes);
  crcData.set(data, typeBytes.length);
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(typeBytes, 4);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(crcData));
  return out;
}

function makePng(width: number, height: number, r: number, g: number, b: number): Uint8Array {
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width);
  dv.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  const raw = new Uint8Array(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0;
    for (let x = 0; x < width; x++) {
      const o = y * (1 + width * 3) + 1 + x * 3;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
    }
  }
  const parts = [
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', new Uint8Array(deflateSync(raw))),
    pngChunk('IEND', new Uint8Array(0)),
  ];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

async function makePngPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const photo = await doc.embedPng(makePng(120, 80, 200, 30, 30));
  const icon = await doc.embedPng(makePng(10, 10, 10, 60, 44));
  const page = doc.addPage([595, 842]);
  page.drawText('With images', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  page.drawImage(photo, { x: 50, y: 550, width: 240, height: 160 });
  page.drawImage(icon, { x: 50, y: 500, width: 10, height: 10 });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeJpegPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const img = await doc.embedJpg(tinyJpegBytes());
  const page = doc.addPage([595, 842]);
  page.drawImage(img, { x: 50, y: 600, width: 100, height: 100 });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeSharedImagePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const photo = await doc.embedPng(makePng(64, 64, 30, 120, 30));
  const p1 = doc.addPage([595, 842]);
  p1.drawImage(photo, { x: 50, y: 600, width: 128, height: 128 });
  const p2 = doc.addPage([595, 842]);
  p2.drawImage(photo, { x: 50, y: 600, width: 128, height: 128 });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeTextOnlyPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('No images here', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('imageFileName', () => {
  it('names jpeg/png/jp2 files in order', () => {
    expect(imageFileName(1, 'jpeg')).toBe('image-1.jpg');
    expect(imageFileName(2, 'png')).toBe('image-2.png');
    expect(imageFileName(3, 'jp2')).toBe('image-3.jp2');
  });
});

describe('unfilterPredictors (pure)', () => {
  it('predictor 1 passes samples through untouched', () => {
    const samples = new Uint8Array([10, 20, 30, 40]);
    expect(unfilterPredictors(samples, 1, 2, 2)).toBe(samples);
  });

  it('predictor 2 (TIFF) is unsupported', () => {
    expect(unfilterPredictors(new Uint8Array([1, 2, 3]), 2, 1, 1)).toBeNull();
  });

  it('reconstructs a Sub-filtered row (filter 1)', () => {
    // 1 row, 4 grey pixels: raw 10, then deltas 5, 5, 5 -> 10, 15, 20, 25.
    const samples = new Uint8Array([1, 10, 5, 5, 5]);
    expect(unfilterPredictors(samples, 15, 4, 1)).toEqual(new Uint8Array([10, 15, 20, 25]));
  });

  it('reconstructs an Up-filtered second row (filter 2)', () => {
    // Row 1: 10, 20 (filter 0). Row 2: deltas 1, 2 over row 1 -> 11, 22.
    const samples = new Uint8Array([0, 10, 20, 2, 1, 2]);
    expect(unfilterPredictors(samples, 15, 2, 1)).toEqual(
      new Uint8Array([10, 20, 11, 22]),
    );
  });

  it('rejects an unknown filter byte', () => {
    expect(unfilterPredictors(new Uint8Array([9, 1, 2]), 15, 2, 1)).toBeNull();
  });
});

describe('extractPdfImages', () => {
  it('extracts the 120x80 photo as PNG and skips the 10x10 icon at default 32 px', async () => {
    const pdf = await makePngPdf();
    const result = await extractPdfImages(pdf, { deps: fakeRenderDeps() });
    expect(result.pageCount).toBe(1);
    expect(result.images).toHaveLength(1);
    expect(result.images[0].format).toBe('png');
    expect(result.images[0].name).toBe('image-1.png');
    expect(result.images[0].width).toBe(120);
    expect(result.images[0].height).toBe(80);
    expect(result.images[0].page).toBe(1);
    expect(result.images[0].bytes.type).toBe('image/png');
    expect(result.skippedSmall).toBe(1);
    expect(result.skippedUnsupported).toBe(0);
  });

  it('keeps the icon too when the minimum size is 0', async () => {
    const pdf = await makePngPdf();
    const result = await extractPdfImages(pdf, { minSize: 0, deps: fakeRenderDeps() });
    expect(result.images).toHaveLength(2);
    expect(result.images[1].width).toBe(10);
    expect(result.skippedSmall).toBe(0);
  });

  it('extracts a JPEG byte-for-byte', async () => {
    const pdf = await makeJpegPdf();
    const result = await extractPdfImages(pdf, { minSize: 0, deps: fakeRenderDeps() });
    expect(result.images).toHaveLength(1);
    expect(result.images[0].format).toBe('jpeg');
    expect(result.images[0].name).toBe('image-1.jpg');
    const got = new Uint8Array(await result.images[0].bytes.arrayBuffer());
    expect(got).toEqual(tinyJpegBytes());
  });

  it('extracts an image shared by two pages only once', async () => {
    const pdf = await makeSharedImagePdf();
    const result = await extractPdfImages(pdf, { deps: fakeRenderDeps() });
    expect(result.images).toHaveLength(1);
    expect(result.images[0].page).toBe(1);
  });

  it('finds nothing in a text-only PDF', async () => {
    const pdf = await makeTextOnlyPdf();
    const result = await extractPdfImages(pdf, { deps: fakeRenderDeps() });
    expect(result.images).toEqual([]);
    expect(result.skippedSmall).toBe(0);
    expect(result.skippedUnsupported).toBe(0);
  });

  it('rejects an empty blob and a non-PDF', async () => {
    await expect(extractPdfImages(new Blob([]))).rejects.toThrow(/non-empty/);
    await expect(
      extractPdfImages(new Blob([new Uint8Array([1, 2, 3])])),
    ).rejects.toThrow(/Could not read/);
  });
});
