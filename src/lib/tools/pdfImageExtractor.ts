// Eduvelto — Extract Images from PDF logic (6 Dec 2026, PDF batch slice 2b).
//
// Saves the photos/pictures stored inside a PDF as separate files at
// original resolution. JPEGs are saved byte-for-byte (no quality
// loss); JPEG 2000 is saved as `.jp2`; FlateDecode images (8-bit
// DeviceRGB / DeviceGray) are unpacked to PNG via canvas.
//
// How it works: walk each page's Resources → XObject dictionary with
// pdf-lib's low-level API (same walk as pdfCompressor.ts), read each
// image XObject's Width / Height / Filter / ColorSpace /
// BitsPerComponent, and handle it by filter:
//   - DCTDecode  -> raw stream bytes are the JPEG file.
//   - JPXDecode  -> raw stream bytes are the JP2 file.
//   - FlateDecode -> decode with pdf-lib `decodePDFRawStream`, then
//     un-filter PNG predictors by hand (pdf-lib's FlateStream does
//     NOT apply predictors — verified in its source, 6 Dec 2026),
//     then paint the samples to a canvas and encode PNG.
//   - CCITTFaxDecode (fax-style B&W scans), JBIG2, LZW, RunLength,
//     ASCII filters, CMYK / Indexed colour, non-8-bit samples and
//     images used as transparency masks are SKIPPED and counted in
//     the result note — never silently dropped. A scanned PDF stored
//     as fax images therefore extracts zero images with a clear note
//     (point the user at pdf-to-jpg), not an empty download.
//   - Images smaller than the minimum size (either side) are skipped
//     and counted (default 32 px drops tiny icons/bullets/lines).
//   - The same image object used on several pages is extracted once.
//
// Vector charts/logos are NOT images and are not extracted. An
// extracted image may show more around the edges than the page did
// (page crops/masks do not apply).

import type { PDFDict as PDFDictType } from 'pdf-lib';
import { defaultPdfDomDeps, type PdfCanvas, type PdfDomDeps } from './pdfToJpg';
import type { ImageDataLike } from './pdfRender';

export const PDF_IMAGE_EXTRACTOR_DEFAULT_MIN_SIZE = 32;

export type ExtractedImageFormat = 'jpeg' | 'png' | 'jp2';

export interface ExtractedImage {
  /** 1-based, in file order. */
  index: number;
  /** 1-based page the image was first found on. */
  page: number;
  /** e.g. "image-1.jpg". */
  name: string;
  format: ExtractedImageFormat;
  width: number;
  height: number;
  bytes: Blob;
  size: number;
}

export interface ExtractPdfImagesOptions {
  /** Skip images with either side smaller than this (default 32 px; 0 keeps everything). */
  minSize?: number;
  /** Canvas factory (real browser canvas by default; fake in tests). */
  deps?: PdfDomDeps;
}

export interface ExtractPdfImagesResult {
  pageCount: number;
  images: ExtractedImage[];
  /** Images skipped because they were too small. */
  skippedSmall: number;
  /** Images skipped because the format cannot be unpacked (fax, JBIG2, CMYK, indexed, …). */
  skippedUnsupported: number;
}

/** "image-1.jpg" / "image-2.png" / "image-3.jp2". */
export function imageFileName(index: number, format: ExtractedImageFormat): string {
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `image-${index}.${ext}`;
}

type PdfLib = typeof import('pdf-lib');

function filterNames(
  pdfLib: PdfLib,
  dict: PDFDictType,
): string[] {
  const { PDFName, PDFArray } = pdfLib;
  const filterObj = dict.lookup(PDFName.of('Filter'));
  const filters: string[] = [];
  if (filterObj instanceof PDFName) filters.push(filterObj.asString());
  else if (filterObj instanceof PDFArray) {
    for (let i = 0; i < filterObj.size(); i += 1) {
      const f = filterObj.lookup(i, PDFName);
      if (f) filters.push(f.asString());
    }
  }
  return filters;
}

