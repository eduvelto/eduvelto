// Eduvelto — Instagram Line Breaks engine tests (Social batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import {
  addInstagramLineBreaks,
  FILLER_CHARS,
  type LineBreakFiller,
} from '../../tools/instagramLineBreaks';

describe('addInstagramLineBreaks', () => {
  it('fills a blank line with the Braille blank by default', () => {
    const r = addInstagramLineBreaks('প্রথম অনুচ্ছেদ\n\nদ্বিতীয় অনুচ্ছেদ');
    expect(r.output).toBe(`প্রথম অনুচ্ছেদ\n${FILLER_CHARS.invisible}\nদ্বিতীয় অনুচ্ছেদ`);
    expect(r.blankLines).toBe(1);
    expect(r.output.split('\n')[1]).toBe('⠀');
    expect(r.output.codePointAt(r.output.indexOf('\n') + 1)).toBe(0x2800);
  });

  it('fills several blank lines and counts them', () => {
    const r = addInstagramLineBreaks('এক\n\n\nদুই\n\nতিন');
    expect(r.blankLines).toBe(3);
    expect(r.output.split('\n')).toHaveLength(6);
  });

  it('treats a spaces-only line as blank', () => {
    const r = addInstagramLineBreaks('এক\n   \nদুই');
    expect(r.blankLines).toBe(1);
    expect(r.output.split('\n')[1]).toBe('⠀');
  });

  it('trims trailing spaces from non-blank lines', () => {
    const r = addInstagramLineBreaks('এক   \n\nদুই\t ');
    expect(r.output).toBe('এক\n⠀\nদুই');
  });

  it('uses a dot or a full stop when asked', () => {
    const dot = addInstagramLineBreaks('এক\n\nদুই', 'dot' as LineBreakFiller);
    expect(dot.output.split('\n')[1]).toBe('·');
    const stop = addInstagramLineBreaks('এক\n\nদুই', 'fullstop' as LineBreakFiller);
    expect(stop.output.split('\n')[1]).toBe('.');
  });

  it('leaves text without blank lines unchanged', () => {
    const r = addInstagramLineBreaks('এক লাইন');
    expect(r.output).toBe('এক লাইন');
    expect(r.blankLines).toBe(0);
  });

  it('normalises CRLF to LF', () => {
    const r = addInstagramLineBreaks('এক\r\n\r\nদুই');
    expect(r.output).toBe('এক\n⠀\nদুই');
    expect(r.blankLines).toBe(1);
  });

  it('counts characters by code point, one per filler', () => {
    const r = addInstagramLineBreaks('ab\n\ncd');
    expect(r.charCount).toBe(7);
  });

  it('handles empty input', () => {
    const r = addInstagramLineBreaks('');
    expect(r.output).toBe('');
    expect(r.blankLines).toBe(0);
    expect(r.charCount).toBe(0);
  });
});
