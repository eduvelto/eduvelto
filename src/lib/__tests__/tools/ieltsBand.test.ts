// IELTS Band Calculator — unit tests.
// Every expected value below is hand-computed from the conversion tables.
import { describe, it, expect } from 'vitest';
import {
  IELTS_MAX_BAND,
  IELTS_MAX_RAW,
  academicReadingBand,
  calculateIeltsBand,
  generalReadingBand,
  isValidDirectBand,
  listeningBand,
  overallBand,
  readingBand,
} from '../../tools/ieltsBand';

describe('listeningBand', () => {
  it('Listening 35 -> 8', () => {
    // Table row 35–36 -> 8.
    expect(listeningBand(35)).toBe(8);
    expect(listeningBand(36)).toBe(8);
  });

  it('covers the top and bottom of the published table', () => {
    expect(listeningBand(40)).toBe(9);
    expect(listeningBand(39)).toBe(9);
    expect(listeningBand(37)).toBe(8.5);
    expect(listeningBand(30)).toBe(7);
    expect(listeningBand(23)).toBe(6);
    expect(listeningBand(16)).toBe(5);
    expect(listeningBand(10)).toBe(4);
  });

  it('below 10 has no published conversion', () => {
    expect(listeningBand(9)).toBeNull();
    expect(listeningBand(0)).toBeNull();
  });

  it('rejects raw scores outside 0–40 and non-whole numbers', () => {
    expect(() => listeningBand(41)).toThrow(/raw score/);
    expect(() => listeningBand(-1)).toThrow(/raw score/);
    expect(() => listeningBand(35.5)).toThrow(/raw score/);
  });
});

describe('readingBand', () => {
  it('Academic Reading 30 -> 7', () => {
    // Table row 30–32 -> 7.
    expect(academicReadingBand(30)).toBe(7);
    expect(academicReadingBand(32)).toBe(7);
  });

  it('General Training Reading 34 -> 7', () => {
    // Table row 34–35 -> 7.
    expect(generalReadingBand(34)).toBe(7);
    expect(generalReadingBand(35)).toBe(7);
  });

  it('Academic and General tables differ where the brief says they do', () => {
    // Raw 39: both 9. Raw 33: Academic 7.5, General 6.5.
    expect(academicReadingBand(33)).toBe(7.5);
    expect(generalReadingBand(33)).toBe(6.5);
    // Raw 40: Academic 9, General 9.
    expect(academicReadingBand(40)).toBe(9);
    expect(generalReadingBand(40)).toBe(9);
    // Raw 6: Academic 3, General below the published range.
    expect(academicReadingBand(6)).toBe(3);
    expect(generalReadingBand(6)).toBeNull();
  });

  it('readingBand picks the module', () => {
    expect(readingBand(30, 'academic')).toBe(7);
    expect(readingBand(34, 'general')).toBe(7);
  });

  it('below the lowest published row returns null', () => {
    expect(academicReadingBand(3)).toBeNull();
    expect(generalReadingBand(8)).toBeNull();
  });
});

describe('overallBand rounding', () => {
  it('(7 + 7 + 6.5 + 7) / 4 = 6.875 -> 7.0', () => {
    expect(overallBand(7, 7, 6.5, 7)).toBe(7);
  });

  it('a .25 fraction rounds up to .5', () => {
    // Mean 6.25 -> 6.5.
    expect(overallBand(6, 6, 6.5, 6.5)).toBe(6.5);
  });

  it('a .75 fraction rounds up to the next whole band', () => {
    // Mean 6.75 -> 7.0.
    expect(overallBand(7, 7, 6.5, 6.5)).toBe(7);
  });

  it('an exact mean stays put', () => {
    expect(overallBand(6, 6, 6, 6)).toBe(6);
    expect(overallBand(8, 8, 8, 8)).toBe(8);
  });

  it('rejects bands outside 0–9 or not in 0.5 steps', () => {
    expect(() => overallBand(7.25, 7, 7, 7)).toThrow(/listening/);
    expect(() => overallBand(7, 7, 9.5, 7)).toThrow(/writing/);
  });
});

describe('isValidDirectBand', () => {
  it('accepts 0–9 in 0.5 steps only', () => {
    expect(isValidDirectBand(6.5)).toBe(true);
    expect(isValidDirectBand(9)).toBe(true);
    expect(isValidDirectBand(0)).toBe(true);
    expect(isValidDirectBand(6.25)).toBe(false);
    expect(isValidDirectBand(9.5)).toBe(false);
    expect(IELTS_MAX_BAND).toBe(9);
    expect(IELTS_MAX_RAW).toBe(40);
  });
});

describe('calculateIeltsBand', () => {
  it('full worked example: L35, R30 Academic, W6.5, S7 -> overall 7.0', () => {
    // Listening 35 -> 8, Academic Reading 30 -> 7.
    // Mean (8 + 7 + 6.5 + 7) / 4 = 7.125 -> 7.0.
    const r = calculateIeltsBand({
      listeningRaw: 35,
      readingRaw: 30,
      readingModule: 'academic',
      writingBand: 6.5,
      speakingBand: 7,
    });
    expect(r.listening).toBe(8);
    expect(r.reading).toBe(7);
    expect(r.writing).toBe(6.5);
    expect(r.speaking).toBe(7);
    expect(r.overall).toBe(7);
  });

  it('overall is null when a section has no published band', () => {
    const r = calculateIeltsBand({
      listeningRaw: 5,
      readingRaw: 30,
      readingModule: 'academic',
      writingBand: 6.5,
      speakingBand: 7,
    });
    expect(r.listening).toBeNull();
    expect(r.overall).toBeNull();
  });
});
