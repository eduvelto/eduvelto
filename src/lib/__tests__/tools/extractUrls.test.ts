// Eduvelto — Extract URLs logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { extractUrls, trimUrlTail } from '../../tools/extractUrls';

describe('trimUrlTail', () => {
  it('drops a trailing full stop or comma', () => {
    expect(trimUrlTail('https://example.com/page.')).toBe('https://example.com/page');
    expect(trimUrlTail('https://example.com/page,')).toBe('https://example.com/page');
  });

  it('keeps a closing bracket the link opened (Wikipedia style)', () => {
    expect(trimUrlTail('https://en.wikipedia.org/wiki/PC_Tools_(band)')).toBe(
      'https://en.wikipedia.org/wiki/PC_Tools_(band)',
    );
  });

  it('drops an unmatched closing bracket', () => {
    expect(trimUrlTail('https://example.com/y)')).toBe('https://example.com/y');
  });
});

describe('extractUrls', () => {
  it('finds http, https, ftp and www links in order', () => {
    const r = extractUrls('See https://eduvelto.com/bn/tools and www.example.com, or ftp://files.example.com/x.');
    expect(r.items).toEqual([
      'https://eduvelto.com/bn/tools',
      'www.example.com',
      'ftp://files.example.com/x',
    ]);
    expect(r.found).toBe(3);
  });

  it('trims sentence punctuation and unmatched brackets', () => {
    expect(extractUrls('(see https://example.com/page).').items).toEqual(['https://example.com/page']);
  });

  it('keeps balanced brackets inside the URL', () => {
    expect(extractUrls('https://en.wikipedia.org/wiki/Example_(disambiguation)').items).toEqual([
      'https://en.wikipedia.org/wiki/Example_(disambiguation)',
    ]);
  });

  it('does not find bare domains such as example.com', () => {
    expect(extractUrls('visit example.com or file.txt for details').items).toEqual([]);
  });

  it('finds links inside href attributes', () => {
    expect(extractUrls('<a href="https://example.com/a">link</a>').items).toEqual(['https://example.com/a']);
  });

  it('removes duplicates by default', () => {
    const r = extractUrls('https://a.com https://a.com https://b.com');
    expect(r.items).toEqual(['https://a.com', 'https://b.com']);
    expect(r.duplicatesRemoved).toBe(1);
  });

  it('sorts A-Z and Z-A', () => {
    expect(extractUrls('https://z.com https://a.com', { sort: 'az' }).items).toEqual([
      'https://a.com',
      'https://z.com',
    ]);
    expect(extractUrls('https://z.com https://a.com', { sort: 'za' }).items).toEqual([
      'https://z.com',
      'https://a.com',
    ]);
  });

  it('finds nothing in empty text', () => {
    expect(extractUrls('')).toEqual({ items: [], found: 0, duplicatesRemoved: 0 });
  });
});
