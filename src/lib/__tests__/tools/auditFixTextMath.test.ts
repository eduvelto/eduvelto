// Regression tests — runtime-audit slice B fixes (17 Dec 2026):
// QR stale result, SMS UCS-2, sentence decimals, case converter,
// percentage overflow/precision/no-change, fraction overflow,
// scientific tan(90)/implicit multiplication, BMI ideal-weight floor,
// EMI fractional months, compound bounds, Bangla digits, tax slabs.
import { describe, expect, it } from 'vitest';
import { countText, convertCase, smsInfo } from '../../tools/textUtils';
import { percentageCalculatorSpec } from '../../tools/specs/percentageCalculator';
import { fractionMultiply, fractionAdd, parseNumberList } from '../../tools/mathTools';
import { evaluateExpression, formatCalcResult } from '../../tools/scientificCalculator';
import { idealWeight } from '../../tools/idealWeight';
import { calculateEmi } from '../../lifeCalculators';
import { futureValueWithContributions, requiredMonthlyContribution } from '../../tools/compoundEngine';
import { normalizeBanglaDigits } from '../../tools/banglaDigits';
import { parseHeightInput } from '../../tools/bmi';
import { calculateIncomeTax, DEFAULT_BD_TAX_SLABS_2025_26 } from '../../tools/incomeTax';
import { salaryNetPayCalculatorSpec } from '../../tools/specs/salaryNetPayCalculator';
import { qrRenderKey, currentQrDataUrl } from '../../tools/qrBarcode';

describe('QR stale result invalidation', () => {
  it('only shows the QR rendered for the current payload/options', () => {
    const keyA = qrRenderKey('https://a.example', 512, 'M', '#000000', '#ffffff');
    const stored = { key: keyA, url: 'data:image/png;base64,AAA' };
    expect(currentQrDataUrl(stored, keyA)).toBe('data:image/png;base64,AAA');
    const keyB = qrRenderKey('https://b.example', 512, 'M', '#000000', '#ffffff');
    expect(currentQrDataUrl(stored, keyB)).toBeNull();
    const keyC = qrRenderKey('https://a.example', 1024, 'M', '#000000', '#ffffff');
    expect(currentQrDataUrl(stored, keyC)).toBeNull();
    expect(currentQrDataUrl(null, keyA)).toBeNull();
  });
});

describe('word/character counter', () => {
  it('does not split sentences on decimals', () => {
    expect(countText('Pi is 3.14 today. Really?! Yes...').sentences).toBe(3);
  });
  it('punctuation-only tokens are not words', () => {
    expect(countText('— — —').words).toBe(0);
  });
  it('reports grapheme count alongside code points', () => {
    const c = countText('আমি');
    expect(c.characters).toBe(3);
    expect(c.graphemes).toBe(2);
    expect(countText('ক্ষ').graphemes).toBe(1);
  });
  it('SMS: Bangla text is UCS-2, 70 chars per segment, 67 multipart', () => {
    const one = smsInfo('অ'.repeat(70));
    expect(one.encoding).toBe('UCS-2');
    expect(one.segments).toBe(1);
    const two = smsInfo('অ'.repeat(100));
    expect(two.segments).toBe(2);
    expect(two.perSegment).toBe(67);
    expect(smsInfo('অ'.repeat(134)).segments).toBe(2);
    expect(smsInfo('অ'.repeat(135)).segments).toBe(3);
  });
  it('SMS: plain English is GSM-7, 160/153', () => {
    expect(smsInfo('a'.repeat(160)).segments).toBe(1);
    expect(smsInfo('a'.repeat(160)).encoding).toBe('GSM-7');
    expect(smsInfo('a'.repeat(161)).segments).toBe(2);
    expect(smsInfo('a'.repeat(306)).segments).toBe(2);
    expect(smsInfo('a'.repeat(307)).segments).toBe(3);
    // Extension characters cost two septets.
    expect(smsInfo('€'.repeat(80)).units).toBe(160);
    expect(smsInfo('').segments).toBe(0);
  });
});

