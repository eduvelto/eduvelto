// Depth batch 14 (17 Dec 2026) — regression tests for proven bugs.
import { describe, expect, it } from 'vitest';
import { medianModeOf, lcmHcfOf, factorialExact, permCombExact, permComb } from '../../tools/mathTools';
import { gregorianToHijri, hijriToGregorian, formatHijri } from '../../tools/hijriDate';
import { banglaToGregorian, gregorianToBangla } from '../../tools/banglaDate';
import { sniffImageMime, looksLikeBase64 } from '../../tools/imageConvert';
import { safeZipFileName, dedupeEntryNames } from '../../tools/zipMaker';
import { validateSvgJpgSize } from '../../tools/svgToJpg';
import { decodeCustomSeparator, repeatText } from '../../tools/textRepeater';
import { splitTextToLines } from '../../tools/textPdf';
import { countText } from '../../tools/textUtils';
import {
  palindromeInfo, isAnagram, keywordDensity, countWords,
  readabilityScore, wordsToNumberEn, wordsToNumberBn,
} from '../../tools/textTools';

describe('depth14 math', () => {
  it('median of huge equal values does not overflow', () => {
    expect(medianModeOf([1e308, 1e308])?.median).toBe(1e308);
    expect(medianModeOf([-1e308, 1e308])?.median).toBe(0);
  });
  it('lcm exact beyond old 1e15 cap, null past safe integer', () => {
    expect(lcmHcfOf([1000003, 999999937])?.lcm).toBe(1000002936999811);
    expect(lcmHcfOf([999999937, 999999929])).toBeNull();
  });
  it('factorial exact digits', () => {
    expect(factorialExact(0)).toBe('1');
    expect(factorialExact(25)).toBe('15511210043330985984000000');
    expect(factorialExact(171)).toBeNull();
  });
  it('perm/comb exact', () => {
    expect(permCombExact(10, 3)).toEqual({ nPr: '720', nCr: '120' });
    expect(permCombExact(52, 5)?.nCr).toBe('2598960');
    expect(permCombExact(100, 50)?.nCr).toBe('100891344545564193334812497256');
    expect(permComb(10, 3)).toEqual({ nPr: 720, nCr: 120 });
  });
});

describe('depth14 dates', () => {
  it('hijri rejects 31 Feb and 30th of a 29-day month', () => {
    expect(() => gregorianToHijri(2026, 2, 31)).toThrow();
    // Safar (month 2) has 29 days in the tabular calendar.
    expect(() => hijriToGregorian({ year: 1447, month: 2, day: 30 })).toThrow(/29 days/);
    expect(() => hijriToGregorian({ year: 0, month: 1, day: 1 })).toThrow();
  });
  it('hijri round-trips every month start/end', () => {
    for (const y of [1446, 1447, 1448, 1500]) {
      for (let m = 1; m <= 12; m++) {
        for (const d of [1, 29]) {
          const g = hijriToGregorian({ year: y, month: m, day: d });
          expect(gregorianToHijri(g.year, g.month, g.day)).toEqual({ year: y, month: m, day: d });
        }
      }
    }
  });
  it('formatHijri bn digits', () => {
    expect(formatHijri({ year: 1447, month: 9, day: 1 }, 'bn')).toBe('১ রমজান ১৪৪৭');
  });
  it('bangla round-trip + year guard', () => {
    expect(gregorianToBangla(2026, 4, 14)).toEqual({ year: 1433, month: 1, day: 1 });
    expect(banglaToGregorian({ year: 1433, month: 1, day: 1 })).toEqual({ year: 2026, month: 4, day: 14 });
    expect(banglaToGregorian({ year: 0, month: 1, day: 1 })).toBeNull();
    expect(banglaToGregorian({ year: 1433, month: 11, day: 30 })).toBeNull(); // Falgun 1433 = 29
  });
});

