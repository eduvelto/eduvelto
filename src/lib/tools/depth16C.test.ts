// Depth batch 16, slice C — regression tests for 8 existing tools:
// assignmentWorkloadPlanner, characterFrequencyCounter,
// colorPaletteGenerator, contrastRatioChecker, ibanValidator,
// imeiChecker, paperSizeConverter, screenSizeCalculator.
// Pins bugs found probing compute() with blank/NaN/huge/Bangla-digit
// inputs, invalid checksums, Bangla graphemes and colour variants.
import { describe, expect, it } from 'vitest';
import { assignmentWorkloadPlannerSpec } from './specs/assignmentWorkloadPlanner';
import { characterFrequencyCounterSpec } from './specs/characterFrequencyCounter';
import { colorPaletteGeneratorSpec } from './specs/colorPaletteGenerator';
import { contrastRatioCheckerSpec } from './specs/contrastRatioChecker';
import { ibanValidatorSpec } from './specs/ibanValidator';
import { imeiCheckerSpec } from './specs/imeiChecker';
import { paperSizeConverterSpec } from './specs/paperSizeConverter';
import { screenSizeCalculatorSpec } from './specs/screenSizeCalculator';

function headline(result: ReturnType<typeof assignmentWorkloadPlannerSpec.compute>): string {
  if (!result.ok) throw new Error(`expected ok, got: ${result.error.en}`);
  return result.headline;
}

describe('assignmentWorkloadPlanner', () => {
  it('example: 60 pages / 10 days = 6/day, steady', () => {
    const r = assignmentWorkloadPlannerSpec.compute({ total: 60, unit: 'pages', daysLeft: 10 });
    expect(headline(r)).toBe('6 পৃষ্ঠা/দিন');
    if (r.ok) expect(r.tiles?.[2].value).toContain('Steady');
  });
  it('accepts Bangla-digit strings', () => {
    expect(headline(assignmentWorkloadPlannerSpec.compute({ total: '৬০', unit: 'pages', daysLeft: '১০' }))).toBe('6 পৃষ্ঠা/দিন');
  });
  it('band boundaries: exactly 5/day light, exactly 15/day steady', () => {
    const light = assignmentWorkloadPlannerSpec.compute({ total: 50, unit: 'pages', daysLeft: 10 });
    const steady = assignmentWorkloadPlannerSpec.compute({ total: 150, unit: 'pages', daysLeft: 10 });
    if (light.ok) expect(light.tiles?.[2].value).toContain('Light');
    if (steady.ok) expect(steady.tiles?.[2].value).toContain('Steady');
  });
  it('rejects blank, zero, negative, NaN and huge', () => {
    for (const inputs of [
      { total: '', unit: 'pages', daysLeft: 10 },
      { total: 0, unit: 'pages', daysLeft: 10 },
      { total: 60, unit: 'pages', daysLeft: -1 },
      { total: Number.NaN, unit: 'pages', daysLeft: 10 },
      { total: 100001, unit: 'words', daysLeft: 10 },
      { total: 60, unit: 'chapters', daysLeft: 10 },
    ]) {
      expect(assignmentWorkloadPlannerSpec.compute(inputs).ok).toBe(false);
    }
  });
});

describe('characterFrequencyCounter', () => {
  it('example: hello world -> l, 3 times, 10 letters, 7 unique', () => {
    const r = characterFrequencyCounterSpec.compute({ text: 'hello world' });
    expect(headline(r)).toBe('l — 3 বার');
    if (r.ok) {
      expect(r.tiles?.[0].value).toBe('10');
      expect(r.tiles?.[1].value).toBe('7');
    }
  });
  it('counts Bangla kar/conjunct letters as one character each', () => {
    // বাংলা = বাং + লা (2), ক্ত = 1 conjunct; old \p{L} counting dropped
    // the vowel signs and reported bare ব/ল.
    const r = characterFrequencyCounterSpec.compute({ text: 'বাংলা বাংলা ক্ত' });
    expect(headline(r)).toBe('বাং — 2 বার');
    if (r.ok) {
      expect(r.tiles?.[0].value).toBe('5');
      expect(r.tiles?.[1].value).toBe('3');
    }
  });
  it('case-insensitive, digits/punctuation ignored, tie -> alphabet first', () => {
    expect(headline(characterFrequencyCounterSpec.compute({ text: 'AaBb! 123' }))).toBe('a — 2 বার');
  });
  it('rejects blank and digit-only text', () => {
    expect(characterFrequencyCounterSpec.compute({ text: '' }).ok).toBe(false);
    expect(characterFrequencyCounterSpec.compute({ text: '১২৩ 456' }).ok).toBe(false);
  });
});

