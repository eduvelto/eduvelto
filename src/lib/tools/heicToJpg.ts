/**
 * HEIC to JPG — `heic2any` 0.0.4 (libheif compiled to WebAssembly,
 * wrapped for the browser).
 *
 * Converts an iPhone HEIC/HEIF photo to a JPG. The library is loaded
 * with a dynamic `import()` INSIDE the function only (never a static
 * import), so it is lazy-loaded when the user picks a file.
 *
 * DOM note (verified 27 Nov 2026): heic2any accesses `window` at
 * import time, so it cannot run in Node — the vitest suite covers
 * validation, batch wiring (with an injected converter) and the
 * real-HEIC fixture only; the real decode is verified live, where a
 * real HEIC sample becomes a real JPG.
 */

export const HEIC_MAX_MB = 10;

/** Most photos one batch run accepts. */
export const HEIC_MAX_BATCH = 20;

export function isHeicFile(file: Blob, name?: string): boolean {
  if (file.type === 'image/heic' || file.type === 'image/heif') return true;
  return typeof name === 'string' && /\.hei[cf]$/i.test(name);
}

export function validateHeicQuality(quality: number): void {
  if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) {
    throw new Error('JPEG quality must be between 0.1 and 1');
  }
}

/** "photo.HEIC" -> "photo.jpg"; strips directories too. */
export function heicJpegFileName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.hei[cf]$/i, '') || 'heic-photo';
  return `${stem.replace(/[\\/:*?"<>|]/g, '_')}.jpg`;
}

/**
 * Convert a HEIC/HEIF photo to a JPG Blob.
 *
 * @param blob the HEIC file as a File/Blob.
 * @param quality JPEG quality 0.1–1 (default 0.92).
 * @throws on empty/non-HEIC input, bad quality, or a decode failure.
 */
export async function convertHeicToJpg(
  blob: Blob,
  quality = 0.92,
  name?: string,
): Promise<Blob> {
  if (!(blob instanceof Blob) || blob.size === 0) {
    throw new Error('convertHeicToJpg needs a non-empty HEIC file');
  }
  if (name !== undefined && !isHeicFile(blob, name)) {
    throw new Error('Only HEIC/HEIF photos work — choose a .heic or .heif file');
  }
  validateHeicQuality(quality);
  const { default: heic2any } = await import('heic2any');
  let out: Blob | Blob[];
  try {
    out = await heic2any({ blob, toType: 'image/jpeg', quality });
  } catch {
    throw new Error('Could not decode this HEIC photo — it may be corrupt or not a HEIC file');
  }
  const first = Array.isArray(out) ? out[0] : out;
  if (!first || first.size === 0) {
    throw new Error('Could not decode this HEIC photo — the output was empty');
  }
  return first;
}

export interface BatchHeicItem {
  inputName: string;
  /** De-duplicated JPG name; empty when the file failed. */
  outputName: string;
  ok: boolean;
  blob?: Blob;
  /** Per-file failure kind when ok is false. */
  error?: 'not-heic' | 'too-big' | 'failed';
}

export interface HeicBatchDeps {
  /** Injectable converter (tests); defaults to convertHeicToJpg. */
  convert?: (blob: Blob, quality: number, name?: string) => Promise<Blob>;
}

/**
 * Convert several HEIC photos one by one at the same quality. A bad
 * file never kills the batch: it comes back as an honest per-file
 * error while the rest still convert. Output names are
 * de-duplicated (photo.jpg, photo-2.jpg, …) so same-stem inputs do
 * not overwrite each other in the ZIP.
 * onProgress(done, total) fires after each file.
 */
export async function convertHeicBatch(
  files: (Blob & { name?: string })[],
  quality = 0.92,
  deps: HeicBatchDeps = {},
  onProgress?: (done: number, total: number) => void,
): Promise<BatchHeicItem[]> {
  validateHeicQuality(quality);
  const convert = deps.convert ?? convertHeicToJpg;
  const items: BatchHeicItem[] = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const inputName = file.name ?? 'photo.heic';
    if (!isHeicFile(file, inputName)) {
      items.push({ inputName, outputName: '', ok: false, error: 'not-heic' });
    } else if (file.size > HEIC_MAX_MB * 1024 * 1024) {
      items.push({ inputName, outputName: '', ok: false, error: 'too-big' });
    } else if (file.size === 0) {
      items.push({ inputName, outputName: '', ok: false, error: 'failed' });
    } else {
      try {
        const blob = await convert(file, quality, inputName);
        if (!blob || blob.size === 0) throw new Error('empty output');
        items.push({ inputName, outputName: heicJpegFileName(inputName), ok: true, blob });
      } catch {
        items.push({ inputName, outputName: '', ok: false, error: 'failed' });
      }
    }
    onProgress?.(i + 1, files.length);
  }
  const seen = new Map<string, number>();
  for (const item of items) {
    if (!item.ok) continue;
    const count = (seen.get(item.outputName.toLowerCase()) ?? 0) + 1;
    seen.set(item.outputName.toLowerCase(), count);
    if (count > 1) {
      const dot = item.outputName.lastIndexOf('.');
      item.outputName = `${item.outputName.slice(0, dot)}-${count}${item.outputName.slice(dot)}`;
    }
  }
  return items;
}

/** ZIP of the successful batch results (jszip loaded lazily). */
export async function buildHeicZip(items: BatchHeicItem[]): Promise<Blob> {
  const ok = items.filter((item) => item.ok && item.blob);
  if (ok.length === 0) throw new Error('No converted photos to zip');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const item of ok) zip.file(item.outputName, item.blob!);
  return zip.generateAsync({ type: 'blob' });
}
