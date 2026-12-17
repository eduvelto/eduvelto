import { describe, expect, it } from 'vitest';
import {
  SCRAMBLE_WORDS,
  isScrambleCorrect,
  pickScrambleWords,
  scrambleEmojiRow,
  scrambleShareText,
  scrambleWord,
} from '../wordScramble';
import { numberMemoryEmojiRow, numberMemoryShareText } from '../humanBenchmark';

describe('word scramble', () => {
  it('scrambles to a different arrangement of the same letters', () => {
    for (const { word } of SCRAMBLE_WORDS) {
      const scrambled = scrambleWord(word, () => 0.42);
      expect(scrambled).not.toBe(word);
      expect(scrambled.split('').sort().join('')).toBe(word.split('').sort().join(''));
    }
  });
  it('picks distinct words for a game', () => {
    const picked = pickScrambleWords(10, () => 0.123);
    expect(picked).toHaveLength(10);
    expect(new Set(picked.map((p) => p.word)).size).toBe(10);
  });
  it('checks guesses case-insensitively', () => {
    expect(isScrambleCorrect(' Apple ', 'apple')).toBe(true);
    expect(isScrambleCorrect('apples', 'apple')).toBe(false);
  });
  it('builds an emoji summary and share text from real results', () => {
    expect(scrambleEmojiRow([true, false, true])).toBe('🟩🟥🟩');
    expect(scrambleShareText([true, true, false], 'en')).toContain('2/3');
    expect(scrambleShareText([true], 'bn')).toContain('🟩');
  });
});

describe('number memory share', () => {
  it('emoji row counts cleared levels plus the miss', () => {
    expect(numberMemoryEmojiRow(3, true)).toBe('🟩🟩🟩🟥');
    expect(numberMemoryEmojiRow(0, true)).toBe('🟥');
  });
  it('share text carries the real digit count', () => {
    expect(numberMemoryShareText(7, 4, 'en')).toContain('7 digits');
    expect(numberMemoryShareText(7, 4, 'bn')).toContain('7 অঙ্ক');
  });
});
