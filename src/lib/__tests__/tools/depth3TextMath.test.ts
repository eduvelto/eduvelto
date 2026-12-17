import { describe, it, expect } from 'vitest';
import { generateSlug, generateSlugs } from '../../tools/textTools';
import { convertTextCase, CASE_MODES } from '../../tools/textCase';
import {
  fractionFromPercent,
  percentFromFraction,
  percentFromDecimal,
  ratioFromPercent,
  formatPercentageResult,
  safeCalculatePercentage,
} from '../../tools/percentageConverter';

describe('slug depth (batch 3 slice B)', () => {
  it('underscore is a word separator, not glued (bug: helloworld)', () => {
    expect(generateSlug('hello_world test')).toBe('hello-world-test');
  });
  it('Latin diacritics fold to plain letters, Bangla marks survive', () => {
    expect(generateSlug('Café Über naïve')).toBe('cafe-uber-naive');
    expect(generateSlug('ঢাকা ভ্রমণ ২০২৬')).toBe('ঢাকা-ভ্রমণ-২০২৬');
    expect(generateSlug('Straße Æsop')).toBe('strasse-aesop');
  });
  it('separator, stopword and length options', () => {
    expect(generateSlug('My First Blog Post', { separator: '_' })).toBe('my_first_blog_post');
    expect(generateSlug('The Lord of the Rings', { removeStopwords: true })).toBe('lord-rings');
    expect(generateSlug('আমার এবং তোমার গল্প', { removeStopwords: true })).toBe('আমার-তোমার-গল্প');
    // never remove every word
    expect(generateSlug('the of and', { removeStopwords: true })).toBe('the-of-and');
    expect(generateSlug('a very long title here', { maxLength: 12 })).toBe('a-very-long');
    expect(generateSlug('supercalifragilistic', { maxLength: 5 })).toBe('super');
  });
  it('bulk lines become aligned slugs, blank lines stay blank', () => {
    expect(generateSlugs('Hello World\n\nঢাকা ভ্রমণ')).toEqual(['hello-world', '', 'ঢাকা-ভ্রমণ']);
  });
  it('punctuation-only input is honestly empty', () => {
    expect(generateSlug('!!! ---')).toBe('');
  });
});

describe('text case depth (batch 3 slice B)', () => {
  it('offers PascalCase, CONSTANT_CASE and AP title in addition to the 9', () => {
    expect(CASE_MODES).toHaveLength(12);
    expect(convertTextCase('hello world', 'pascal')).toBe('HelloWorld');
    expect(convertTextCase('hello world', 'constant')).toBe('HELLO_WORLD');
    expect(convertTextCase('আমি বাংলা', 'constant')).toBe('আমি_বাংলা');
    expect(convertTextCase('আমি বাংলা', 'pascal')).not.toBe('');
  });
  it('AP title lowercases short function words but not first/last or long ones', () => {
    expect(convertTextCase('the lord of the rings', 'title-ap')).toBe('The Lord of the Rings');
    expect(convertTextCase('a tale of two cities', 'title-ap')).toBe('A Tale of Two Cities');
    expect(convertTextCase('walking through the fire', 'title-ap')).toBe('Walking Through the Fire');
    // plain Title Case still capitalises every word
    expect(convertTextCase('the lord of the rings', 'title')).toBe('The Lord Of The Rings');
  });
  it('sentence case keeps acronyms and pronoun I, fixes shouting', () => {
    expect(convertTextCase('NASA launched it. i saw it!', 'sentence')).toBe('NASA launched it. I saw it!');
    expect(convertTextCase('HELLO WORLD. HOW ARE YOU', 'sentence')).toBe('Hello world. How are you');
  });
  it('capitalized lowercases the rest of each word', () => {
    expect(convertTextCase('hELLO wORLD', 'capitalized')).toBe('Hello World');
  });
  it('per-line mode preserves line breaks for code cases', () => {
    expect(convertTextCase('hello world\nfoo bar', 'camel', { perLine: true })).toBe('helloWorld\nfooBar');
    expect(convertTextCase('hello world\nfoo bar', 'snake', { perLine: true })).toBe('hello_world\nfoo_bar');
    expect(convertTextCase('hello world\nfoo bar', 'camel')).toBe('helloWorldFooBar');
  });
  it('Bangla camel/snake still non-empty (previous audit fix holds)', () => {
    expect(convertTextCase('আমি বাংলা', 'camel')).toBe('আমি বাংলা');
    expect(convertTextCase('আমি বাংলা', 'snake')).toBe('আমি_বাংলা');
    expect(convertTextCase('আমি বাংলা', 'kebab')).toBe('আমি-বাংলা');
  });
});

describe('percentage depth (batch 3 slice B)', () => {
  it('fraction from percent is exact beyond 2 decimals (bug: 12.3456% -> 247/2000)', () => {
    expect(fractionFromPercent('25')).toBe('1/4');
    expect(fractionFromPercent('12.3456')).toBe('1929/15625');
    expect(fractionFromPercent('33.33')).toBe('3333/10000');
    expect(fractionFromPercent('০.৫')).toBe('1/200');
    expect(fractionFromPercent('-50')).toBe('-1/2');
    expect(fractionFromPercent('abc')).toBeNull();
  });
  it('fraction to percent flags repeating decimals honestly', () => {
    const third = percentFromFraction(1, 3);
    expect(third?.exact).toBe(false);
    expect(third?.display).toContain('33.(3)');
    const quarter = percentFromFraction(1, 4);
    expect(quarter).toMatchObject({ exact: true, percent: 25 });
    expect(percentFromFraction(1, 0)).toBeNull();
  });
  it('decimal and ratio conversions', () => {
    expect(percentFromDecimal(0.25)).toBe(25);
    expect(percentFromDecimal(Number.NaN)).toBeNull();
    expect(ratioFromPercent('25')).toBe('1 : 4');
    expect(ratioFromPercent('12.5')).toBe('1 : 8');
  });
  it('result formatting never shows Infinity/NaN and marks rounding', () => {
    expect(formatPercentageResult(30)).toEqual({ text: '30', approximate: false });
    expect(formatPercentageResult(100 / 3).approximate).toBe(true);
    expect(formatPercentageResult(0.0001).text).not.toBe('0.00');
    expect(safeCalculatePercentage('increase', 1e308, 100)).toBeNull();
    expect(safeCalculatePercentage('of', 20, 150)).toBe(30);
    expect(safeCalculatePercentage('what-percent', 5, 0)).toBeNull();
  });
});
