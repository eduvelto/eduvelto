// Slogan Generator + Business Name Generator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  DEFAULT_GENERATE_COUNT,
  generateBusinessNames,
  generateSlogans,
} from '../../tools/nameGenerator';

describe('generateSlogans', () => {
  it('returns the requested count, each containing the keyword', () => {
    const out = generateSlogans('মিষ্টি ঘর', 'punchy', 'bn', 10, 0);
    expect(out).toHaveLength(10);
    for (const slogan of out) expect(slogan).toContain('মিষ্টি ঘর');
    expect(out).not.toContain('{keyword}');
  });

  it('seed 0 starts at the top of the bank, in bank order', () => {
    // First three punchy BN templates, keyword filled in.
    expect(generateSlogans('মিষ্টি ঘর', 'punchy', 'bn', 3, 0)).toEqual([
      'মিষ্টি ঘর — ছোট, কিন্তু মনে রাখার মতো',
      'মিষ্টি ঘর: একটাই নাম, একটাই ভরসা',
      'মিষ্টি ঘর — আজই, এখনই',
    ]);
  });

  it('is deterministic for the same seed and differs across styles', () => {
    expect(generateSlogans('Alu', 'fun', 'en', 5, 2))
      .toEqual(generateSlogans('Alu', 'fun', 'en', 5, 2));
    const punchy = generateSlogans('Alu', 'punchy', 'en', 6, 0);
    const premium = generateSlogans('Alu', 'premium', 'en', 6, 0);
    expect(punchy).not.toEqual(premium);
    const trustworthy = generateSlogans('Alu', 'trustworthy', 'en', 6, 0);
    expect(trustworthy).not.toEqual(punchy);
    expect(trustworthy).not.toEqual(premium);
  });

  it('defaults to 10 slogans', () => {
    expect(generateSlogans('Tea', 'fun', 'en')).toHaveLength(DEFAULT_GENERATE_COUNT);
    expect(DEFAULT_GENERATE_COUNT).toBe(10);
  });

  it('rejects an empty keyword and a zero count', () => {
    expect(() => generateSlogans('   ', 'fun', 'en')).toThrow(/keyword/);
    expect(() => generateSlogans('Tea', 'fun', 'en', 0)).toThrow(/count/);
  });
});

describe('generateBusinessNames', () => {
  it('returns the requested count, each containing the keyword', () => {
    const out = generateBusinessNames('আলো', 'shop', 'modern', 'bn', 10, 0);
    expect(out).toHaveLength(10);
    for (const name of out) expect(name).toContain('আলো');
  });

  it('seed 0 alternates prefix + keyword and keyword + suffix', () => {
    // Even positions: prefix + keyword; odd positions: keyword + suffix.
    expect(generateBusinessNames('আলো', 'shop', 'modern', 'bn', 2, 0)).toEqual([
      'নেক্সট আলো',
      'আলো স্টোর',
    ]);
  });

  it('differs across styles and across business types', () => {
    const modern = generateBusinessNames('Alu', 'shop', 'modern', 'en', 6, 0);
    const traditional = generateBusinessNames('Alu', 'shop', 'traditional', 'en', 6, 0);
    expect(modern).not.toEqual(traditional);
    const food = generateBusinessNames('Alu', 'food', 'modern', 'en', 6, 0);
    const tech = generateBusinessNames('Alu', 'tech', 'modern', 'en', 6, 0);
    expect(food).not.toEqual(tech);
  });

  it('is deterministic for the same seed', () => {
    expect(generateBusinessNames('Alu', 'food', 'playful', 'en', 5, 3))
      .toEqual(generateBusinessNames('Alu', 'food', 'playful', 'en', 5, 3));
  });

  it('rejects an empty keyword and a zero count', () => {
    expect(() => generateBusinessNames('  ', 'shop', 'modern', 'en')).toThrow(/keyword/);
    expect(() => generateBusinessNames('Alu', 'shop', 'modern', 'en', 0)).toThrow(/count/);
  });
});