describe('colorPaletteGenerator', () => {
  it('example: #0a3d2c mid tint #6C8B80, shade 20% #083123', () => {
    const r = colorPaletteGeneratorSpec.compute({ base: '#0a3d2c' });
    expect(headline(r)).toBe('#6C8B80');
    if (r.ok) expect(r.tiles?.[4].value).toBe('#083123');
  });
  it('accepts Bangla digits and #RGB shorthand', () => {
    expect(headline(colorPaletteGeneratorSpec.compute({ base: '#০A৩D২C' }))).toBe('#6C8B80');
    // #000 tint 40% = 102 = 0x66 per channel
    expect(headline(colorPaletteGeneratorSpec.compute({ base: '#000' }))).toBe('#666666');
  });
  it('rejects names, bad hex and blank', () => {
    for (const base of ['', 'green', '#12345', '#GGGGGG', 'rgb(1,2,3)']) {
      expect(colorPaletteGeneratorSpec.compute({ base }).ok).toBe(false);
    }
  });
});

describe('contrastRatioChecker', () => {
  it('black on white = 21, all pass; same colour = 1, all fail', () => {
    const r = contrastRatioCheckerSpec.compute({ foreground: '#000000', background: '#FFFFFF' });
    expect(headline(r)).toBe('21');
    if (r.ok) expect(r.tiles?.every((t) => t.value.includes('Pass'))).toBe(true);
    const same = contrastRatioCheckerSpec.compute({ foreground: '#0A3D2C', background: '#0A3D2C' });
    expect(headline(same)).toBe('1');
    if (same.ok) expect(same.tiles?.every((t) => t.value.includes('Fail'))).toBe(true);
  });
  it('order does not matter; shorthand and Bangla digits work', () => {
    const a = contrastRatioCheckerSpec.compute({ foreground: '#767676', background: '#fff' });
    const b = contrastRatioCheckerSpec.compute({ foreground: '#FFFFFF', background: '#৭৬৭৬৭৬' });
    expect(headline(a)).toBe(headline(b));
    if (a.ok) expect(a.tiles?.[0].value).toContain('Pass'); // 4.54 >= 4.5
  });
  it('rejects invalid colours', () => {
    expect(contrastRatioCheckerSpec.compute({ foreground: 'black', background: '#fff' }).ok).toBe(false);
    expect(contrastRatioCheckerSpec.compute({ foreground: '', background: '' }).ok).toBe(false);
  });
});

describe('ibanValidator', () => {
  it('example GB IBAN is valid, remainder 1', () => {
    const r = ibanValidatorSpec.compute({ iban: 'GB29 NWBK 6016 1331 9268 19' });
    expect(headline(r)).toBe('Valid IBAN');
    if (r.ok) expect(r.tiles?.[3].value).toBe('1');
  });
  it('accepts lowercase, hyphens and Bangla digits', () => {
    expect(headline(ibanValidatorSpec.compute({ iban: 'gb29-nwbk-6016-1331-9268-19' }))).toBe('Valid IBAN');
    expect(headline(ibanValidatorSpec.compute({ iban: 'GB২৯ NWBK ৬০১৬ ১৩৩১ ৯২৬৮ ১৯' }))).toBe('Valid IBAN');
  });
  it('one digit changed -> invalid (checksum)', () => {
    expect(headline(ibanValidatorSpec.compute({ iban: 'GB29 NWBK 6016 1331 9268 18' }))).toBe('Invalid IBAN');
  });
  it('rejects blank, too short/long, bad check digits', () => {
    for (const iban of ['', 'GB29 NWBK', 'GB01 NWBK 6016 1331 9268 19', 'GB99 NWBK 6016 1331 9268 19', '123456789012345']) {
      expect(ibanValidatorSpec.compute({ iban }).ok).toBe(false);
    }
  });
});

