// Eduvelto — zipExtract tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import {
  centralDirectoryNames, extractAllToZip, extractZipEntry, inspectZip, safeZipEntryName, zipStem,
} from '../../tools/zipExtract';

async function makeZip(files: Record<string, string>, store = false): Promise<Uint8Array> {
  const zip = new JSZip();
  for (const [name, content] of Object.entries(files)) {
    zip.file(name, content, { compression: store ? 'STORE' : 'DEFLATE' });
  }
  return new Uint8Array(await zip.generateAsync({ type: 'arraybuffer' }));
}

describe('inspectZip', () => {
  it('lists files and folders with sizes from the central directory', async () => {
    const bytes = await makeZip({ 'docs/readme.txt': 'hello', 'photo.jpg': 'x'.repeat(100) });
    const info = inspectZip(bytes);
    expect(info.notAZip).toBe(false);
    expect(info.isZip64).toBe(false);
    expect(info.entries.map((e) => e.name)).toContain('docs/readme.txt');
    expect(info.entries.map((e) => e.name)).toContain('photo.jpg');
    const readme = info.entries.find((e) => e.name === 'docs/readme.txt');
    expect(readme?.size).toBe(5);
    expect(readme?.extractable).toBe(true);
    expect(readme?.method).toBe(8);
  });

  it('reports store-method entries too', async () => {
    const bytes = await makeZip({ 'a.txt': 'abc' }, true);
    const info = inspectZip(bytes);
    expect(info.entries[0].method).toBe(0);
    expect(info.entries[0].extractable).toBe(true);
  });

  it('rejects non-ZIP bytes', () => {
    const info = inspectZip(new TextEncoder().encode('this is not a zip file at all'));
    expect(info.notAZip).toBe(true);
    expect(info.entries).toHaveLength(0);
  });

  it('detects the encrypted flag when bit 0 is set in the central directory', async () => {
    const bytes = await makeZip({ 'secret.txt': 'locked' });
    // Flip bit 0 of the general-purpose flag in the central header.
    const sig = [0x50, 0x4b, 0x01, 0x02];
    let pos = -1;
    for (let i = 0; i < bytes.length - 4; i += 1) {
      if (bytes[i] === sig[0] && bytes[i + 1] === sig[1] && bytes[i + 2] === sig[2] && bytes[i + 3] === sig[3]) {
        pos = i;
        break;
      }
    }
    expect(pos).toBeGreaterThanOrEqual(0);
    bytes[pos + 8] = 0x01;
    const info = inspectZip(bytes);
    expect(info.entries[0].encrypted).toBe(true);
    expect(info.entries[0].extractable).toBe(false);
  });
});

describe('centralDirectoryNames', () => {
  it('returns the stored entry names', async () => {
    const bytes = await makeZip({ 'word/document.xml': '<w:document/>', 'a.txt': 'x' });
    expect(centralDirectoryNames(bytes)).toContain('word/document.xml');
  });
});

describe('safeZipEntryName', () => {
  it('strips path escapes (Zip-Slip)', () => {
    expect(safeZipEntryName('../../etc/passwd')).toBe('passwd');
    expect(safeZipEntryName('/abs/path.txt')).toBe('path.txt');
    expect(safeZipEntryName('folder/nested/file.txt')).toBe('file.txt');
    expect(safeZipEntryName('..')).toBe('file');
    expect(safeZipEntryName('')).toBe('file');
  });
});

describe('zipStem', () => {
  it('strips a trailing .zip', () => {
    expect(zipStem('photos.zip')).toBe('photos');
    expect(zipStem('archive.ZIP')).toBe('archive');
    expect(zipStem('noext')).toBe('noext');
  });
});

describe('extractZipEntry / extractAllToZip', () => {
  it('extracts one entry as a Blob with the original bytes', async () => {
    const bytes = await makeZip({ 'hello.txt': 'hello world' });
    const blob = await extractZipEntry(bytes.buffer as ArrayBuffer, 'hello.txt');
    expect(await blob.text()).toBe('hello world');
  });

  it('repacks all extractable entries into a new ZIP keeping the layout', async () => {
    const bytes = await makeZip({ 'a.txt': 'A', 'dir/b.txt': 'B' });
    const info = inspectZip(bytes);
    const blob = await extractAllToZip(bytes.buffer as ArrayBuffer, info.entries);
    const out = await JSZip.loadAsync(blob);
    expect(Object.keys(out.files).sort()).toEqual(['a.txt', 'dir/', 'dir/b.txt']);
    expect(await out.file('dir/b.txt')?.async('string')).toBe('B');
  });
});