describe('depth14 image/zip/svg/pdf helpers', () => {
  it('sniffImageMime by magic bytes', () => {
    expect(sniffImageMime(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffImageMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('image/png');
    expect(sniffImageMime(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBe('image/gif');
    expect(sniffImageMime(new TextEncoder().encode('<svg xmlns="x"></svg>'))).toBe('image/svg+xml');
    expect(sniffImageMime(new Uint8Array([1, 2, 3]))).toBeNull();
    expect(looksLikeBase64('/9j/4AAQ')).toBe(true);
  });
  it('safeZipFileName', () => {
    expect(safeZipFileName('My Files.ZIP')).toBe('My Files.zip');
    expect(safeZipFileName('../../etc/passwd')).toBe('passwd.zip');
    expect(safeZipFileName('')).toBe('files.zip');
    expect(safeZipFileName('.zip')).toBe('files.zip');
    expect(dedupeEntryNames(['a.txt', 'A.txt'])).toEqual(['a.txt', 'A.txt']);
  });
  it('svg size total pixel cap', () => {
    expect(() => validateSvgJpgSize(8192, 8192)).toThrow(/40 megapixels/);
    expect(() => validateSvgJpgSize(8192, 4000)).not.toThrow();
  });
  it('splitTextToLines does not tear emoji', () => {
    const lines = splitTextToLines('😀'.repeat(25), 10);
    expect(lines.join('')).toBe('😀'.repeat(25));
    expect(lines.every((l) => [...l].length <= 10)).toBe(true);
  });
});

describe('depth14 text', () => {
  it('countText CRLF + Bangla decimal', () => {
    const c = countText('a\r\nb');
    expect(c.lines).toBe(2);
    expect(c.characters).toBe(3);
    expect(countText('দাম ৩.১৪ টাকা। ভালো।').sentences).toBe(2);
  });
  it('palindrome NFC equivalence', () => {
    expect(palindromeInfo('Été').isPalindrome).toBe(true);
    expect(palindromeInfo('E\u0301te\u0301').isPalindrome).toBe(true);
    expect(palindromeInfo('!!!').isPalindrome).toBe(false);
  });
  it('anagram same word is not an anagram', () => {
    expect(isAnagram('listen', 'silent')).toBe(true);
    expect(isAnagram('listen', 'Listen!')).toBe(false);
    expect(isAnagram('dormitory', 'dirty room')).toBe(true);
  });
  it('keyword density word counting', () => {
    expect(countWords('— — — hello')).toBe(1);
    expect(keywordDensity('cat — cat', 'cat')).toEqual({ keyword: 'cat', count: 2, totalWords: 2, density: 100 });
    expect(keywordDensity('ঢাকা শহর। ঢাকা বড়।', 'ঢাকা')?.count).toBe(2);
  });
  it('readability decimals/abbreviations/numbers', () => {
    const r = readabilityScore('Dr. Smith paid 3.14 dollars for the book. He read it at home with his family every single day.');
    expect(r?.sentences).toBe(2);
    expect(r).not.toBeNull();
  });
  it('words to number english scales and order', () => {
    expect(wordsToNumberEn('five lakh')).toBe(500000);
    expect(wordsToNumberEn('one crore twenty lakh')).toBe(12000000);
    expect(wordsToNumberEn('a hundred')).toBe(100);
    expect(wordsToNumberEn('one hundred twenty three')).toBe(123);
    expect(wordsToNumberEn('one one')).toBeNull();
    expect(wordsToNumberEn('twenty twenty')).toBeNull();
    expect(wordsToNumberEn('one thousand one lakh')).toBeNull();
  });
  it('words to number bangla order', () => {
    expect(wordsToNumberBn('একশত তেইশ')).toBe(123);
    expect(wordsToNumberBn('দুই লক্ষ পাঁচ হাজার')).toBe(205000);
    expect(wordsToNumberBn('পাঁচশত পঞ্চাশ')).toBe(550);
    expect(wordsToNumberBn('এক এক')).toBeNull();
    expect(wordsToNumberBn('এক হাজার এক লক্ষ')).toBeNull();
    expect(wordsToNumberBn('পাঁচ শত শত')).toBeNull();
  });
  it('text repeater separator decode', () => {
    expect(decodeCustomSeparator('\\n')).toBe('\n');
    expect(decodeCustomSeparator('\\\\n')).toBe('\\n');
    expect(decodeCustomSeparator('a\u0000b')).toBe('a\u0000b');
    expect(repeatText('x', 3, ', ')).toBe('x, x, x');
  });
});