describe('case converter', () => {
  it("don't -> Don't, not Don'T", () => {
    expect(convertCase("don't stop believin'", 'title')).toBe("Don't Stop Believin'");
    expect(convertCase("don't stop", 'capitalized')).toBe("Don't Stop");
    expect(convertCase('élan vital', 'title')).toBe('Élan Vital');
  });
  it('Bangla camel/snake/kebab never return empty', () => {
    expect(convertCase('আমি বাংলা', 'snake')).toBe('আমি_বাংলা');
    expect(convertCase('আমি বাংলা', 'kebab')).toBe('আমি-বাংলা');
    expect(convertCase('আমি বাংলা', 'camel')).not.toBe('');
    expect(convertCase('hello world', 'camel')).toBe('helloWorld');
    expect(convertCase('XMLHttpRequest', 'snake')).toBe('xml_http_request');
  });
});

describe('percentage calculator', () => {
  it('overflow is an error, never an ∞ headline', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'of', x: 1e308, y: 1e308 });
    expect(r.ok).toBe(false);
  });
  it('tiny results are not displayed as 0', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'of', x: 0.001, y: 100 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).not.toBe('0');
    const r2 = percentageCalculatorSpec.compute({ mode: 'is', x: 1, y: 1e12 });
    expect(r2.ok).toBe(true);
    if (r2.ok) expect(r2.headline).not.toBe('0%');
  });
  it('50 -> 50 is no change, not an increase', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'change', x: 50, y: 50 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headlineLabel.en).toMatch(/no change/i);
      expect(r.note?.en).not.toMatch(/increase/i);
    }
  });
  it('zero base still errors in bn+en', () => {
    const r = percentageCalculatorSpec.compute({ mode: 'change', x: 0, y: 50 });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.bn.length).toBeGreaterThan(0);
      expect(r.error.en.length).toBeGreaterThan(0);
    }
  });
});

describe('fraction calculator overflow guard', () => {
  it('huge inputs simplify exactly or are rejected, never silently wrong', () => {
    const r = fractionMultiply(999999999, 999999998, 999999999, 999999998);
    // Exact simplified form exceeds safe integers, so null (honest error)
    // is acceptable; a wrong small fraction is not.
    if (r !== null) {
      expect(r.num / r.den).toBeCloseTo(1.000000002, 9);
      expect(r.decimal).not.toBe(1);
    }
  });
  it('exact big simplification within safe range works', () => {
    const r = fractionMultiply(1000000, 999999, 999999, 1000000);
    expect(r).toEqual(expect.objectContaining({ num: 1, den: 1 }));
  });
  it('tiny decimal is not rounded to 0', () => {
    const r = fractionAdd(1, 3000000, 0, 1);
    expect(r?.decimal).not.toBe(0);
    expect(r?.decimal).toBeCloseTo(1 / 3000000, 9);
  });
});

describe('scientific calculator', () => {
  it('tan(90) in degrees is undefined, not a huge number', () => {
    expect(() => evaluateExpression('tan(90)', 'deg')).toThrow(/undefined/i);
    expect(() => evaluateExpression('tan(270)', 'deg')).toThrow(/undefined/i);
    expect(evaluateExpression('tan(45)', 'deg')).toBeCloseTo(1, 10);
  });
  it('implicit multiplication and scientific notation', () => {
    expect(evaluateExpression('2(3+4)')).toBe(14);
    expect(evaluateExpression('(2)(3)')).toBe(6);
    expect(evaluateExpression('2pi')).toBeCloseTo(2 * Math.PI, 12);
    expect(evaluateExpression('2sin(30)')).toBeCloseTo(1, 12);
    expect(evaluateExpression('1e3')).toBe(1000);
    expect(evaluateExpression('1.5e-3')).toBeCloseTo(0.0015, 12);
  });
  it('Bangla digits are accepted', () => {
    expect(evaluateExpression('২+৩')).toBe(5);
    expect(evaluateExpression('sin(৩০)')).toBeCloseTo(0.5, 12);
  });
  it('formatCalcResult keeps significant digits', () => {
    expect(formatCalcResult(1e-13)).not.toBe('0');
  });
});

