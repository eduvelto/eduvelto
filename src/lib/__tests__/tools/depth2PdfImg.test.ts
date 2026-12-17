// Depth batch 17 Dec 2026 slice A — regression tests:
// batch format conversion (+ZIP names, HEIC honesty), merger
// selected-page totals / output naming / progress, images-to-pdf
// progress + margin validation.
import { describe, expect, it } from 'vitest';
import {
  buildConvertedZip, convertImageBatch, isHeicInput, uniqueOutputFileNames,
  type FormatConvertDeps,
} from '../../tools/imageFormatConverter';
import { mergePdfs, sanitizePdfFileName, selectedPageCount } from '../../tools/pdfPageOps';
import { buildImagesPdf } from '../../tools/textPdf';

function fakeDeps(failNames: string[] = []): FormatConvertDeps {
  const fakeImg = { naturalWidth: 40, naturalHeight: 30 } as unknown as HTMLImageElement;
  return {
    loadImage: (file: Blob & { name?: string }) =>
      failNames.includes(file.name ?? '')
        ? Promise.reject(new Error('unreadable'))
        : Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number) => ({
      width,
      height,
      getContext: () => ({ drawImage: () => {}, fillRect: () => {} }),
      toBlob: (cb: (b: Blob | null) => void, type?: string) => {
        cb(new Blob([new Uint8Array(8) as BlobPart], { type: type ?? 'image/jpeg' }));
      },
    }),
  } as FormatConvertDeps;
}

const file = (name: string, type: string) => new File([new Uint8Array(4)], name, { type });

describe('uniqueOutputFileNames', () => {
  it('de-duplicates same-base inputs so ZIP entries never overwrite', () => {
    expect(uniqueOutputFileNames(['photo.png', 'photo.webp', 'PHOTO.jpg', 'other.png'], 'jpg'))
      .toEqual(['photo.jpg', 'photo-2.jpg', 'PHOTO-3.jpg', 'other.jpg']);
  });
});

describe('isHeicInput', () => {
  it('detects HEIC/HEIF by MIME and extension only', () => {
    expect(isHeicInput(file('a.heic', ''))).toBe(true);
    expect(isHeicInput(file('a.HEIF', 'image/heif'))).toBe(true);
    expect(isHeicInput(file('a.jpg', 'image/jpeg'))).toBe(false);
  });
});

describe('convertImageBatch', () => {
  it('converts the good files, reports HEIC and corrupt ones, fires progress', async () => {
    const progress: [number, number][] = [];
    const items = await convertImageBatch(
      [file('a.png', 'image/png'), file('b.heic', 'image/heic'), file('bad.png', 'image/png'), file('a.webp', 'image/webp')],
      { format: 'jpg', quality: 0.9 },
      fakeDeps(['bad.png']),
      (done, total) => progress.push([done, total]),
    );
    expect(items.map((i) => [i.outputName, i.ok, i.error ?? null])).toEqual([
      ['a.jpg', true, null],
      ['b.jpg', false, 'heic'],
      ['bad.jpg', false, 'failed'],
      ['a-2.jpg', true, null],
    ]);
    expect(progress).toEqual([[1, 4], [2, 4], [3, 4], [4, 4]]);
    const zip = await buildConvertedZip(items);
    expect(zip.size).toBeGreaterThan(0);
    const { default: JSZip } = await import('jszip');
    const loaded = await JSZip.loadAsync(await zip.arrayBuffer());
    expect(Object.keys(loaded.files).sort()).toEqual(['a-2.jpg', 'a.jpg']);
  });

  it('zip of zero successes throws honestly', async () => {
    await expect(buildConvertedZip([{ inputName: 'x.heic', outputName: 'x.jpg', ok: false, error: 'heic' }]))
      .rejects.toThrow(/No converted images/);
  });
});

describe('selectedPageCount', () => {
  it('honours ranges (incl. Bangla digits) and flags invalid ones', () => {
    expect(selectedPageCount('', 10)).toBe(10);
    expect(selectedPageCount('1,3-5', 10)).toBe(4);
    expect(selectedPageCount('১,৩-৫', 10)).toBe(4);
    expect(selectedPageCount('1,99', 10)).toBeNull();
    expect(selectedPageCount('abc', 10)).toBeNull();
  });
});

describe('sanitizePdfFileName', () => {
  it('adds one .pdf, strips paths, keeps Bangla, falls back when blank', () => {
    expect(sanitizePdfFileName('')).toBe('eduvelto-merged.pdf');
    expect(sanitizePdfFileName('  ')).toBe('eduvelto-merged.pdf');
    expect(sanitizePdfFileName('my notes')).toBe('my notes.pdf');
    expect(sanitizePdfFileName('my notes.PDF')).toBe('my notes.pdf');
    expect(sanitizePdfFileName('../etc/passwd')).toBe('etc passwd.pdf');
    expect(sanitizePdfFileName('আমার নোট')).toBe('আমার নোট.pdf');
    expect(sanitizePdfFileName('', 'images.pdf')).toBe('images.pdf');
  });
});

describe('mergePdfs progress', () => {
  it('reports each finished file and merges real pages', async () => {
    const { PDFDocument } = await import('pdf-lib');
    async function makePdf(pages: number): Promise<Blob> {
      const doc = await PDFDocument.create();
      for (let i = 0; i < pages; i += 1) doc.addPage([200, 200]);
      return new Blob([await doc.save() as BlobPart], { type: 'application/pdf' });
    }
    const progress: [number, number][] = [];
    const result = await mergePdfs(
      [
        { blob: await makePdf(2), name: 'a.pdf', pages: [2] },
        { blob: await makePdf(3), name: 'b.pdf' },
      ],
      (done, total) => progress.push([done, total]),
    );
    expect(result.totalPages).toBe(4);
    expect(result.perFilePages).toEqual([1, 3]);
    expect(progress).toEqual([[1, 2], [2, 2]]);
  });
});

describe('buildImagesPdf progress + margin validation', () => {
  const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  it('fires progress per page', async () => {
    const progress: [number, number][] = [];
    const blob = await buildImagesPdf(
      [
        { dataUrl: tinyPng, width: 100, height: 80 },
        { dataUrl: tinyPng, width: 80, height: 100 },
      ],
      { onProgress: (done, total) => progress.push([done, total]) },
    );
    expect(blob.type).toBe('application/pdf');
    expect(progress).toEqual([[1, 2], [2, 2]]);
  });
  it('rejects a non-numeric margin instead of silently using the default', async () => {
    await expect(buildImagesPdf([{ dataUrl: tinyPng, width: 10, height: 10 }], { marginMm: NaN }))
      .rejects.toThrow(/marginMm must be a number/);
  });
});
