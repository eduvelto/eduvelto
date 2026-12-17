// Eduvelto — Image format converter tool (pi7 image-tools build, 5 Dec 2026).
//
// Converts any image the browser can decode (JPG/JPEG/PNG/WebP/AVIF/
// JFIF/BMP/GIF) to JPG, PNG, WebP or ICO, via canvas. ICO is built from
// a PNG encode via pngToIco (sizes 16/32/48). Decode failure gets an
// honest error — never a fake file. All processing is 100% in the
// browser; the image never leaves the device. No AI involved.

import { realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';
import { pngToIco } from './imageCanvas';

export type ConvertOutputFormat = 'jpg' | 'png' | 'webp' | 'ico';

export interface OutputFormatInfo {
  mime: string;
  ext: string;
  /** Whether the quality slider applies. */
  supportsQuality: boolean;
}

export const OUTPUT_FORMATS: Record<ConvertOutputFormat, OutputFormatInfo> = {
  jpg: { mime: 'image/jpeg', ext: 'jpg', supportsQuality: true },
  png: { mime: 'image/png', ext: 'png', supportsQuality: false },
  webp: { mime: 'image/webp', ext: 'webp', supportsQuality: true },
  ico: { mime: 'image/x-icon', ext: 'ico', supportsQuality: false },
};

/** MIME types / extensions the browser can decode as an input image. */
const DECODABLE_INPUTS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/bmp',
  'image/gif',
]);
const DECODABLE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'jfif', 'bmp', 'gif']);

export interface FormatConvertOptions {
  format?: ConvertOutputFormat;
  /** JPG/WebP quality 0–1 (default 0.92). Ignored for PNG/ICO. */
  quality?: number;
}

/** True when the browser can plausibly decode this file as an image. Pure. */
export function isDecodableInput(file: Blob & { name?: string }): boolean {
  if (DECODABLE_INPUTS.has(file.type)) return true;
  const name = (file.name ?? '').toLowerCase();
  const dot = name.lastIndexOf('.');
  if (dot >= 0 && DECODABLE_EXTENSIONS.has(name.slice(dot + 1))) return true;
  return false;
}

/** 'photo.PNG' + 'jpg' -> 'photo.jpg'. Pure. */
export function outputFileName(inputName: string, format: ConvertOutputFormat): string {
  const info = OUTPUT_FORMATS[format];
  if (!info) throw new Error(`Unknown output format "${format}"`);
  const clean = inputName.trim() || 'image';
  const dot = clean.lastIndexOf('.');
  const base = dot > 0 ? clean.slice(0, dot) : clean;
  return `${base}.${info.ext}`;
}

// Minimal canvas surface this tool needs (structural, injectable for tests).
interface ConvertCtx {
  drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  fillStyle?: string;
}
interface ConvertCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => ConvertCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface FormatConvertDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => ConvertCanvas;
}

export interface FormatConvertResult {
  blob: Blob;
  width: number;
  height: number;
  format: ConvertOutputFormat;
  mime: string;
}

/** Convert the image to the chosen format. */
export async function convertImageFormat(
  file: Blob & { name?: string },
  options: FormatConvertOptions = {},
  deps: FormatConvertDeps = {},
): Promise<FormatConvertResult> {
  if (!isDecodableInput(file)) {
    throw new Error('This file cannot be decoded as an image — choose a JPG, PNG, WebP, AVIF, BMP or GIF image');
  }
  const format = options.format ?? 'png';
  const info = OUTPUT_FORMATS[format];
  if (!info) throw new Error(`Unknown output format "${format}"`);
  const quality = options.quality ?? 0.92;
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas =
    deps.createCanvas ??
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as ConvertCanvas);
  const img = await loadImage(file);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
  // JPG has no transparency — paint white behind it.
  if (format === 'jpg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  const encodeType = format === 'ico' ? 'image/png' : info.mime;
  const encoded = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      encodeType,
      quality,
    );
  });
  if (format === 'ico') {
    const pngBytes = new Uint8Array(await encoded.arrayBuffer());
    const icoBytes = pngToIco(pngBytes, [16, 32, 48]);
    return {
      blob: new Blob([icoBytes as BlobPart], { type: info.mime }),
      width,
      height,
      format,
      mime: info.mime,
    };
  }
  return { blob: encoded, width, height, format, mime: info.mime };
}

/** True for HEIC/HEIF inputs, which most browsers cannot decode —
 *  the UI points those users at the dedicated HEIC tools instead of
 *  a generic failure. Pure. */
export function isHeicInput(file: Blob & { name?: string }): boolean {
  if (file.type === 'image/heic' || file.type === 'image/heif') return true;
  return /\.(heic|heif)$/i.test(file.name ?? '');
}

/**
 * Output names for a batch, de-duplicated so two inputs like
 * "photo.png" and "photo.webp" converted to JPG do not overwrite
 * each other in the ZIP: photo.jpg, photo-2.jpg, photo-3.jpg. Pure.
 */
export function uniqueOutputFileNames(inputNames: string[], format: ConvertOutputFormat): string[] {
  const seen = new Map<string, number>();
  return inputNames.map((name) => {
    const base = outputFileName(name, format);
    const count = (seen.get(base.toLowerCase()) ?? 0) + 1;
    seen.set(base.toLowerCase(), count);
    if (count === 1) return base;
    const dot = base.lastIndexOf('.');
    return `${base.slice(0, dot)}-${count}${base.slice(dot)}`;
  });
}

export interface BatchConvertItem {
  inputName: string;
  outputName: string;
  ok: boolean;
  result?: FormatConvertResult;
  /** 'heic' | 'failed' when ok is false. */
  error?: 'heic' | 'failed';
}

/**
 * Convert several images one by one. A bad file never kills the
 * batch: it comes back as an honest per-file error while the rest
 * still convert. onProgress(done, total) fires after each file.
 */
export async function convertImageBatch(
  files: (Blob & { name?: string })[],
  options: FormatConvertOptions = {},
  deps: FormatConvertDeps = {},
  onProgress?: (done: number, total: number) => void,
): Promise<BatchConvertItem[]> {
  const format = options.format ?? 'png';
  const names = uniqueOutputFileNames(files.map((f) => f.name ?? 'image'), format);
  const items: BatchConvertItem[] = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    if (isHeicInput(file)) {
      items.push({ inputName: file.name ?? 'image', outputName: names[i], ok: false, error: 'heic' });
    } else {
      try {
        const result = await convertImageFormat(file, options, deps);
        items.push({ inputName: file.name ?? 'image', outputName: names[i], ok: true, result });
      } catch {
        items.push({ inputName: file.name ?? 'image', outputName: names[i], ok: false, error: 'failed' });
      }
    }
    onProgress?.(i + 1, files.length);
  }
  return items;
}

/** ZIP of the successful batch results (jszip loaded lazily). */
export async function buildConvertedZip(items: BatchConvertItem[]): Promise<Blob> {
  const ok = items.filter((i) => i.ok && i.result);
  if (ok.length === 0) throw new Error('No converted images to zip');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const item of ok) zip.file(item.outputName, item.result!.blob);
  return zip.generateAsync({ type: 'blob' });
}
