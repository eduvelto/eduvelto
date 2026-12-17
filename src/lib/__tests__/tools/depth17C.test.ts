// Depth batch 17, slice C — regression tests for 8 existing tools:
// chineseZodiacCalculator, destinyNumberCalculator,
// luckyNumberCalculator, numerologyCalculator, zodiacSignCalculator,
// viscosityConverter, visionAcuityConverter, acronymGenerator.
// Pins bugs found probing compute() with blank/Bangla-digit/huge
// inputs, impossible dates (31 Feb, 29 Feb non-leap), years < 100,
// converter factors and grapheme/accent handling.
import { describe, expect, it } from 'vitest';
import { acronymGeneratorSpec } from '../../tools/specs/acronymGenerator';
import { chineseZodiacCalculatorSpec } from '../../tools/specs/chineseZodiacCalculator';
import { destinyNumberCalculatorSpec } from '../../tools/specs/destinyNumberCalculator';
import { luckyNumberCalculatorSpec } from '../../tools/specs/luckyNumberCalculator';
import { numerologyCalculatorSpec } from '../../tools/specs/numerologyCalculator';
import { viscosityConverterSpec } from '../../tools/specs/viscosityConverter';
import { visionAcuityConverterSpec } from '../../tools/specs/visionAcuityConverter';
import { zodiacSignCalculatorSpec } from '../../tools/specs/zodiacSignCalculator';
import type { SpecComputeResult } from '../../tools/specs/types';

function headline(result: SpecComputeResult): string {
  if (!result.ok) throw new Error(`expected ok, got: ${result.error.en}`);
  return result.headline;
}

describe('chineseZodiacCalculator', () => {
  it('example and known years: 2026 Fire Horse, 2024 Wood Dragon, 1984 Wood Rat', () => {
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: 2026 }))).toBe('Fire Horse');
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: 2024 }))).toBe('Wood Dragon');
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: 1984 }))).toBe('Wood Rat');
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: 1900 }))).toBe('Metal Rat');
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: 2100 }))).toBe('Metal Monkey');
  });
  it('accepts Bangla-digit year strings', () => {
    expect(headline(chineseZodiacCalculatorSpec.compute({ birthYear: '২০২৬' }))).toBe('Fire Horse');
  });
  it('rejects blank, fractional, out-of-range, negative and huge years', () => {
    for (const birthYear of ['', ' ', 2026.5, 1899, 2101, 99, -2026, 0, Number.POSITIVE_INFINITY, 'abc']) {
      expect(chineseZodiacCalculatorSpec.compute({ birthYear }).ok, String(birthYear)).toBe(false);
    }
  });
  it('keeps entertainment-only wording', () => {
    const r = chineseZodiacCalculatorSpec.compute({ birthYear: 2026 });
    if (r.ok) expect(r.note?.en).toContain('ENTERTAINMENT');
  });
});

describe('destinyNumberCalculator', () => {
  it('example: Ali Hasan letter sum 65 -> 2', () => {
    expect(headline(destinyNumberCalculatorSpec.compute({ fullName: 'Ali Hasan' }))).toBe('2');
  });
  it('accented letters count as their base letter: José = 49 -> 4', () => {
    expect(headline(destinyNumberCalculatorSpec.compute({ fullName: 'José' }))).toBe('4');
  });
  it('rejects blank, Bangla-only and digit-only names', () => {
    for (const fullName of ['', '   ', 'আলী হাসান', '12345', '!!!']) {
      expect(destinyNumberCalculatorSpec.compute({ fullName }).ok, fullName).toBe(false);
    }
  });
});

describe('luckyNumberCalculator', () => {
  it('example: 2005-02-21 digit sum 12 -> 3', () => {
    expect(headline(luckyNumberCalculatorSpec.compute({ birthDate: '2005-02-21' }))).toBe('3');
  });
  it('accepts Bangla-digit dates and leap day', () => {
    expect(headline(luckyNumberCalculatorSpec.compute({ birthDate: '২০০৫-০২-২১' }))).toBe('3');
    expect(headline(luckyNumberCalculatorSpec.compute({ birthDate: '2024-02-29' }))).toBe('3');
  });
  it('accepts real dates in years below 100 (no Date.UTC 1900-mapping)', () => {
    // 0099-02-21: digit sum 23 -> 5
    expect(headline(luckyNumberCalculatorSpec.compute({ birthDate: '0099-02-21' }))).toBe('5');
  });
  it('rejects impossible dates instead of rolling over', () => {
    for (const birthDate of ['2026-02-31', '2023-02-29', '1900-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-01-00']) {
      expect(luckyNumberCalculatorSpec.compute({ birthDate }).ok, birthDate).toBe(false);
    }
  });
  it('rejects blank and wrongly shaped dates', () => {
    for (const birthDate of ['', '21-02-2005', '2005/02/21', '2005-2-21', 'abc']) {
      expect(luckyNumberCalculatorSpec.compute({ birthDate }).ok, birthDate).toBe(false);
    }
  });
});

