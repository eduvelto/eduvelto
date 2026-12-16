// Depth upgrade Slice C (17 Dec 2026) — regression tests.
// Bangla-digit parsing for numeric tool fields, cheque-style taka
// words, South Asian amount grouping, percentage worked-step notes,
// and the EMI schedule now shown on the flagship Loan EMI tool.
import { describe, expect, it } from 'vitest';
import { parseLocalizedNumber, normalizeBanglaDigits } from '../../tools/banglaDigits';
import { takaChequeWords, formatSouthAsianAmount } from '../../tools/numberWords';
import { percentageCalculatorSpec } from '../../tools/specs/percentageCalculator';
import { buildSchedule, buildScheduleCsv } from '../../tools/loanEmiComparison';

describe('parseLocalizedNumber', () => {
  it('accepts Bangla digits, commas and decimals', () => {
    expect(parseLocalizedNumber('১২৩')).toBe(123);
    expect(parseLocalizedNumber('১,২৩,৪৫৬.৫০')).toBe(123456.5);
    expect(parseLocalizedNumber(' ১০০০০০ ')).toBe(100000);
    expect(parseLocalizedNumber('12.5')).toBe(12.5);
    expect(parseLocalizedNumber('-৫')).toBe(-5);
    expect(parseLocalizedNumber('.5')).toBe(0.5);
  });
  it('rejects blank / non-numeric / non-finite text (never NaN)', () => {
    expect(parseLocalizedNumber('')).toBeNull();
    expect(parseLocalizedNumber('abc')).toBeNull();
    expect(parseLocalizedNumber('১২ক')).toBeNull();
    expect(parseLocalizedNumber('1.2.3')).toBeNull();
    expect(parseLocalizedNumber('Infinity')).toBeNull();
    expect(parseLocalizedNumber('1e999')).toBeNull();
  });
  it('normalizeBanglaDigits still maps ০-৯', () => {
    expect(normalizeBanglaDigits('০১২৩৪৫৬৭৮৯')).toBe('0123456789');
  });
});

describe('takaChequeWords', () => {
  it('writes lakh/crore cheque words in English and Bangla', () => {
    const r = takaChequeWords(123456);
    expect(r?.en).toBe(
      'Taka one lakh twenty-three thousand four hundred fifty-six only',
    );
    expect(r?.bn).toBe('এক লক্ষ তেইশ হাজার চার শত ছাপ্পান্ন টাকা মাত্র');
  });
  it('speaks poisha when present and rounds to 2 decimals', () => {
    const r = takaChequeWords(1000.5);
    expect(r?.en).toBe('Taka one thousand and poisha fifty only');
    expect(r?.bn).toBe('এক হাজার টাকা পঞ্চাশ পয়সা মাত্র');
    expect(takaChequeWords(10.999)?.roundedAmount).toBe(11);
    expect(takaChequeWords(10.999)?.en).toBe('Taka eleven only');
  });
  it('handles zero and crore', () => {
    expect(takaChequeWords(0)?.en).toBe('Taka zero only');
    expect(takaChequeWords(0)?.bn).toBe('শূন্য টাকা মাত্র');
    expect(takaChequeWords(10000000)?.en).toBe('Taka one crore only');
  });
  it('returns null for negative / non-finite amounts', () => {
    expect(takaChequeWords(-100)).toBeNull();
    expect(takaChequeWords(Number.NaN)).toBeNull();
    expect(takaChequeWords(Number.POSITIVE_INFINITY)).toBeNull();
  });
});

describe('formatSouthAsianAmount', () => {
  it('groups in lakh/crore style', () => {
    expect(formatSouthAsianAmount(1234567)).toBe('12,34,567');
    expect(formatSouthAsianAmount(100000)).toBe('1,00,000');
    expect(formatSouthAsianAmount(999)).toBe('999');
    expect(formatSouthAsianAmount(1234.5)).toBe('1,234.50');
    expect(formatSouthAsianAmount(1.999)).toBe('2');
  });
  it('never displays Infinity/NaN', () => {
    expect(formatSouthAsianAmount(Number.POSITIVE_INFINITY)).toBe('—');
    expect(formatSouthAsianAmount(Number.NaN)).toBe('—');
  });
});

describe('percentageCalculatorSpec worked steps', () => {
  it('of-mode note shows the division then multiplication', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'of', x: 25, y: 200 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.note?.en).toContain('25 ÷ 100 = 0.25');
      expect(r.note?.en).toContain('0.25 × 200 = 50');
      expect(r.note?.bn).toContain('ধাপে ধাপে');
    }
  });
  it('is-mode note shows part ÷ whole then × 100', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'is', x: 50, y: 200 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('25%');
      expect(r.note?.en).toContain('50 ÷ 200 = 0.25');
    }
  });
});

describe('EMI schedule on the flagship Loan EMI tool', () => {
  it('schedule clears the balance and principal parts sum to the loan', () => {
    const rows = buildSchedule(100000, 12, 12);
    expect(rows).toHaveLength(12);
    expect(rows[11].remainingBalance).toBe(0);
    const principalSum = rows.reduce((sum, row) => sum + row.principalPart, 0);
    expect(Math.round(principalSum * 100) / 100).toBe(100000);
    // First month interest: 100,000 × 1% = 1,000.
    expect(rows[0].interestPart).toBe(1000);
  });
  it('CSV has a header plus one line per month', () => {
    const csv = buildScheduleCsv(buildSchedule(120000, 0, 2));
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Month,EMI,Principal,Interest,Remaining Balance');
    expect(lines).toHaveLength(3);
    expect(lines[2]).toContain(',0.00');
  });
});
