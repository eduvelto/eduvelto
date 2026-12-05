// Eduvelto — URL parser tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { parseUrl, urlPartsToCsv } from '../../tools/urlParser';

describe('urlParser', () => {
  it('splits the source anatomy example into its parts', () => {
    const r = parseUrl('https://user@shop.example.com:8443/shoes?size=42#reviews');
    expect(r).not.toBeNull();
    expect(r?.protocol).toBe('https:');
    expect(r?.username).toBe('user');
    expect(r?.host).toBe('shop.example.com:8443');
    expect(r?.hostname).toBe('shop.example.com');
    expect(r?.port).toBe('8443');
    expect(r?.pathname).toBe('/shoes');
    expect(r?.params).toEqual([{ name: 'size', value: '42' }]);
    expect(r?.fragment).toBe('reviews');
    expect(r?.assumedScheme).toBe(false);
  });

  it('assumes https:// when no scheme is typed', () => {
    const r = parseUrl('shop.example.com/shoes?size=42');
    expect(r?.assumedScheme).toBe(true);
    expect(r?.protocol).toBe('https:');
    expect(r?.hostname).toBe('shop.example.com');
  });

  it('reports the default port when none is given', () => {
    expect(parseUrl('https://example.com/')?.port).toBe('');
    expect(parseUrl('https://example.com/')?.defaultPort).toBe('443');
    expect(parseUrl('http://example.com/')?.defaultPort).toBe('80');
    expect(parseUrl('https://example.com:8443/')?.port).toBe('8443');
    expect(parseUrl('https://example.com:8443/')?.defaultPort).toBe('');
  });

  it('keeps repeated parameters as separate rows, in order', () => {
    const r = parseUrl('https://example.com/?tag=a&tag=b&tag=c');
    expect(r?.params).toEqual([
      { name: 'tag', value: 'a' },
      { name: 'tag', value: 'b' },
      { name: 'tag', value: 'c' },
    ]);
  });

  it('decodes percent-encoded values', () => {
    const r = parseUrl('https://example.com/search?q=caf%C3%A9&note=a%20b');
    expect(r?.params).toEqual([
      { name: 'q', value: 'café' },
      { name: 'note', value: 'a b' },
    ]);
  });

  it('handles a URL with no query and no fragment', () => {
    const r = parseUrl('https://example.com/about');
    expect(r?.params).toEqual([]);
    expect(r?.fragment).toBe('');
    expect(r?.search).toBe('');
    expect(r?.pathname).toBe('/about');
  });

  it('keeps the password separate from the username', () => {
    const r = parseUrl('https://admin:secret@example.com/');
    expect(r?.username).toBe('admin');
    expect(r?.password).toBe('secret');
  });

  it('rejects empty text and non-URLs', () => {
    expect(parseUrl('')).toBeNull();
    expect(parseUrl('   ')).toBeNull();
    expect(parseUrl('not a url at all')).toBeNull();
  });

  it('exports the parts and the parameters as CSV', () => {
    const r = parseUrl('https://example.com/shoes?size=42&color=red#reviews');
    expect(r).not.toBeNull();
    const csv = urlPartsToCsv(r!);
    expect(csv).toContain('part,value');
    expect(csv).toContain('protocol,https:');
    expect(csv).toContain('param:size,42');
    expect(csv).toContain('param:color,red');
    expect(csv).toContain('fragment,reviews');
  });
});
