// Eduvelto — Unicode inspector tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  inspectUnicode,
  unicodeCategory,
  unicodeToCsv,
  utf8BytesOf,
  UNICODE_INSPECT_LIMIT,
} from '../../tools/unicodeInspector';

describe('unicodeInspector', () => {
  it('inspects plain ASCII: one byte, one UTF-16 unit, decimal HTML code', () => {
    const r = inspectUnicode('A');
    expect(r.total).toBe(1);
    expect(r.truncated).toBe(false);
    const c = r.chars[0];
    expect(c.codePointHex).toBe('U+0041');
    expect(c.kind).toBe('Lu');
    expect(c.utf8Bytes).toEqual([0x41]);
    expect(c.utf8Hex).toBe('41');
    expect(c.utf16Units).toEqual([0x41]);
    expect(c.htmlEntity).toBe('&#65;');
    expect(c.isInvisible).toBe(false);
  });

  it('encodes multi-byte UTF-8 correctly', () => {
    expect(utf8BytesOf(0xe9)).toEqual([0xc3, 0xa9]); // é
    expect(utf8BytesOf(0x9acb)).toEqual([0xe9, 0xab, 0x8b]); // 槫
    expect(utf8BytesOf(0x1f44d)).toEqual([0xf0, 0x9f, 0x91, 0x8d]); // 👍
  });

  it('counts an astral emoji as one code point but two UTF-16 units', () => {
    const r = inspectUnicode('👍');
    expect(r.total).toBe(1);
    expect(r.jsLength).toBe(2);
    expect(r.totalUtf8Bytes).toBe(4);
    expect(r.chars[0].codePointHex).toBe('U+1F44D');
    expect(r.chars[0].utf16Units).toHaveLength(2);
    expect(r.chars[0].kind).toBe('So');
  });

  it('shows a skin-tone emoji as two code points', () => {
    const r = inspectUnicode('👍🏽');
    expect(r.total).toBe(2);
    expect(r.chars[0].codePointHex).toBe('U+1F44D');
    expect(r.chars[1].codePointHex).toBe('U+1F3FD');
    expect(r.chars[1].kind).toBe('Sk');
  });

  it('names a zero-width space and flags it invisible', () => {
    const r = inspectUnicode('A​B');
    expect(r.total).toBe(3);
    expect(r.chars[1].codePointHex).toBe('U+200B');
    expect(r.chars[1].name).toBe('Zero Width Space');
    expect(r.chars[1].isInvisible).toBe(true);
    expect(r.chars[0].isInvisible).toBe(false);
  });

  it('names a byte order mark and a non-breaking space', () => {
    const r = inspectUnicode('﻿ ');
    expect(r.chars[0].name).toBe('Byte Order Mark (Zero Width No-Break Space)');
    expect(r.chars[1].name).toBe('No-Break Space');
  });

  it('classifies kinds via Unicode general categories', () => {
    expect(unicodeCategory('a')).toBe('Ll');
    expect(unicodeCategory('5')).toBe('Nd');
    expect(unicodeCategory(' ')).toBe('Zs');
    expect(unicodeCategory('€')).toBe('Sc');
    expect(unicodeCategory(',')).toBe('Po');
    expect(unicodeCategory('অ')).toBe('Lo');
  });

  it('cuts the table at 2,000 characters but keeps the totals', () => {
    const r = inspectUnicode('a'.repeat(2500));
    expect(r.chars).toHaveLength(UNICODE_INSPECT_LIMIT);
    expect(r.total).toBe(2500);
    expect(r.truncated).toBe(true);
    expect(r.totalUtf8Bytes).toBe(2500);
  });

  it('exports CSV with a header and one row per character', () => {
    const r = inspectUnicode('Aé');
    const csv = unicodeToCsv(r.chars);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('index,character,code_point,kind,utf8_bytes,utf16_units,html_code');
    expect(lines[1]).toBe('0,A,U+0041,Lu,41,U+0041,&#65;');
    expect(lines[2]).toBe('1,é,U+00E9,Ll,C3 A9,U+00E9,&#233;');
  });

  it('handles empty text', () => {
    const r = inspectUnicode('');
    expect(r.total).toBe(0);
    expect(r.chars).toEqual([]);
    expect(r.truncated).toBe(false);
  });
});

describe('depth13 unicode invisible names', () => {
  it('names typographic spaces and marks them invisible', () => {
    const chars = inspectUnicode('\u2002\u2003\u2009\u2800\u3164').chars;
    expect(chars.map((c) => c.name)).toEqual([
      'En Space',
      'Em Space',
      'Thin Space',
      'Braille Pattern Blank',
      'Hangul Filler',
    ]);
    expect(chars.every((c) => c.isInvisible)).toBe(true);
  });
  it('marks variation selectors invisible', () => {
    expect(inspectUnicode('\ufe0f').chars[0].isInvisible).toBe(true);
  });
});
