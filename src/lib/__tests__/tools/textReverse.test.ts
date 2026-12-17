// Eduvelto — Reverse Text logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { reverseGraphemes, reverseTextFull, splitGraphemes } from '../../tools/textReverse';

describe('splitGraphemes', () => {
  it('keeps a flag emoji as one grapheme', () => {
    expect(splitGraphemes('🇧🇩x')).toEqual(['🇧🇩', 'x']);
  });

  it('keeps a skin-tone emoji as one grapheme', () => {
    expect(splitGraphemes('👍🏽a')).toEqual(['👍🏽', 'a']);
  });

  it('splits plain text into single characters', () => {
    expect(splitGraphemes('abc')).toEqual(['a', 'b', 'c']);
  });
});

describe('reverseTextFull', () => {
  it('characters: mirrors the whole text', () => {
    expect(reverseTextFull('abc def', 'characters')).toBe('fed cba');
  });

  it('characters: emoji stay whole', () => {
    expect(reverseTextFull('a👋b', 'characters')).toBe('b👋a');
    expect(reverseTextFull('🇧🇩x', 'characters')).toBe('x🇧🇩');
    expect(reverseTextFull('👍🏽a', 'characters')).toBe('a👍🏽');
  });

  it('characters: reverses Bangla letters', () => {
    expect(reverseTextFull('আমি', 'characters')).toBe('মিআ');
    expect(reverseGraphemes('hello')).toBe('olleh');
  });

  it('words: reverses word order, keeps each word and the spacing', () => {
    expect(reverseTextFull('hello world', 'words')).toBe('world hello');
    expect(reverseTextFull('a  b', 'words')).toBe('b  a');
  });

  it('each-word: reverses the letters inside each word, keeps word order', () => {
    expect(reverseTextFull('hello world', 'each-word')).toBe('olleh dlrow');
    expect(reverseTextFull('abc def', 'each-word')).toBe('cba fed');
  });

  it('lines: turns a list upside down, last line first', () => {
    expect(reverseTextFull('one\ntwo\nthree', 'lines')).toBe('three\ntwo\none');
  });

  it('keeps spaces and punctuation, never removes them', () => {
    expect(reverseTextFull('a, b!', 'characters')).toBe('!b ,a');
  });

  it('empty text stays empty in every mode', () => {
    for (const mode of ['characters', 'words', 'each-word', 'lines'] as const) {
      expect(reverseTextFull('', mode)).toBe('');
    }
  });
});

describe('depth13 reverse lines line endings', () => {
  it('handles CRLF and CR line endings without leaving stray CRs', () => {
    expect(reverseTextFull('a\r\nb\r\nc', 'lines')).toBe('c\nb\na');
    expect(reverseTextFull('a\rb', 'lines')).toBe('b\na');
  });
});
