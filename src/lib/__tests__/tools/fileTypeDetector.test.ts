// Eduvelto — fileTypeDetector tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import {
  detectFileType, fileExtension, firstBytesHex, knownFormatCount,
} from '../../tools/fileTypeDetector';

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values);
}

describe('detectFileType signatures', () => {
  it('recognises PNG, JPEG, GIF, PDF from magic bytes', () => {
    expect(detectFileType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)).detected?.id).toBe('png');
    expect(detectFileType(bytes(0xff, 0xd8, 0xff, 0xe0)).detected?.id).toBe('jpeg');
    expect(detectFileType(bytes(0x47, 0x49, 0x46, 0x38, 0x39, 0x61)).detected?.id).toBe('gif');
    expect(detectFileType(new TextEncoder().encode('%PDF-1.7 rest')).detected?.id).toBe('pdf');
  });

  it('tells RIFF containers apart by their 8-byte tag', () => {
    const riff = (tag: string): Uint8Array => {
      const head = new TextEncoder().encode(`RIFF\x00\x00\x00\x00${tag}`);
      return head;
    };
    expect(detectFileType(riff('WEBP')).detected?.id).toBe('webp');
    expect(detectFileType(riff('WAVE')).detected?.id).toBe('wav');
    expect(detectFileType(riff('AVI ')).detected?.id).toBe('avi');
  });

  it('reads ISO-BMFF brands at offset 4 (AVIF, HEIC, MP4)', () => {
    const ftyp = (brand: string): Uint8Array => {
      const head = new Uint8Array(12);
      head.set([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70]);
      head.set(new TextEncoder().encode(brand), 8);
      return head;
    };
    expect(detectFileType(ftyp('avif')).detected?.id).toBe('avif');
    expect(detectFileType(ftyp('heic')).detected?.id).toBe('heic');
    expect(detectFileType(ftyp('isom')).detected?.id).toBe('mp4');
  });

  it('recognises archives, executables, fonts and data files', () => {
    expect(detectFileType(bytes(0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00)).detected?.id).toBe('rar');
    expect(detectFileType(bytes(0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c)).detected?.id).toBe('7z');
    expect(detectFileType(bytes(0x1f, 0x8b, 0x08)).detected?.id).toBe('gz');
    expect(detectFileType(bytes(0x4d, 0x5a, 0x90, 0x00)).detected?.id).toBe('exe');
    expect(detectFileType(bytes(0x7f, 0x45, 0x4c, 0x46)).detected?.id).toBe('elf');
    expect(detectFileType(bytes(0x77, 0x4f, 0x46, 0x32)).detected?.id).toBe('woff2');
    expect(detectFileType(new TextEncoder().encode('SQLite format 3\0')).detected?.id).toBe('sqlite');
    expect(detectFileType(bytes(0x00, 0x61, 0x73, 0x6d)).detected?.id).toBe('wasm');
  });

  it('tells a Java class file from a macOS fat binary by the version bytes', () => {
    // Class file: CA FE BA BE 00 00 00 34 (major version 52).
    expect(detectFileType(bytes(0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 0x34)).detected?.id).toBe('class');
    // Fat binary: CA FE BA BE 00 00 00 02 (two architectures).
    expect(detectFileType(bytes(0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 0x02)).detected?.id).toBe('macho-fat');
  });

  it('recognises TAR by the ustar marker at offset 257', () => {
    const tar = new Uint8Array(300);
    tar.set(new TextEncoder().encode('ustar'), 257);
    expect(detectFileType(tar).detected?.id).toBe('tar');
  });
});

describe('detectFileType ZIP containers', () => {
  async function zipBytes(files: Record<string, string>): Promise<Uint8Array> {
    const zip = new JSZip();
    for (const [name, content] of Object.entries(files)) zip.file(name, content);
    return new Uint8Array(await zip.generateAsync({ type: 'arraybuffer' }));
  }

  it('tells DOCX, XLSX, PPTX, EPUB and APK apart by their contents', async () => {
    expect(detectFileType(await zipBytes({ 'word/document.xml': '<w:document/>' })).detected?.id).toBe('docx');
    expect(detectFileType(await zipBytes({ 'xl/workbook.xml': '<workbook/>' })).detected?.id).toBe('xlsx');
    expect(detectFileType(await zipBytes({ 'ppt/presentation.xml': '<p:presentation/>' })).detected?.id).toBe('pptx');
    expect(detectFileType(await zipBytes({ mimetype: 'application/epub+zip', 'META-INF/container.xml': '<c/>' })).detected?.id).toBe('epub');
    expect(detectFileType(await zipBytes({ 'AndroidManifest.xml': 'x' })).detected?.id).toBe('apk');
  });

  it('falls back to plain ZIP when the contents match nothing', async () => {
    expect(detectFileType(await zipBytes({ 'random.txt': 'hello' })).detected?.id).toBe('zip');
  });
});

describe('detectFileType text and unknown', () => {
  it('recognises UTF-8 text and BOMs, and rejects binary garbage', () => {
    expect(detectFileType(new TextEncoder().encode('Hello, world — plain text.\n')).detected?.id).toBe('text');
    expect(detectFileType(bytes(0xef, 0xbb, 0xbf, 0x68, 0x69)).detected?.id).toBe('text');
    expect(detectFileType(bytes(0xff, 0xfe, 0x68, 0x00)).detected?.id).toBe('text');
    expect(detectFileType(bytes(0x00, 0x01, 0x02, 0x03, 0xff, 0xfe, 0x7f, 0x00)).detected).toBeNull();
  });

  it('recognises SVG from its text start', () => {
    expect(detectFileType(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>')).detected?.id).toBe('svg');
    expect(detectFileType(new TextEncoder().encode('<?xml version="1.0"?>\n<svg><circle/></svg>')).detected?.id).toBe('svg');
  });

  it('reports match / mismatch / no-extension against the file name', () => {
    const png = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    expect(detectFileType(png, 'photo.png').match).toBe('match');
    expect(detectFileType(png, 'invoice.pdf').match).toBe('mismatch');
    expect(detectFileType(png, 'download').match).toBe('no-extension');
    expect(detectFileType(bytes(0x00, 0x01, 0x02), 'x.bin').match).toBe('unknown');
  });

  it('shows the first 64 bytes as hex', () => {
    expect(firstBytesHex(bytes(0x89, 0x50, 0x4e, 0x47))).toBe('89 50 4e 47');
    expect(detectFileType(bytes(0x89, 0x50, 0x4e, 0x47)).hexPreview).toBe('89 50 4e 47');
  });

  it('knows more than 60 formats', () => {
    expect(knownFormatCount()).toBeGreaterThanOrEqual(60);
  });
});

describe('fileExtension', () => {
  it('lowercases and strips directories', () => {
    expect(fileExtension('photos/IMG_01.JPG')).toBe('jpg');
    expect(fileExtension('download')).toBe('');
    expect(fileExtension('.env')).toBe('');
  });
});