describe('imeiChecker', () => {
  it('example IMEI valid, Luhn sum 60, TAC split', () => {
    const r = imeiCheckerSpec.compute({ imei: '490154203237518' });
    expect(headline(r)).toBe('Valid IMEI');
    if (r.ok) {
      expect(r.tiles?.[0].value).toBe('49015420');
      expect(r.tiles?.[3].value).toBe('60');
    }
  });
  it('accepts Bangla digits, spaces and hyphens', () => {
    expect(headline(imeiCheckerSpec.compute({ imei: '৪৯০১৫৪২০৩২৩৭৫১৮' }))).toBe('Valid IMEI');
    expect(headline(imeiCheckerSpec.compute({ imei: '490154-203237 518' }))).toBe('Valid IMEI');
  });
  it('wrong check digit -> invalid; wrong length -> error', () => {
    expect(headline(imeiCheckerSpec.compute({ imei: '490154203237519' }))).toBe('Invalid IMEI');
    expect(imeiCheckerSpec.compute({ imei: '49015420323751' }).ok).toBe(false);
    expect(imeiCheckerSpec.compute({ imei: '' }).ok).toBe(false);
  });
});

describe('paperSizeConverter', () => {
  it('A4 in cm and inches', () => {
    expect(headline(paperSizeConverterSpec.compute({ size: 'A4', unit: 'cm' }))).toBe('21 × 29.7 cm');
    expect(headline(paperSizeConverterSpec.compute({ size: 'A4', unit: 'inch' }))).toBe('8.27 × 11.69 in');
  });
  it('Letter/Legal/Tabloid exact US sizes in inches', () => {
    expect(headline(paperSizeConverterSpec.compute({ size: 'Letter', unit: 'inch' }))).toBe('8.5 × 11 in');
    expect(headline(paperSizeConverterSpec.compute({ size: 'Legal', unit: 'inch' }))).toBe('8.5 × 14 in');
    expect(headline(paperSizeConverterSpec.compute({ size: 'Tabloid', unit: 'inch' }))).toBe('11 × 17 in');
  });
  it('case-insensitive size and in alias; rejects unknown', () => {
    expect(headline(paperSizeConverterSpec.compute({ size: 'a4', unit: 'in' }))).toBe('8.27 × 11.69 in');
    expect(paperSizeConverterSpec.compute({ size: 'B4', unit: 'cm' }).ok).toBe(false);
    expect(paperSizeConverterSpec.compute({ size: 'A4', unit: 'yard' }).ok).toBe(false);
  });
});

describe('screenSizeCalculator', () => {
  it('example: 27in 16:9 -> 23.53 × 13.24 in', () => {
    expect(headline(screenSizeCalculatorSpec.compute({ diagonal: 27, aspect: '16:9' }))).toBe('23.53 × 13.24 ইঞ্চি');
  });
  it('accepts Bangla-digit diagonal; copy text has resolved aspect', () => {
    const r = screenSizeCalculatorSpec.compute({ diagonal: '২৭' });
    expect(headline(r)).toBe('23.53 × 13.24 ইঞ্চি');
    if (r.ok) expect(r.copyText).toContain('(16:9)');
  });
  it('4:3 geometry: 10in -> 8 × 6 in', () => {
    expect(headline(screenSizeCalculatorSpec.compute({ diagonal: 10, aspect: '4:3' }))).toBe('8 × 6 ইঞ্চি');
  });
  it('rejects blank, zero, negative, NaN, huge and bad ratio', () => {
    for (const inputs of [
      { diagonal: '', aspect: '16:9' },
      { diagonal: 0, aspect: '16:9' },
      { diagonal: -27, aspect: '16:9' },
      { diagonal: Number.NaN, aspect: '16:9' },
      { diagonal: 121, aspect: '16:9' },
      { diagonal: 27, aspect: '3:2' },
    ]) {
      expect(screenSizeCalculatorSpec.compute(inputs).ok).toBe(false);
    }
  });
});
