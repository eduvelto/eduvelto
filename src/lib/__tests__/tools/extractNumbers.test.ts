// Eduvelto — Extract Numbers logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { extractNumbers } from '../../tools/extractNumbers';

describe('extractNumbers', () => {
  it('finds whole numbers, decimals, negatives and exponents', () => {
    expect(extractNumbers('total 42, price 9.99, change -300, factor 3e2').items).toEqual([
      '42',
      '9.99',
      '-300',
      '3e2',
    ]);
  });

  it('keeps thousands separators whole: 1,250.50 is one number', () => {
    expect(extractNumbers('paid 1,250.50').items).toEqual(['1,250.50']);
  });

  it('a hyphen inside a word is not a minus sign: COVID-19 gives 19', () => {
    expect(extractNumbers('COVID-19 cases').items).toEqual(['19']);
  });

  it('a decimal comma splits: 3,5 comes out as two numbers', () => {
    expect(extractNumbers('value 3,5').items).toEqual(['3', '5']);
  });

  it('a phone number comes out in parts', () => {
    expect(extractNumbers('call 017 1234 5678').items).toEqual(['017', '1234', '5678']);
  });

  it('strips thousands separators when asked', () => {
    expect(extractNumbers('paid 1,250.50 and 2,000', { stripSeparators: true }).items).toEqual([
      '1250.50',
      '2000',
    ]);
  });

  it('sorts by value, not alphabetically', () => {
    expect(extractNumbers('10 and 2 and 100', { sortByValue: true }).items).toEqual(['2', '10', '100']);
    expect(extractNumbers('-5 and 3 and -10', { sortByValue: true }).items).toEqual(['-10', '-5', '3']);
    expect(extractNumbers('1,250 and 300 and 2,000', { sortByValue: true }).items).toEqual(['300', '1,250', '2,000']);
  });

  it('removes duplicates when asked', () => {
    const r = extractNumbers('7 and 7 and 8', { dedupe: true });
    expect(r.items).toEqual(['7', '8']);
    expect(r.found).toBe(3);
    expect(r.duplicatesRemoved).toBe(1);
  });

  it('finds a leading-dot decimal', () => {
    expect(extractNumbers('rate .5').items).toEqual(['.5']);
  });

  it('finds Bangla digits, normalised to ASCII', () => {
    expect(extractNumbers('সাল ২০২৬, দাম ১,২৫০ টাকা').items).toEqual(['2026', '1,250']);
  });

  it('finds nothing in empty text', () => {
    expect(extractNumbers('')).toEqual({ items: [], found: 0, duplicatesRemoved: 0 });
  });
});
