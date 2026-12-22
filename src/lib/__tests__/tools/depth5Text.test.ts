import { describe, it, expect } from 'vitest';
import { decodeBase64, decodeBase64Url, encodeBase64 } from '../../tools/base64';
import { encodeUrl, decodeUrl } from '../../tools/urlTools';
import { generateLorem } from '../../tools/loremIpsum';
import { decodeHtmlEntities } from '../../tools/mainTablesTools';
import { testRegex, replaceWithRegex } from '../../tools/regexTester';
import { parseUnixInput, dateToUnix } from '../../tools/dateTimeTools';
import { uuidVersion } from '../../tools/hashTools';

describe('depth5 base64', () => {
  it('decodes missing padding (common paste)', () => {
    expect(decodeBase64('YQ')).toBe('a');
    expect(decodeBase64('aGVsbG8')).toBe('hello');
    expect(decodeBase64('  aGVs\nbG8= ')).toBe('hello');
  });
  it('rejects impossible length and excess padding', () => {
    expect(() => decodeBase64('A')).toThrow(/Base64/);
    expect(() => decodeBase64('YQ===')).toThrow(/Base64/);
    expect(() => decodeBase64('====')).toThrow(/Base64/);
    expect(() => decodeBase64('Y=Q=')).toThrow(/Base64/);
  });
  it('base64url accepts optional padding, rejects length % 4 === 1', () => {
    expect(decodeBase64Url('aGVsbG8=')).toBe('hello');
    expect(decodeBase64Url('aGVsbG8')).toBe('hello');
    expect(() => decodeBase64Url('A')).toThrow(/Base64URL/);
  });
  it('huge Bangla round-trips', () => {
    const big = 'বাংলা '.repeat(50000);
    expect(decodeBase64(encodeBase64(big))).toBe(big);
  });
});

describe('depth5 url', () => {
  it('full-URL scope keeps :// ? & intact, encodes Bangla/space', () => {
    const out = encodeUrl('https://eduvelto.com/tools?search=বাংলা বই&x=1', 'full');
    expect(out.startsWith('https://eduvelto.com/tools?search=')).toBe(true);
    expect(out).toContain('&x=1');
    expect(out).not.toContain(' ');
    expect(decodeUrl(out)).toBe('https://eduvelto.com/tools?search=বাংলা বই&x=1');
  });
  it('component scope stays the default', () => {
    expect(encodeUrl('a b&c')).toBe('a%20b%26c');
  });
  it('plus-as-space is opt-in for form data', () => {
    expect(decodeUrl('a+b')).toBe('a+b');
    expect(decodeUrl('a+b', true)).toBe('a b');
    expect(decodeUrl('a%2Bb', true)).toBe('a+b');
  });
  it('lone surrogate gives a clear error, not a raw URIError', () => {
    expect(() => encodeUrl('\uD800')).toThrow(/cannot be URL-encoded/);
  });
});

describe('depth5 lorem', () => {
  it('offset rotates sentences after the Lorem opening (honest regenerate)', () => {
    // startWithLorem (default) pins the opening sentence; rotation
    // changes what follows. With it off, rotation moves the start.
    const a = generateLorem({ paragraphs: 1, sentencesPerParagraph: 2 });
    const b = generateLorem({ paragraphs: 1, sentencesPerParagraph: 2, offset: 1 });
    expect(a.startsWith('Lorem ipsum')).toBe(true);
    expect(b.startsWith('Lorem ipsum')).toBe(true);
    expect(b).not.toBe(a);
    expect(generateLorem({ paragraphs: 1, sentencesPerParagraph: 1, offset: 10 })).toContain('Lorem ipsum');
    const c = generateLorem({ paragraphs: 1, sentencesPerParagraph: 1, startWithLorem: false, offset: 1 });
    expect(c.startsWith('Lorem ipsum')).toBe(false);
  });
});

describe('depth5 html entities', () => {
  it('decodes uppercase-X hex and common named entities', () => {
    expect(decodeHtmlEntities('&#X41;&#x42;&#67;')).toBe('ABC');
    expect(decodeHtmlEntities('&copy; &mdash; &apos;')).toBe('© — \'');
  });
  it('unknown / malformed entities stay untouched', () => {
    expect(decodeHtmlEntities('&nosuchentity; &#x; &#;')).toBe('&nosuchentity; &#x; &#;');
  });
});

describe('depth5 regex', () => {
  it('duplicate flags do not crash', () => {
    const r = testRegex('\\d+', 'ggii', 'a1 b2');
    expect(r.valid).toBe(true);
    expect(r.total).toBe(2);
    expect(replaceWithRegex('\\d+', 'gg', 'a1', '#').result).toBe('a#');
  });
  it('total counts past the stored-match cap and flags truncation', () => {
    const r = testRegex('a', 'g', 'a'.repeat(600));
    expect(r.total).toBe(600);
    expect(r.matches.length).toBe(500);
    expect(r.truncated).toBe(true);
    const small = testRegex('a', 'g', 'aaa');
    expect(small.truncated).toBe(false);
  });
  it('named groups are exposed', () => {
    const r = testRegex('(?<year>\\d{4})-(?<month>\\d{2})', 'g', '2026-12');
    expect(r.matches[0].namedGroups).toEqual({ year: '2026', month: '12' });
  });
  it('empty pattern / Bangla text do not hang', () => {
    expect(testRegex('', 'g', 'বাংলা').valid).toBe(true);
    expect(testRegex('বাংলা', 'g', 'আমি বাংলা বলি, বাংলা ভালোবাসি').total).toBe(2);
  });
});

describe('depth5 timestamp', () => {
  it('accepts Bangla digits', () => {
    expect(parseUnixInput('১৭০০০০০০০০')).toEqual({ seconds: 1700000000, millis: false });
    expect(parseUnixInput('১,৭০০,০০০,০০০').seconds).toBe(1700000000);
  });
  it('rejects impossible dates/times instead of rolling over', () => {
    expect(() => dateToUnix('2026-02-30', '10:00', 'Asia/Dhaka')).toThrow();
    expect(() => dateToUnix('2026-13-01', '10:00', 'Asia/Dhaka')).toThrow();
    expect(() => dateToUnix('2026-12-17', '24:00', 'Asia/Dhaka')).toThrow();
    expect(() => dateToUnix('2026-12-17', '10:60', 'Asia/Dhaka')).toThrow();
  });
  it('valid Dhaka conversion unchanged', () => {
    // 2026-12-17 12:00 Asia/Dhaka = 06:00 UTC
    expect(dateToUnix('2026-12-17', '12:00', 'Asia/Dhaka')).toBe(Date.UTC(2026, 11, 17, 6, 0, 0) / 1000);
  });
});

describe('depth5 uuid', () => {
  it('reports version, nil and invalid', () => {
    expect(uuidVersion('550e8400-e29b-41d4-a716-446655440000')).toBe(4);
    expect(uuidVersion('00000000-0000-0000-0000-000000000000')).toBe(0);
    expect(uuidVersion('not-a-uuid')).toBeNull();
    expect(uuidVersion(' 550E8400-E29B-41D4-A716-446655440000 ')).toBe(4);
  });
});
