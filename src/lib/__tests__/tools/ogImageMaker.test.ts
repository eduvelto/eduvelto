// Eduvelto — OG Image Maker engine tests (Social batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import { fitTitle, OG_HEIGHT, OG_WIDTH, wrapTextLines, type MeasureFn } from '../../tools/ogImageMaker';

/** Fake measure: every character is half the font size wide. */
const measure: MeasureFn = (text, fontSize) => text.length * fontSize * 0.5;

describe('wrapTextLines', () => {
  it('keeps a short text on one line', () => {
    expect(wrapTextLines('Hello world', 500, measure, 40, 4)).toEqual(['Hello world']);
  });

  it('wraps at word ends', () => {
    const lines = wrapTextLines('one two three four five', 100, measure, 40, 4);
    expect(lines).toEqual(['one', 'two', 'three', 'four…']);
  });

  it('hard-splits a single word wider than the line', () => {
    const lines = wrapTextLines('abcdefghij', 100, measure, 40, 4);
    expect(lines).toEqual(['abcde', 'fghij']);
  });

  it('cuts with an ellipsis past the line limit', () => {
    const lines = wrapTextLines('one two three four five six seven', 100, measure, 40, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith('…')).toBe(true);
  });

  it('returns no lines for empty text', () => {
    expect(wrapTextLines('   ', 100, measure, 40, 4)).toEqual([]);
  });
});

describe('fitTitle', () => {
  it('keeps a short title at the starting size', () => {
    const fitted = fitTitle('Hello world', 1000, measure, 96, 36, 4);
    expect(fitted.fontSize).toBe(96);
    expect(fitted.lines).toEqual(['Hello world']);
    expect(fitted.truncated).toBe(false);
  });

  it('shrinks the font for a long title instead of cutting it', () => {
    const title = 'A much longer title that needs several lines to fit on the card';
    const fitted = fitTitle(title, 600, measure, 96, 36, 4);
    expect(fitted.fontSize).toBeLessThan(96);
    expect(fitted.truncated).toBe(false);
    expect(fitted.lines.length).toBeLessThanOrEqual(4);
    expect(fitted.lines.join(' ')).toBe(title);
  });

  it('ends with an ellipsis only when the title is very long', () => {
    const title = 'word '.repeat(60).trim();
    const fitted = fitTitle(title, 600, measure, 96, 36, 4);
    expect(fitted.fontSize).toBe(36);
    expect(fitted.truncated).toBe(true);
    expect(fitted.lines[fitted.lines.length - 1].endsWith('…')).toBe(true);
    expect(fitted.lines).toHaveLength(4);
  });

  it('returns no lines for an empty title', () => {
    const fitted = fitTitle('   ', 600, measure);
    expect(fitted.lines).toEqual([]);
    expect(fitted.truncated).toBe(false);
  });
});

describe('og image size', () => {
  it('is 1200 by 630', () => {
    expect(OG_WIDTH).toBe(1200);
    expect(OG_HEIGHT).toBe(630);
  });
});
