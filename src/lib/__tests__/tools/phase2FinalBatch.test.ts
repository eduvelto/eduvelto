// Phase 2 final batch (18 Dec 2026) — image-compressor multiple
// files with the exact-KB target applied to each + ZIP download, and
// heic-to-jpg batch + ZIP. Canvas encode is faked through the same
// injected deps the single-file tests use; HEIC decode is faked
// through the injected converter (heic2any needs a DOM). ZIPs are
// reopened with JSZip and their entries checked by name and size.
import { describe, it, expect } from 'vitest';
import JSZip from 'jszip';
import {
  buildCompressedZip,
  compressImageBatch,
  compressedOutputName,
  dedupeOutputNames,
  isHeicImageFile,
  type ImageDomDeps,
  type MinimalCanvas,
} from '../../tools/imageCompressor';
import {
  buildHeicZip,
  convertHeicBatch,
} from '../../tools/heicToJpg';

/** Fake canvas: every encode returns a blob of `outBytes` bytes,
 *  whatever the quality/dimensions — enough to prove the target is
 *  checked per file (a file whose encode fits vs one that cannot). */
function fakeDeps(outBytes: number): ImageDomDeps {
  const fakeImg = { naturalWidth: 4000, naturalHeight: 3000 } as unknown as HTMLImageElement;
  return {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => ({
      width,
      height,
      getContext: () => ({ drawImage: () => {}, fillRect: () => {} }),
      toBlob: (callback, type) => {
        callback(new Blob([new Uint8Array(outBytes)], { type: type ?? 'image/jpeg' }));
      },
    }),
  };
}

function imgFile(name: string, size: number, type = 'image/jpeg'): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('compressedOutputName / dedupeOutputNames / isHeicImageFile', () => {
  it('names from the delivered type, not the selector', () => {
    expect(compressedOutputName('photo.PNG', 'image/jpeg')).toBe('photo-compressed.jpg');
    expect(compressedOutputName('a/b/photo.jpg', 'image/png')).toBe('photo-compressed.png');
    expect(compressedOutputName('photo.jpg', 'image/webp')).toBe('photo-compressed.webp');
    expect(compressedOutputName('.jpg', 'image/jpeg')).toBe('image-compressed.jpg');
  });

  it('de-duplicates case-insensitively with -2, -3 suffixes', () => {
    expect(
      dedupeOutputNames(['photo-compressed.jpg', 'Photo-compressed.JPG', 'photo-compressed.jpg', 'other.jpg']),
    ).toEqual(['photo-compressed.jpg', 'Photo-compressed-2.JPG', 'photo-compressed-3.jpg', 'other.jpg']);
  });

  it('detects HEIC by MIME or extension', () => {
    expect(isHeicImageFile(imgFile('x.heic', 10, ''))).toBe(true);
    expect(isHeicImageFile(imgFile('x.jpg', 10, 'image/heif'))).toBe(true);
    expect(isHeicImageFile(imgFile('x.jpg', 10))).toBe(false);
  });
});

describe('compressImageBatch — exact-KB target per file + ZIP', () => {
  it('applies the same target to each file and reports per-file targetMet', async () => {
    // Every encode is 40 KB: under a 50 KB target it fits; the batch
    // must check each file on its own, not the combined size.
    const files = [imgFile('a.jpg', 300 * 1024), imgFile('b.png', 200 * 1024, 'image/png')];
    const progress: Array<[number, number]> = [];
    const items = await compressImageBatch(
      files,
      { quality: 0.95, maxDimension: 1920, outputType: 'image/jpeg', targetBytes: 50 * 1024 },
      fakeDeps(40 * 1024),
      (done, total) => progress.push([done, total]),
    );
    expect(items).toHaveLength(2);
    expect(items.every((i) => i.ok)).toBe(true);
    expect(items.map((i) => i.result?.targetMet)).toEqual([true, true]);
    expect(items.map((i) => i.result?.targetBytes)).toEqual([50 * 1024, 50 * 1024]);
    expect(items.map((i) => i.outputName)).toEqual(['a-compressed.jpg', 'b-compressed.jpg']);
    expect(progress).toEqual([[1, 2], [2, 2]]);
  });

  it('a target no encode can reach is reported per file, smallest version kept', async () => {
    const files = [imgFile('big.jpg', 500 * 1024)];
    const items = await compressImageBatch(
      files,
      { quality: 0.95, maxDimension: 1920, outputType: 'image/jpeg', targetBytes: 20 * 1024 },
      fakeDeps(40 * 1024),
    );
    expect(items[0].ok).toBe(true);
    expect(items[0].result?.targetMet).toBe(false);
    expect(items[0].result?.newBytes).toBe(40 * 1024);
  });

  it('bad files fail per-file without killing the batch; names de-duplicated', async () => {
    const files = [
      imgFile('photo.png', 100 * 1024, 'image/png'),
      imgFile('photo.webp', 100 * 1024, 'image/webp'),
      imgFile('iphone.heic', 100 * 1024, 'image/heic'),
      imgFile('notes.txt', 100, 'text/plain'),
      imgFile('huge.jpg', 11 * 1024 * 1024),
    ];
    const items = await compressImageBatch(
      files,
      { quality: 0.8, maxDimension: 1920, outputType: 'image/jpeg', targetBytes: null },
      fakeDeps(10 * 1024),
    );
    // The 11 MB file is accepted too — there is no file-size limit.
    expect(items.map((i) => i.ok)).toEqual([true, true, false, false, true]);
    expect(items.map((i) => i.error)).toEqual([undefined, undefined, 'heic', 'not-image', undefined]);
    expect(items[0].outputName).toBe('photo-compressed.jpg');
    expect(items[1].outputName).toBe('photo-compressed-2.jpg');
  });

  it('buildCompressedZip zips only the successes, reopenable by name/size', async () => {
    const files = [imgFile('a.jpg', 100 * 1024), imgFile('b.jpg', 100 * 1024), imgFile('x.heic', 10, 'image/heic')];
    const items = await compressImageBatch(
      files,
      { quality: 0.8, maxDimension: 1920, outputType: 'image/jpeg', targetBytes: null },
      fakeDeps(1234),
    );
    const zipBlob = await buildCompressedZip(items);
    const zip = await JSZip.loadAsync(await zipBlob.arrayBuffer());
    expect(Object.keys(zip.files).sort()).toEqual(['a-compressed.jpg', 'b-compressed.jpg']);
    const a = await zip.file('a-compressed.jpg')!.async('uint8array');
    expect(a.length).toBe(1234);
  });

  it('buildCompressedZip refuses an all-failed batch', async () => {
    await expect(buildCompressedZip([])).rejects.toThrow(/No compressed images/);
  });
});

