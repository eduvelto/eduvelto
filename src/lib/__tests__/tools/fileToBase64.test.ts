// Eduvelto — fileToBase64 tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  base64OutputSize, buildCssUrl, buildDataUrl, buildImgTag, bytesToBase64, formatBase64Output, wrapBase64,
} from '../../tools/fileToBase64';

describe('bytesToBase64', () => {
  it('encodes the classic vectors with padding', () => {
    const enc = (s: string): string => bytesToBase64(new TextEncoder().encode(s));
    expect(enc('')).toBe('');
    expect(enc('f')).toBe('Zg==');
    expect(enc('fo')).toBe('Zm8=');
    expect(enc('foo')).toBe('Zm9v');
    expect(enc('Man')).toBe('TWFu');
    expect(enc('Hello, world!')).toBe('SGVsbG8sIHdvcmxkIQ==');
  });

  it('round-trips binary bytes', () => {
    const bytes = new Uint8Array([0x00, 0xff, 0x89, 0x50, 0x4e, 0x47]);
    expect(bytesToBase64(bytes)).toBe('AP+JUE5H');
  });
});

describe('wrapBase64', () => {
  it('wraps at 76 characters by default', () => {
    const text = 'A'.repeat(200);
    const wrapped = wrapBase64(text);
    const lines = wrapped.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toHaveLength(76);
    expect(lines[2]).toHaveLength(48);
  });

  it('leaves short text alone', () => {
    expect(wrapBase64('TWFu')).toBe('TWFu');
  });
});

describe('output builders', () => {
  it('builds a data URL, a CSS url() and an HTML img tag', () => {
    expect(buildDataUrl('image/png', 'iVBORw==')).toBe('data:image/png;base64,iVBORw==');
    expect(buildCssUrl('image/png', 'iVBORw==')).toBe('url("data:image/png;base64,iVBORw==")');
    expect(buildImgTag('image/png', 'iVBORw==', 'icon.png')).toBe(
      '<img src="data:image/png;base64,iVBORw==" alt="icon.png">',
    );
  });

  it('formatBase64Output picks the right shape and wraps plain output', () => {
    const b64 = 'A'.repeat(100);
    expect(formatBase64Output(b64, 'image/png', 'plain', 'x.png', true).split('\n')).toHaveLength(2);
    expect(formatBase64Output(b64, 'image/png', 'plain', 'x.png', false)).toBe(b64);
    expect(formatBase64Output(b64, 'image/png', 'data-url', 'x.png', true)).toBe(`data:image/png;base64,${b64}`);
    expect(formatBase64Output(b64, 'image/png', 'css', 'x.png', false)).toBe(`url("data:image/png;base64,${b64}")`);
    expect(formatBase64Output(b64, 'image/png', 'html', 'x.png', false)).toBe(
      `<img src="data:image/png;base64,${b64}" alt="x.png">`,
    );
  });

  it('base64OutputSize is about a third larger than the file', () => {
    expect(base64OutputSize(3)).toBe(4);
    expect(base64OutputSize(6)).toBe(8);
    expect(base64OutputSize(7)).toBe(12);
  });
});
