// Eduvelto — duplicateFileFinder tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  duplicatesCsv, findDuplicates, groupBySize, sha256Hex,
} from '../../tools/duplicateFileFinder';

describe('sha256Hex', () => {
  it('matches the known SHA-256 vectors', async () => {
    expect(await sha256Hex(new TextEncoder().encode('abc'))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
    expect(await sha256Hex(new Uint8Array(0))).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });
});

describe('groupBySize', () => {
  it('keeps only size groups with more than one file', () => {
    const files = [
      { name: 'a.txt', size: 3, bytes: new Uint8Array([1, 2, 3]) },
      { name: 'b.txt', size: 3, bytes: new Uint8Array([1, 2, 3]) },
      { name: 'c.txt', size: 9, bytes: new Uint8Array(9) },
    ];
    const groups = groupBySize(files);
    expect(groups).toHaveLength(1);
    expect(groups[0].map((f) => f.name)).toEqual(['a.txt', 'b.txt']);
  });
});

describe('findDuplicates', () => {
  const enc = (s: string): Uint8Array => new TextEncoder().encode(s);

  it('groups byte-identical files whatever their names', async () => {
    const groups = await findDuplicates([
      { name: 'photo.jpg', size: 5, bytes: enc('hello') },
      { name: 'photo-copy.jpg', size: 5, bytes: enc('hello') },
      { name: 'other.jpg', size: 5, bytes: enc('world') },
      { name: 'notes.txt', size: 4, bytes: enc('test') },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].files.map((f) => f.name).sort()).toEqual(['photo-copy.jpg', 'photo.jpg']);
    expect(groups[0].hash).toHaveLength(64);
    expect(groups[0].size).toBe(5);
  });

  it('does not group same-size files with different content', async () => {
    const groups = await findDuplicates([
      { name: 'a.txt', size: 3, bytes: enc('abc') },
      { name: 'b.txt', size: 3, bytes: enc('xyz') },
    ]);
    expect(groups).toHaveLength(0);
  });

  it('returns no groups when nothing repeats', async () => {
    const groups = await findDuplicates([
      { name: 'a.txt', size: 1, bytes: enc('a') },
      { name: 'b.txt', size: 2, bytes: enc('bb') },
    ]);
    expect(groups).toHaveLength(0);
  });
});

describe('duplicatesCsv', () => {
  it('writes one line per group with the hash, size and quoted names', () => {
    const csv = duplicatesCsv([
      { hash: 'aa'.repeat(32), size: 5, files: [{ name: 'a.jpg', size: 5 }, { name: 'b.jpg', size: 5 }] },
    ]);
    expect(csv).toBe(`sha256,size,files\n${'aa'.repeat(32)},5,"a.jpg"; "b.jpg"`);
  });
});