describe('numerologyCalculator', () => {
  it('example: 1990-04-15 + Ali Hasan -> life path 11, destiny 11', () => {
    const r = numerologyCalculatorSpec.compute({ birthDate: '1990-04-15', fullName: 'Ali Hasan' });
    expect(headline(r)).toBe('11');
    if (r.ok) expect(r.tiles[0].value).toBe('11');
  });
  it('accepts Bangla-digit dates, years below 100 and accented names', () => {
    expect(
      headline(numerologyCalculatorSpec.compute({ birthDate: '১৯৯০-০৪-১৫', fullName: 'Ali Hasan' })),
    ).toBe('11');
    // 0099-02-21 digit sum 23 -> 5; José destiny J1+O6+S1+E5=13 -> 4
    const r = numerologyCalculatorSpec.compute({ birthDate: '0099-02-21', fullName: 'José' });
    expect(headline(r)).toBe('5');
    if (r.ok) expect(r.tiles[0].value).toBe('4');
  });
  it('rejects impossible dates, blank date and Bangla-only name', () => {
    expect(numerologyCalculatorSpec.compute({ birthDate: '2023-02-29', fullName: 'Ali Hasan' }).ok).toBe(false);
    expect(numerologyCalculatorSpec.compute({ birthDate: '2026-02-31', fullName: 'Ali Hasan' }).ok).toBe(false);
    expect(numerologyCalculatorSpec.compute({ birthDate: '', fullName: 'Ali Hasan' }).ok).toBe(false);
    expect(numerologyCalculatorSpec.compute({ birthDate: '1990-04-15', fullName: 'আলী' }).ok).toBe(false);
  });
});

describe('zodiacSignCalculator', () => {
  it('example and boundary days', () => {
    const sign = (birthDate: string) => headline(zodiacSignCalculatorSpec.compute({ birthDate }));
    expect(sign('1990-04-15')).toBe('Aries');
    expect(sign('2026-03-20')).toBe('Pisces');
    expect(sign('2026-03-21')).toBe('Aries');
    expect(sign('2026-01-19')).toBe('Capricorn');
    expect(sign('2026-01-20')).toBe('Aquarius');
    expect(sign('2026-12-21')).toBe('Sagittarius');
    expect(sign('2026-12-22')).toBe('Capricorn');
    expect(sign('2024-02-29')).toBe('Pisces');
  });
  it('accepts Bangla-digit dates and years below 100', () => {
    expect(headline(zodiacSignCalculatorSpec.compute({ birthDate: '১৯৯০-০৪-১৫' }))).toBe('Aries');
    expect(headline(zodiacSignCalculatorSpec.compute({ birthDate: '0099-04-15' }))).toBe('Aries');
  });
  it('rejects impossible and blank dates', () => {
    for (const birthDate of ['2023-02-29', '2026-02-31', '2026-04-31', '', '15-04-1990']) {
      expect(zodiacSignCalculatorSpec.compute({ birthDate }).ok, birthDate).toBe(false);
    }
  });
});

