// Eduvelto — base64ToFile tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { decodeBase64ToFile, extractBase64Payload, findInvalidBase64Char, sanitizeFileStem } from '../../tools/base64ToFile';

// A 1x1 red PNG, the same example the Base64 to Image tool uses.
const RED_PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('extractBase64Payload', () => {
  it('pulls a payload out of a data URL, a snippet, or bare Base64', () => {
    expect(extractBase64Payload(`data:image/png;base64,${RED_PNG_B64}`)).toEqual({
      mimeHint: 'image/png', base64: RED_PNG_B64, isText: false,
    });
    expect(extractBase64Payload(`<img src="data:image/png;base64,${RED_PNG_B64}">`)?.base64).toBe(RED_PNG_B64);
    expect(extractBase64Payload(RED_PNG_B64)?.mimeHint).toBeNull();
  });

  it('marks a non-base64 data URL as text', () => {
    const out = extractBase64Payload('data:text/plain,hello%20world');
    expect(out?.isText).toBe(true);
    expect(out?.mimeHint).toBe('text/plain');
  });

  it('returns null for empty text', () => {
    expect(extractBase64Payload('   ')).toBeNull();
  });
});

describe('findInvalidBase64Char', () => {
  it('finds the first bad character, or -1 for clean input', () => {
    expect(findInvalidBase64Char('TWFu')).toBe(-1);
    expect(findInvalidBase64Char('TWFu!')).toBe(4);
    expect(findInvalidBase64Char('TW Fu')).toBe(-1); // spaces are ignored
    expect(findInvalidBase64Char('TWFu==')).toBe(-1);
    expect(findInvalidBase64Char('T=Fu')).toBe(1);
  });
});

describe('decodeBase64ToFile', () => {
  it('decodes a PNG and names it from the detected type', () => {
    const out = decodeBase64ToFile(RED_PNG_B64, 'my-image');
    expect(out.detected?.id).toBe('png');
    expect(out.suggestedName).toBe('my-image.png');
    expect(out.bytes[0]).toBe(0x89);
    expect(out.bytes[1]).toBe(0x50);
  });

  it('detects the type from the bytes, not the data-URL label', () => {
    const out = decodeBase64ToFile(`data:image/jpeg;base64,${RED_PNG_B64}`);
    expect(out.detected?.id).toBe('png');
    expect(out.mimeHint).toBe('image/jpeg');
    expect(out.suggestedName).toBe('decoded.png');
  });

  it('accepts URL-safe Base64 without padding', () => {
    // "--8_" is the URL-safe form of the standard Base64 "++8/".
    const out = decodeBase64ToFile('--8_', 'x');
    expect(Array.from(out.bytes)).toEqual([0xfb, 0xef, 0x3f]);
    expect(out.suggestedName).toBe('x.bin');
  });

  it('decodes a non-base64 data URL as percent-encoded text', () => {
    const out = decodeBase64ToFile('data:text/plain,hello%20world');
    expect(new TextDecoder().decode(out.bytes)).toBe('hello world');
    expect(out.detected?.id).toBe('text');
    expect(out.suggestedName).toBe('decoded.txt');
  });

  it('names the bad character position in the error', () => {
    expect(() => decodeBase64ToFile('TWFu!bad')).toThrow('Character 5');
  });

  it('rejects empty input', () => {
    expect(() => decodeBase64ToFile('  ')).toThrow('Paste a Base64');
  });
});

describe('sanitizeFileStem', () => {
  it('cleans illegal characters and never returns empty', () => {
    expect(sanitizeFileStem('my/file:name')).toBe('my_file_name');
    expect(sanitizeFileStem('')).toBe('decoded');
    expect(sanitizeFileStem('  report  ')).toBe('report');
  });
});