function colorSpaceName(
  pdfLib: PdfLib,
  dict: PDFDictType,
): string {
  const { PDFName, PDFArray } = pdfLib;
  const csObj = dict.lookup(PDFName.of('ColorSpace'));
  if (csObj instanceof PDFName) return csObj.asString();
  if (csObj instanceof PDFArray) {
    const first = csObj.lookup(0, PDFName);
    return first ? first.asString() : '';
  }
  return '';
}

/** Decode parameters for the Flate filter (dict, or the matching entry of an array). */
function flateDecodeParms(
  pdfLib: PdfLib,
  dict: PDFDictType,
  filters: string[],
): PDFDictType | null {
  const { PDFName, PDFDict, PDFArray } = pdfLib;
  const parmsObj = dict.lookup(PDFName.of('DecodeParms'));
  if (parmsObj instanceof PDFDict) return parmsObj;
  if (parmsObj instanceof PDFArray) {
    const flateIdx = filters.indexOf('/FlateDecode');
    if (flateIdx >= 0 && flateIdx < parmsObj.size()) {
      const entry = parmsObj.lookup(flateIdx, PDFDict);
      return entry ?? null;
    }
  }
  return null;
}

function parmsNumber(
  pdfLib: PdfLib,
  parms: PDFDictType | null,
  key: string,
  fallback: number,
): number {
  if (!parms) return fallback;
  const { PDFName, PDFNumber } = pdfLib;
  const obj = parms.lookup(PDFName.of(key));
  return obj instanceof PDFNumber ? obj.asNumber() : fallback;
}

/**
 * Undo PNG predictors (10–15) on decoded Flate samples. Each row is
 * prefixed by one filter byte; `bpp` is bytes per pixel (== component
 * count at 8 bits). Predictor 1 (none) returns the input untouched.
 * Returns null for predictor 2 (TIFF differencing — unsupported).
 */
export function unfilterPredictors(
  samples: Uint8Array,
  predictor: number,
  columns: number,
  colors: number,
): Uint8Array | null {
  if (predictor <= 1) return samples;
  if (predictor === 2) return null;
  // PNG predictors 10–15: row = 1 filter byte + columns*colors bytes.
  const rowBytes = columns * colors;
  const stride = rowBytes + 1;
  if (samples.length < stride) return null;
  const rows = Math.floor(samples.length / stride);
  const out = new Uint8Array(rows * rowBytes);
  const bpp = colors;
  const paeth = (a: number, b: number, c: number): number => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  };
  for (let r = 0; r < rows; r++) {
    const filter = samples[r * stride];
    const rowStart = r * stride + 1;
    const outStart = r * rowBytes;
    const prevStart = r === 0 ? -1 : (r - 1) * rowBytes;
    for (let i = 0; i < rowBytes; i++) {
      const raw = samples[rowStart + i];
      const left = i >= bpp ? out[outStart + i - bpp] : 0;
      const up = prevStart >= 0 ? out[prevStart + i] : 0;
      const upLeft = i >= bpp && prevStart >= 0 ? out[prevStart + i - bpp] : 0;
      let value: number;
      switch (filter) {
        case 0:
          value = raw;
          break;
        case 1:
          value = raw + left;
          break;
        case 2:
          value = raw + up;
          break;
        case 3:
          value = raw + Math.floor((left + up) / 2);
          break;
        case 4:
          value = raw + paeth(left, up, upLeft);
          break;
        default:
          return null;
      }
      out[outStart + i] = value & 0xff;
    }
  }
  return out;
}

/** `createImageData` when the context offers it, else a plain pixel buffer (Node tests). */
function makeImageData(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): ImageDataLike {
  try {
    const created = (ctx as unknown as { createImageData?: (w: number, h: number) => ImageDataLike })
      .createImageData?.(width, height);
    if (created && created.data) return created;
  } catch {
    // Fall through to the plain buffer.
  }
  return { data: new Uint8ClampedArray(width * height * 4), width, height };
}

function canvasToPngBlob(canvas: PdfCanvas): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Could not encode this image as PNG')),
      'image/png',
    );
  });
}

