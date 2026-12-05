// Eduvelto — batchRename tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RENAME_OPTIONS, applyPattern, fileDateString, renameFiles, sanitizeFileName, splitFileName,
} from '../../tools/batchRename';

const FILES = [
  { name: 'IMG_4821.JPG', lastModified: Date.UTC(2025, 4, 10, 12, 0, 0) },
  { name: 'IMG_4822.JPG', lastModified: Date.UTC(2025, 4, 11, 12, 0, 0) },
  { name: 'notes.txt', lastModified: Date.UTC(2025, 4, 9, 12, 0, 0) },
];

describe('splitFileName / fileDateString / sanitizeFileName', () => {
  it('splits stem and extension, and keeps dotfiles whole', () => {
    expect(splitFileName('IMG_4821.JPG')).toEqual({ stem: 'IMG_4821', ext: 'JPG' });
    expect(splitFileName('archive.tar.gz')).toEqual({ stem: 'archive.tar', ext: 'gz' });
    expect(splitFileName('.env')).toEqual({ stem: '.env', ext: '' });
    expect(splitFileName('noext')).toEqual({ stem: 'noext', ext: '' });
  });

  it('formats the file date as YYYY-MM-DD', () => {
    expect(fileDateString(Date.UTC(2025, 0, 5))).toBe('2025-01-05');
  });

  it('turns characters Windows/macOS forbid into underscores', () => {
    expect(sanitizeFileName('a/b:c*d?e"f<g>h|i')).toBe('a_b_c_d_e_f_g_h_i');
    expect(sanitizeFileName('   ')).toBe('file');
  });
});

describe('renameFiles', () => {
  it('applies a pattern with a padded counter and keeps the extension', () => {
    const out = renameFiles(FILES, { ...DEFAULT_RENAME_OPTIONS, pattern: 'paris-{n:3}' });
    expect(out.map((r) => r.newName)).toEqual(['paris-001.JPG', 'paris-002.JPG', 'paris-003.txt']);
  });

  it('supports {name}, {date} and {ext} tokens', () => {
    const out = renameFiles([FILES[0]], { ...DEFAULT_RENAME_OPTIONS, pattern: '{date} {name}.{ext}' });
    expect(out[0].newName).toBe('2025-05-10 IMG_4821.JPG');
  });

  it('starts the counter at the chosen number', () => {
    const out = renameFiles(FILES.slice(0, 2), { ...DEFAULT_RENAME_OPTIONS, pattern: 'pic-{n}', startNumber: 10 });
    expect(out.map((r) => r.newName)).toEqual(['pic-10.JPG', 'pic-11.JPG']);
  });

  it('orders the counter by name or by date', () => {
    const byName = renameFiles(FILES, { ...DEFAULT_RENAME_OPTIONS, pattern: '{n}-{name}', order: 'name' });
    expect(byName.find((r) => r.oldName === 'IMG_4821.JPG')?.newName).toBe('1-IMG_4821.JPG');
    expect(byName.find((r) => r.oldName === 'notes.txt')?.newName).toBe('3-notes.txt');
    const byDate = renameFiles(FILES, { ...DEFAULT_RENAME_OPTIONS, pattern: '{n}-{name}', order: 'date' });
    expect(byDate.find((r) => r.oldName === 'notes.txt')?.newName).toBe('1-notes.txt');
    expect(byDate.find((r) => r.oldName === 'IMG_4822.JPG')?.newName).toBe('3-IMG_4822.JPG');
  });

  it('runs find and replace on the old name before the pattern', () => {
    const out = renameFiles(FILES.slice(0, 2), {
      ...DEFAULT_RENAME_OPTIONS, pattern: '{name}', find: 'IMG_', replace: 'photo-',
    });
    expect(out.map((r) => r.newName)).toEqual(['photo-4821.JPG', 'photo-4822.JPG']);
  });

  it('supports a regular-expression find, and rejects a bad one', () => {
    const out = renameFiles(FILES.slice(0, 2), {
      ...DEFAULT_RENAME_OPTIONS, pattern: '{name}', find: '\\d+', replace: '#', useRegex: true,
    });
    expect(out.map((r) => r.newName)).toEqual(['IMG_#.JPG', 'IMG_# (2).JPG']);
    expect(() => renameFiles(FILES.slice(0, 1), {
      ...DEFAULT_RENAME_OPTIONS, pattern: '{name}', find: '(', replace: '', useRegex: true,
    })).toThrow('valid regular expression');
  });

  it('applies case changes to the name', () => {
    const out = renameFiles([{ name: 'My Photo.JPG', lastModified: 0 }], {
      ...DEFAULT_RENAME_OPTIONS, pattern: '{name}', caseChange: 'lower',
    });
    expect(out[0].newName).toBe('my photo.JPG');
    const title = renameFiles([{ name: 'my photo.JPG', lastModified: 0 }], {
      ...DEFAULT_RENAME_OPTIONS, pattern: '{name}', caseChange: 'title',
    });
    expect(title[0].newName).toBe('My Photo.JPG');
  });

  it('adds (2) when two files would collide', () => {
    const out = renameFiles(
      [
        { name: 'a.txt', lastModified: 0 },
        { name: 'b.txt', lastModified: 0 },
      ],
      { ...DEFAULT_RENAME_OPTIONS, pattern: 'same' },
    );
    expect(out.map((r) => r.newName)).toEqual(['same.txt', 'same (2).txt']);
  });

  it('rejects an empty pattern and a negative start number', () => {
    expect(() => renameFiles(FILES, { ...DEFAULT_RENAME_OPTIONS, pattern: '  ' })).toThrow('pattern');
    expect(() => renameFiles(FILES, { ...DEFAULT_RENAME_OPTIONS, startNumber: -1 })).toThrow('starting number');
  });

  it('leaves unknown tokens visible in the preview', () => {
    const out = renameFiles([FILES[0]], { ...DEFAULT_RENAME_OPTIONS, pattern: '{nam}-{n}' });
    expect(out[0].newName).toBe('{nam}-1.JPG');
  });
});

describe('applyPattern (exported for the preview)', () => {
  it('pads the counter to the requested width', () => {
    expect(applyPattern('x-{n:5}', 'a', 'txt', 7, '2025-01-01')).toBe('x-00007.txt');
    expect(applyPattern('{n}', 'a', '', 12, '2025-01-01')).toBe('12');
  });
});
