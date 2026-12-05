// Image format converter — unit tests (pure format table + fake-DOM wiring).
import { describe, it, expect } from 'vitest';
import {
  OUTPUT_FORMATS,
  isDecodableInput,
  outputFileName,
  convertImageFormat,
  type FormatConvertDeps,
} from '../../tools/imageFormatConverter';

/** Minimal PNG bytes (signature only — pngToIco checks the signature). */
const MINIMAL_PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fakeDeps(): { deps: FormatConvertDeps; encoded: string[] } {
  const encoded: string[] = [];
  const fakeImg = { naturalWidth: 400, naturalHeight: 300 } as unknown as HTMLImageElement;
  const deps: FormatConvertDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number) => ({
      width,
      height,
      getContext: () => ({
        drawImage: () => {},
        fillRect: () => {},
      }),
      toBlob: (cb: (b: Blob | null) => void, type?: string) => {
        encoded.push(type ?? '');
        // ICO path encodes PNG first; other paths return a blob of the asked type.
        const bytes = type === 'image/png' ? MINIMAL_PNG : new Uint8Array(10);
        cb(new Blob([bytes as BlobPart], { type: type ?? 'image/jpeg' }));
      },
    }),
  };
  return { deps, encoded };
}

describe('OUTPUT_FORMATS', () => {
  it('covers jpg/png/webp/ico with quality only on jpg + webp', () => {
    expect(OUTPUT_FORMATS.jpg).toEqual({ mime: 'image/jpeg', ext: 'jpg', supportsQuality: true });
    expect(OUTPUT_FORMATS.png.supportsQuality).toBe(false);
    expect(OUTPUT_FORMATS.webp).toEqual({ mime: 'image/webp', ext: 'webp', supportsQuality: true });
    expect(OUTPUT_FORMATS.ico).toEqual({ mime: 'image/x-icon', ext: 'ico', supportsQuality: false });
  });
});

describe('isDecodableInput', () => {
  it('accepts jpg/png/webp/avif/bmp/gif by MIME or extension', () => {
    const byMime = (type: string) => new Blob([], { type }) as Blob & { name?: string };
    expect(isDecodableInput(byMime('image/jpeg'))).toBe(true);
    expect(isDecodableInput(byMime('image/webp'))).toBe(true);
    expect(isDecodableInput(byMime('image/avif'))).toBe(true);
    expect(isDecodableInput(byMime('image/gif'))).toBe(true);
    expect(isDecodableInput(byMime('image/bmp'))).toBe(true);
    expect(isDecodableInput(byMime('image/heic'))).toBe(false);
    const jfif = new File([], 'scan.jfif', { type: '' });
    expect(isDecodableInput(jfif)).toBe(true);
    const pdf = new File([], 'doc.pdf', { type: 'application/pdf' });
    expect(isDecodableInput(pdf)).toBe(false);
  });
});

describe('outputFileName', () => {
  it('swaps the extension, keeps the base name', () => {
    expect(outputFileName('photo.PNG', 'jpg')).toBe('photo.jpg');
    expect(outputFileName('my.photo.jpeg', 'webp')).toBe('my.photo.webp');
    expect(outputFileName('icon.png', 'ico')).toBe('icon.ico');
    expect(outputFileName('noext', 'png')).toBe('noext.png');
  });
  it('rejects unknown formats', () => {
    expect(() => outputFileName('a.jpg', 'tiff' as never)).toThrow(/Unknown output format/);
  });
});

describe('convertImageFormat (fake-DOM wiring)', () => {
  it('converts to JPG at 400x300', async () => {
    const { deps, encoded } = fakeDeps();
    const file = new File([], 'photo.png', { type: 'image/png' });
    const result = await convertImageFormat(file, { format: 'jpg', quality: 0.85 }, deps);
    expect(result.width).toBe(400);
    expect(result.height).toBe(300);
    expect(result.format).toBe('jpg');
    expect(result.mime).toBe('image/jpeg');
    expect(encoded).toEqual(['image/jpeg']);
  });
  it('builds a real ICO (header + 3 PNG entries) from the PNG encode', async () => {
    const { deps } = fakeDeps();
    const file = new File([], 'photo.jpg', { type: 'image/jpeg' });
    const result = await convertImageFormat(file, { format: 'ico' }, deps);
    expect(result.mime).toBe('image/x-icon');
    const bytes = new Uint8Array(await result.blob.arrayBuffer());
    expect(bytes[0]).toBe(0);
    expect(bytes[1]).toBe(0);
    expect(bytes[2]).toBe(1); // ICO type
    expect(bytes[4]).toBe(3); // 3 sizes: 16/32/48
    expect(bytes[6]).toBe(16);
    expect(bytes[22]).toBe(32);
    expect(bytes[38]).toBe(48);
  });
  it('rejects undecodable input and bad quality', async () => {
    const { deps } = fakeDeps();
    await expect(
      convertImageFormat(new File([], 'doc.pdf', { type: 'application/pdf' }), { format: 'png' }, deps),
    ).rejects.toThrow(/cannot be decoded/);
    await expect(
      convertImageFormat(new File([], 'a.jpg', { type: 'image/jpeg' }), { format: 'jpg', quality: 0 }, deps),
    ).rejects.toThrow(/between 0 \(exclusive\) and 1/);
  });
});