describe('BMI ideal weight at short heights', () => {
  it('flags formulas as not applicable below 5 ft instead of negative kg', () => {
    const r = idealWeight({ heightCm: 100, sex: 'male' });
    expect(r.formulasApplicable).toBe(false);
    expect(r.healthyRangeKg.min).toBeGreaterThan(0);
    const ok = idealWeight({ heightCm: 175, sex: 'male' });
    expect(ok.formulasApplicable).toBe(true);
    expect(ok.devineKg).toBeCloseTo(70.5, 1);
  });
});

describe('EMI fractional months', () => {
  it('12.6 months is rejected, not silently rounded to 13', () => {
    expect(calculateEmi(100000, 12, 12.6)).toBeNull();
    expect(calculateEmi(100000, 12, 0.4)).toBeNull();
    expect(calculateEmi(100000, 12, 12)?.emi).toBeCloseTo(8884.88, 2);
  });
});

describe('compound interest bounds', () => {
  it('overflow throws instead of returning Infinity', () => {
    expect(() =>
      futureValueWithContributions({ principal: 1e300, monthlyContribution: 0, annualRatePercent: 100, years: 100 }),
    ).toThrow();
    expect(() =>
      futureValueWithContributions({ principal: 100000, monthlyContribution: 0, annualRatePercent: 1000, years: 10 }),
    ).toThrow();
    expect(() =>
      futureValueWithContributions({ principal: 100000, monthlyContribution: 0, annualRatePercent: 10, years: 100000 }),
    ).toThrow();
  });
  it('sub-month horizon is rejected; reverse never returns Infinity', () => {
    expect(() =>
      futureValueWithContributions({ principal: 100000, monthlyContribution: 0, annualRatePercent: 10, years: 0.04 }),
    ).toThrow();
    expect(() =>
      requiredMonthlyContribution({ target: 200000, principal: 100000, annualRatePercent: 0, years: 0.04 }),
    ).toThrow();
  });
  it('normal case unchanged', () => {
    const r = futureValueWithContributions({ principal: 100000, monthlyContribution: 5000, annualRatePercent: 10, years: 1 });
    expect(r.futureValue).toBe(173299.15);
  });
});

describe('Bangla digits', () => {
  it('normalizeBanglaDigits maps ০-৯', () => {
    expect(normalizeBanglaDigits('১২৩.৪৫')).toBe('123.45');
    expect(normalizeBanglaDigits('abc')).toBe('abc');
  });
  it('LCM number list accepts Bangla digits', () => {
    expect(parseNumberList('১২, ১৮')).toEqual([12, 18]);
  });
  it('BMI height parser accepts Bangla digits', () => {
    expect(parseHeightInput('cm', '১৭৫', '', '').heightCm).toBe(175);
    expect(parseHeightInput('feet', '', '৫', '৯').heightCm).toBeCloseTo(175.26, 2);
  });
});

describe('income tax vs salary net pay slabs agree', () => {
  it('৳60,00,000/yr gives the same tax in both tools (30% top slab)', () => {
    const tax = calculateIncomeTax({ annualIncome: 6000000, slabs: DEFAULT_BD_TAX_SLABS_2025_26 }).tax;
    expect(tax).toBe(1365000);
    const r = salaryNetPayCalculatorSpec.compute({ monthlyGross: 500000 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      const yearly = r.tiles.find((t) => t.label.en === 'Yearly tax');
      expect(yearly?.value).toContain('1,365,000');
    }
  });
  it('below ৳38.5 lakh unchanged: ৳6,00,000/yr -> ৳20,000', () => {
    expect(calculateIncomeTax({ annualIncome: 600000, slabs: DEFAULT_BD_TAX_SLABS_2025_26 }).tax).toBe(20000);
  });
});
