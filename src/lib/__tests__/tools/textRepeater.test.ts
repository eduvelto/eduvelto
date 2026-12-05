// Eduvelto — Text Repeater logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  decodeCustomSeparator,
  repeatText,
  separatorFor,
  TEXT_REPEAT_MAX_CHARS,
  TEXT_REPEAT_MAX_COPIES,
} from '../../tools/textRepeater';

describe('decodeCustomSeparator', () => {
  it('turns \\n into a line break and \\t into a tab', () => {
    expect(decodeCustomSeparator('a\\nb')).toBe('a\nb');
    expect(decodeCustomSeparator('a\\tb')).toBe('a\tb');
  });

  it('turns \\\\ into one backslash', () => {
    expect(decodeCustomSeparator('a\\\\b')).toBe('a\\b');
    expect(decodeCustomSeparator('\\\\n')).toBe('\\n');
  });

  it('keeps other backslash sequences literally', () => {
    expect(decodeCustomSeparator('a\\xb')).toBe('a\\xb');
  });
});

describe('separatorFor', () => {
  it('maps each preset to its separator', () => {
    expect(separatorFor('newline')).toBe('\n');
    expect(separatorFor('space')).toBe(' ');
    expect(separatorFor('comma')).toBe(', ');
    expect(separatorFor('none')).toBe('');
    expect(separatorFor('custom', 'x\\ny')).toBe('x\ny');
  });
});

describe('repeatText', () => {
  it('repeats with the separator only between copies', () => {
    expect(repeatText('ab', 3, '-')).toBe('ab-ab-ab');
    expect(repeatText('hi', 1, '\n')).toBe('hi');
  });

  it('repeats a whole paragraph with new lines', () => {
    expect(repeatText('line', 3, '\n')).toBe('line\nline\nline');
  });

  it('empty text repeats to an empty result', () => {
    expect(repeatText('', 5, '\n')).toBe('');
  });

  it('rejects counts below 1 and above 100,000', () => {
    expect(() => repeatText('x', 0, '')).toThrow();
    expect(() => repeatText('x', TEXT_REPEAT_MAX_COPIES + 1, '')).toThrow();
    expect(() => repeatText('x', 1.5, '')).toThrow();
  });

  it('rejects a result over 20 million characters', () => {
    expect(() => repeatText('x'.repeat(300), 100000, '')).toThrow(/20,000,000/);
  });

  it('accepts the maximum: 100,000 copies of one character', () => {
    expect(repeatText('x', TEXT_REPEAT_MAX_COPIES, '').length).toBe(TEXT_REPEAT_MAX_COPIES);
  });

  it('names the 20 million character cap in the error', () => {
    expect(TEXT_REPEAT_MAX_CHARS).toBe(20_000_000);
  });
});