function samplesToPng(
  samples: Uint8Array,
  width: number,
  height: number,
  colorSpace: string,
  deps: PdfDomDeps,
): Promise<Blob> {
  const canvas = deps.createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context for this image');
  const imageData = makeImageData(ctx, width, height);
  const d = imageData.data;
  if (colorSpace === '/DeviceRGB') {
    for (let i = 0; i < width * height; i += 1) {
      d[i * 4] = samples[i * 3];
      d[i * 4 + 1] = samples[i * 3 + 1];
      d[i * 4 + 2] = samples[i * 3 + 2];
      d[i * 4 + 3] = 255;
    }
  } else {
    for (let i = 0; i < width * height; i += 1) {
      const v = samples[i];
      d[i * 4] = v;
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(imageData as unknown as ImageData, 0, 0);
  return canvasToPngBlob(canvas);
}

/**
 * Extract the embedded images of a PDF.
 *
 * @throws on empty/non-PDF input or password-protected PDFs.
 */
export async function extractPdfImages(
  pdf: Blob,
  options: ExtractPdfImagesOptions = {},
): Promise<ExtractPdfImagesResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('extractPdfImages needs a non-empty PDF file');
  }
  const minSize = options.minSize ?? PDF_IMAGE_EXTRACTOR_DEFAULT_MIN_SIZE;
  if (!Number.isInteger(minSize) || minSize < 0 || minSize > 10000) {
    throw new Error('Minimum image size must be a whole number between 0 and 10000');
  }
  const deps = options.deps ?? defaultPdfDomDeps();
  const pdfLib = await import('pdf-lib');
  const { PDFDocument, PDFName, PDFDict, PDFNumber, PDFRawStream, PDFRef, decodePDFRawStream } =
    pdfLib;
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    doc = await PDFDocument.load(await pdf.arrayBuffer(), { updateMetadata: false });
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }

  // First pass: collect every transparency-mask reference so masks
  // are not listed as photos of their own.
  const maskRefs = new Set<string>();
  const pages = doc.getPages();
  for (const page of pages) {
    let resources: unknown = null;
    try {
      resources = page.node.Resources();
    } catch {
      continue;
    }
    if (!(resources instanceof PDFDict)) continue;
    const xobjects = resources.lookup(PDFName.of('XObject'));
    if (!(xobjects instanceof PDFDict)) continue;
    for (const [, ref] of xobjects.entries()) {
      try {
        const obj = doc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;
        const smask = obj.dict.lookup(PDFName.of('SMask'));
        if (smask instanceof PDFRef) maskRefs.add(`${smask.objectNumber} ${smask.generationNumber}`);
      } catch {
        // A broken entry must not stop the extraction.
      }
    }
  }

  const images: ExtractedImage[] = [];
  const seenRefs = new Set<string>();
  let skippedSmall = 0;
  let skippedUnsupported = 0;

  for (let p = 0; p < pages.length; p++) {
    const page = pages[p];
    let resources: unknown = null;
    try {
      resources = page.node.Resources();
    } catch {
      continue;
    }
    if (!(resources instanceof PDFDict)) continue;
    const xobjects = resources.lookup(PDFName.of('XObject'));
    if (!(xobjects instanceof PDFDict)) continue;

    for (const [, ref] of xobjects.entries()) {
      try {
        const refKey = ref instanceof PDFRef ? `${ref.objectNumber} ${ref.generationNumber}` : null;
        if (refKey) {
          if (seenRefs.has(refKey) || maskRefs.has(refKey)) continue;
          seenRefs.add(refKey);
        }
        const obj = doc.context.lookup(ref);
        if (!(obj instanceof PDFRawStream)) continue;
        const dict = obj.dict;
        const subtype = dict.lookup(PDFName.of('Subtype'));
        if (!(subtype instanceof PDFName) || subtype.asString() !== '/Image') continue;

        const widthObj = dict.lookup(PDFName.of('Width'));
        const heightObj = dict.lookup(PDFName.of('Height'));
        if (!(widthObj instanceof PDFNumber) || !(heightObj instanceof PDFNumber)) {
          skippedUnsupported += 1;
          continue;
        }
        const width = widthObj.asNumber();
        const height = heightObj.asNumber();
        if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
          skippedUnsupported += 1;
          continue;
        }
        if (width < minSize || height < minSize) {
          skippedSmall += 1;
          continue;
        }

        const filters = filterNames(pdfLib, dict);
        const raw = obj.getContents();

        if (filters.length === 1 && filters[0] === '/DCTDecode') {
          const bytes = new Blob([raw as BlobPart], { type: 'image/jpeg' });
          images.push({
            index: images.length + 1,
            page: p + 1,
            name: imageFileName(images.length + 1, 'jpeg'),
            format: 'jpeg',
            width,
            height,
            bytes,
            size: raw.length,
          });
          continue;
        }
        if (filters.length === 1 && filters[0] === '/JPXDecode') {
          const bytes = new Blob([raw as BlobPart], { type: 'image/jp2' });
          images.push({
            index: images.length + 1,
            page: p + 1,
            name: imageFileName(images.length + 1, 'jp2'),
            format: 'jp2',
            width,
            height,
            bytes,
            size: raw.length,
          });
          continue;
        }
        if (
          filters.includes('/CCITTFaxDecode') ||
          filters.includes('/JBIG2Decode') ||
          filters.includes('/LZWDecode') ||
          filters.includes('/RunLengthDecode')
        ) {
          skippedUnsupported += 1;
          continue;
        }
        if (!filters.includes('/FlateDecode') && filters.length > 0) {
          skippedUnsupported += 1;
          continue;
        }
        // FlateDecode (or no filter): unpack to PNG.
        const bpcObj = dict.lookup(PDFName.of('BitsPerComponent'));
        const bpc = bpcObj instanceof PDFNumber ? bpcObj.asNumber() : 0;
        if (bpc !== 8) {
          skippedUnsupported += 1;
          continue;
        }
        const colorSpace = colorSpaceName(pdfLib, dict);
        if (colorSpace !== '/DeviceRGB' && colorSpace !== '/DeviceGray') {
          skippedUnsupported += 1;
          continue;
        }
        const components = colorSpace === '/DeviceRGB' ? 3 : 1;
        const parms = flateDecodeParms(pdfLib, dict, filters);
        const predictor = parmsNumber(pdfLib, parms, 'Predictor', 1);
        const columns = parmsNumber(pdfLib, parms, 'Columns', width);
        const colors = parmsNumber(pdfLib, parms, 'Colors', components);
        let samples = decodePDFRawStream(obj).decode();
        if (predictor > 1) {
          const unfiltered = unfilterPredictors(samples, predictor, columns, colors);
          if (!unfiltered) {
            skippedUnsupported += 1;
            continue;
          }
          samples = unfiltered;
        }
        const expected = width * height * components;
        if (samples.length < expected) {
          skippedUnsupported += 1;
          continue;
        }
        // A /Decode array can invert the samples (e.g. [1 0] for grey).
        // Honour the plain inverted form; anything else is unsupported
        // rather than silently extracting wrong colours.
        const decodeObj = dict.lookup(PDFName.of('Decode'));
        if (decodeObj instanceof pdfLib.PDFArray) {
          const vals: number[] = [];
          for (let i = 0; i < decodeObj.size(); i += 1) {
            const v = decodeObj.lookup(i, PDFNumber);
            vals.push(v ? v.asNumber() : Number.NaN);
          }
          const identity = vals.every((v, i) => v === (i % 2 === 0 ? 0 : 1));
          const inverted =
            vals.length === components * 2 &&
            vals.every((v, i) => v === (i % 2 === 0 ? 1 : 0));
          if (inverted) {
            samples = Uint8Array.from(samples, (v) => 255 - v);
          } else if (!identity) {
            skippedUnsupported += 1;
            continue;
          }
        }
        const png = await samplesToPng(samples, width, height, colorSpace, deps);
        images.push({
          index: images.length + 1,
          page: p + 1,
          name: imageFileName(images.length + 1, 'png'),
          format: 'png',
          width,
          height,
          bytes: png,
          size: png.size,
        });
      } catch {
        skippedUnsupported += 1;
      }
    }
  }

  return { pageCount: pages.length, images, skippedSmall, skippedUnsupported };
}
