import { describe, it, expect } from 'vitest';
import { sanitizeZipEntryName, dedupeEntryNames, defaultZipName } from '../../tools/zipMaker';

describe('sanitizeZipEntryName', () => {
  it('keeps a plain name', () => {
    expect(sanitizeZipEntryName('photo.jpg')).toBe('photo.jpg');
  });
  it('strips folders and traversal', () => {
    expect(sanitizeZipEntryName('../secret.txt')).toBe('secret.txt');
    expect(sanitizeZipEntryName('a/b/c.pdf')).toBe('c.pdf');
    expect(sanitizeZipEntryName('..\\evil.txt')).toBe('evil.txt');
  });
  it('never returns empty', () => {
    expect(sanitizeZipEntryName('')).toBe('file');
    expect(sanitizeZipEntryName('...')).toBe('...');
    expect(sanitizeZipEntryName('..')).toBe('file');
    expect(sanitizeZipEntryName('.')).toBe('file');
  });
  it('prefixes a bare dotfile', () => {
    expect(sanitizeZipEntryName('.env')).toBe('file.env');
  });
  it('keeps names with a second dot', () => {
    expect(sanitizeZipEntryName('.my.file.txt')).toBe('.my.file.txt');
  });
});

describe('dedupeEntryNames', () => {
  it('suffixes duplicates before the extension', () => {
    expect(dedupeEntryNames(['a.txt', 'a.txt', 'a.txt'])).toEqual(['a.txt', 'a (2).txt', 'a (3).txt']);
  });
  it('handles extension-less duplicates', () => {
    expect(dedupeEntryNames(['note', 'note'])).toEqual(['note', 'note (2)']);
  });
  it('leaves unique names alone and sanitises', () => {
    expect(dedupeEntryNames(['x.jpg', 'y.jpg'])).toEqual(['x.jpg', 'y.jpg']);
    expect(dedupeEntryNames(['a/b.txt', 'b.txt'])).toEqual(['b.txt', 'b (2).txt']);
  });
});

describe('defaultZipName', () => {
  it('formats the date as eduvelto-files-YYYY-MM-DD.zip', () => {
    expect(defaultZipName(new Date(2026, 11, 3))).toBe('eduvelto-files-2026-12-03.zip');
    expect(defaultZipName(new Date(2026, 0, 5))).toBe('eduvelto-files-2026-01-05.zip');
  });
});