describe('convertHeicBatch — batch + ZIP', () => {
  const fakeConvert = async (blob: Blob): Promise<Blob> =>
    new Blob([new Uint8Array(Math.max(1, Math.floor(blob.size / 2)))], { type: 'image/jpeg' });

  it('converts each photo, de-duplicates names, reports progress', async () => {
    const files = [
      imgFile('IMG_1.HEIC', 2000, 'image/heic'),
      imgFile('IMG_1.heif', 3000, 'image/heif'),
      imgFile('IMG_2.heic', 4000, ''),
    ];
    const progress: Array<[number, number]> = [];
    const items = await convertHeicBatch(files, 0.92, { convert: fakeConvert }, (done, total) =>
      progress.push([done, total]),
    );
    expect(items.every((i) => i.ok)).toBe(true);
    expect(items.map((i) => i.outputName)).toEqual(['IMG_1.jpg', 'IMG_1-2.jpg', 'IMG_2.jpg']);
    expect(items.map((i) => i.blob?.size)).toEqual([1000, 1500, 2000]);
    expect(progress).toEqual([[1, 3], [2, 3], [3, 3]]);
  });

  it('non-HEIC and undecodable files fail per-file; oversized files convert', async () => {
    const files = [
      imgFile('ok.heic', 2000, 'image/heic'),
      imgFile('photo.jpg', 2000, 'image/jpeg'),
      imgFile('huge.heic', 11 * 1024 * 1024, 'image/heic'),
      imgFile('broken.heic', 2000, 'image/heic'),
    ];
    const items = await convertHeicBatch(files, 0.9, {
      convert: async (blob, _quality, name) => {
        if (name === 'broken.heic') throw new Error('decode failed');
        return fakeConvert(blob);
      },
    });
    expect(items.map((i) => i.ok)).toEqual([true, false, true, false]);
    expect(items.map((i) => i.error)).toEqual([undefined, 'not-heic', undefined, 'failed']);
  });

  it('rejects a bad quality before converting anything', async () => {
    await expect(convertHeicBatch([imgFile('a.heic', 10, 'image/heic')], 2)).rejects.toThrow(/quality/);
  });

  it('buildHeicZip zips only the successes, reopenable by name/size', async () => {
    const files = [imgFile('a.heic', 2000, 'image/heic'), imgFile('b.heic', 4000, 'image/heic'), imgFile('c.jpg', 10, 'image/jpeg')];
    const items = await convertHeicBatch(files, 0.92, { convert: fakeConvert });
    const zipBlob = await buildHeicZip(items);
    const zip = await JSZip.loadAsync(await zipBlob.arrayBuffer());
    expect(Object.keys(zip.files).sort()).toEqual(['a.jpg', 'b.jpg']);
    const b = await zip.file('b.jpg')!.async('uint8array');
    expect(b.length).toBe(2000);
  });

  it('buildHeicZip refuses an all-failed batch', async () => {
    await expect(buildHeicZip([])).rejects.toThrow(/No converted photos/);
  });
});