describe('viscosityConverter', () => {
  it('factors: 1 Pa·s = 1,000 cP = 1,000 mPa·s = 10 P; 1 cP = 1 mPa·s', () => {
    expect(headline(viscosityConverterSpec.compute({ value: 1, from: 'pas', to: 'cp' }))).toBe('1,000 cP');
    expect(headline(viscosityConverterSpec.compute({ value: 1, from: 'pas', to: 'p' }))).toBe('10 P');
    expect(headline(viscosityConverterSpec.compute({ value: 500, from: 'cp', to: 'pas' }))).toBe('0.5 Pa·s');
    expect(headline(viscosityConverterSpec.compute({ value: 10, from: 'p', to: 'pas' }))).toBe('1 Pa·s');
    expect(headline(viscosityConverterSpec.compute({ value: 7, from: 'cp', to: 'mpas' }))).toBe('7 mPa·s');
  });
  it('blank is an error, not zero; zero itself converts', () => {
    expect(viscosityConverterSpec.compute({ value: '', from: 'pas', to: 'cp' }).ok).toBe(false);
    expect(headline(viscosityConverterSpec.compute({ value: 0, from: 'pas', to: 'cp' }))).toBe('0 cP');
  });
  it('accepts Bangla digits and unit case variants', () => {
    expect(headline(viscosityConverterSpec.compute({ value: '১.৫', from: 'pas', to: 'cp' }))).toBe('1,500 cP');
    expect(headline(viscosityConverterSpec.compute({ value: 1, from: 'CP', to: 'PaS' }))).toBe('0.001 Pa·s');
  });
  it('small non-zero results do not round to 0', () => {
    expect(headline(viscosityConverterSpec.compute({ value: 0.1, from: 'cp', to: 'pas' }))).toBe('0.0001 Pa·s');
  });
  it('rejects negative, huge, infinite and prototype-chain unit names', () => {
    expect(viscosityConverterSpec.compute({ value: -1, from: 'pas', to: 'cp' }).ok).toBe(false);
    expect(viscosityConverterSpec.compute({ value: 1e12, from: 'pas', to: 'cp' }).ok).toBe(false);
    expect(viscosityConverterSpec.compute({ value: Number.POSITIVE_INFINITY, from: 'pas', to: 'cp' }).ok).toBe(false);
    expect(viscosityConverterSpec.compute({ value: 1, from: 'constructor', to: 'cp' }).ok).toBe(false);
    expect(viscosityConverterSpec.compute({ value: 1, from: 'pas', to: 'toString' }).ok).toBe(false);
  });
});

describe('visionAcuityConverter', () => {
  it('factors: 20/40 -> decimal 0.50, logMAR 0.30; 20/20 -> 1.00 / 0.00; 20/200 -> 0.10 / 1.00', () => {
    const r = visionAcuityConverterSpec.compute({ snellenDenominator: '40' });
    expect(headline(r)).toBe('0.50');
    if (r.ok) expect(r.tiles[1].value).toBe('0.30');
    const perfect = visionAcuityConverterSpec.compute({ snellenDenominator: '20' });
    expect(headline(perfect)).toBe('1.00');
    if (perfect.ok) expect(perfect.tiles[1].value).toBe('0.00');
    const low = visionAcuityConverterSpec.compute({ snellenDenominator: '200' });
    expect(headline(low)).toBe('0.10');
    if (low.ok) expect(low.tiles[1].value).toBe('1.00');
  });
  it('accepts Bangla-digit denominator strings', () => {
    expect(headline(visionAcuityConverterSpec.compute({ snellenDenominator: '৪০' }))).toBe('0.50');
  });
  it('rejects blank, zero, negative and off-list values', () => {
    for (const snellenDenominator of ['', '0', '-40', '999', 'abc']) {
      expect(visionAcuityConverterSpec.compute({ snellenDenominator }).ok, snellenDenominator).toBe(false);
    }
  });
});

describe('acronymGenerator', () => {
  it('example: Bangladesh University of Engineering and Technology -> BUET', () => {
    expect(
      headline(
        acronymGeneratorSpec.compute({ text: 'Bangladesh University of Engineering and Technology' }),
      ),
    ).toBe('BUET');
  });
  it('hyphenated parts count separately', () => {
    expect(headline(acronymGeneratorSpec.compute({ text: 'State-of-the-Art' }))).toBe('SA');
    expect(headline(acronymGeneratorSpec.compute({ text: 'Mother-in-Law' }))).toBe('MIL');
  });
  it('accented first letters count as their base letter', () => {
    expect(headline(acronymGeneratorSpec.compute({ text: 'École Polytechnique' }))).toBe('EP');
  });
  it('symbol-only words are skipped, not errors', () => {
    expect(headline(acronymGeneratorSpec.compute({ text: 'Research & Development' }))).toBe('RD');
  });
  it('Bangla words are not silently dropped', () => {
    expect(acronymGeneratorSpec.compute({ text: 'ঢাকা University' }).ok).toBe(false);
    expect(acronymGeneratorSpec.compute({ text: 'ঢাকা বিশ্ববিদ্যালয়' }).ok).toBe(false);
  });
  it('rejects blank, small-words-only and numbers-only input', () => {
    for (const text of ['', '   ', 'the of and', '123 456']) {
      expect(acronymGeneratorSpec.compute({ text }).ok, text).toBe(false);
    }
  });
});
