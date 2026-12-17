// Depth24 slice C — audit fixes for 8 handwritten tools.
import { describe, expect, it } from 'vitest';
import { splitSentences, summarizeText } from '../../tools/textTools';
import { convertCrypto, priceFor } from '../../tools/crypto';
import { getDailyReading, signForDate } from '../../tools/horoscope';
import { AI_MATH_PROBLEM_MAX_CHARS, chunkTextForAi, mathPrompt, pickRelevantChunks } from '../../tools/aiTools';
import { evaluateExpression, formatCalcResult } from '../../tools/scientificCalculator';
import { decodeBase64ToBytes, detectImageFormat, extractDataUrl, imageFileName } from '../../tools/base64ToImage';
import { buildBorderRadius, formatRadius } from '../../tools/borderRadius';
import { buildBoxShadow, formatPx, hexToRgba } from '../../tools/boxShadow';

describe('TextSummarizer', () => {
  it('does not split on abbreviations, initials or acronyms', () => {
    expect(splitSentences('Dr. Rahman met A. Karim in the U.S.A. office. They talked.')).toEqual([
      'Dr. Rahman met A. Karim in the U.S.A. office.',
      'They talked.',
    ]);
    expect(splitSentences('Use fruit, e.g. mango and banana. Eat daily.')).toHaveLength(2);
  });
  it('splits Bangla danda without a following space', () => {
    expect(splitSentences('আমি যাই।তুমি যাও।সে আসে।')).toHaveLength(3);
  });
  it('boolean/NaN sentence count falls back to 3, not 1', () => {
    const text = 'Cats sleep all day. Dogs bark at night. Birds fly south. Fish swim deep. Ants march in lines.';
    expect(summarizeText(text, true as unknown as number).summary).toHaveLength(3);
    expect(summarizeText(text, NaN).summary).toHaveLength(3);
  });
  it('never repeats the same sentence in the summary', () => {
    const text = 'Dogs are loyal. Dogs are loyal. Dogs need food. Cats sleep.';
    const out = summarizeText(text, 3).summary;
    expect(new Set(out).size).toBe(out.length);
  });
});

describe('CryptoConverter', () => {
  const prices = { bitcoin: { usd: 60000, bdt: 7200000 } };
  it('prototype-chain coin id and unknown fiat give no price', () => {
    expect(priceFor(prices, 'constructor', 'USD')).toBeNull();
    expect(priceFor(prices, '__proto__', 'USD')).toBeNull();
    expect(priceFor(prices, 'bitcoin', 'EUR' as never)).toBeNull();
  });
  it('overflow throws instead of returning Infinity', () => {
    expect(() => convertCrypto(1e308, 7200000, 'coinToFiat')).toThrow(/too large/);
    expect(() => convertCrypto(1, 60000, 'sideways' as never)).toThrow();
  });
});

describe('DailyHoroscope', () => {
  it('prototype-chain sign and impossible dates throw', () => {
    expect(() => getDailyReading('constructor', '2026-12-17')).toThrow(/Unknown/);
    expect(() => getDailyReading('aries', '2026-13-40')).toThrow(/Invalid date/);
    expect(() => getDailyReading('aries', '2026-02-29')).toThrow(/Invalid date/);
    expect(getDailyReading('aries', '2028-02-29').signId).toBe('aries');
  });
  it('signForDate rejects impossible birthdays instead of mapping them', () => {
    expect(() => signForDate(2, 30)).toThrow();
    expect(() => signForDate(13, 1)).toThrow();
    expect(() => signForDate(0, 0)).toThrow();
    expect(signForDate(2, 29).id).toBe('pisces');
  });
});

describe('AiMathSolver', () => {
  it('chunk cap of 0/negative/boolean does not hang or shrink to 1 char', () => {
    expect(chunkTextForAi('Hello world, this is a test.', 0)).toEqual(['Hello world, this is a test.']);
    expect(chunkTextForAi('Hello world', -5)).toEqual(['Hello world']);
    expect(chunkTextForAi('Hello world', true as unknown as number)).toEqual(['Hello world']);
  });
  it('pickRelevantChunks with a bad limit still returns an excerpt', () => {
    expect(pickRelevantChunks('Dhaka is the capital. Rivers flow south.', 'capital', 0, 60).length).toBeGreaterThan(0);
  });
  it('blank problem is refused and the length cap is exported', () => {
    expect(() => mathPrompt('   ', 'en')).toThrow();
    expect(AI_MATH_PROBLEM_MAX_CHARS).toBe(1500);
  });
});

describe('ScientificCalculator', () => {
  it('trailing % is percent, % between numbers is remainder', () => {
    expect(evaluateExpression('50%')).toBe(0.5);
    expect(evaluateExpression('200*10%')).toBe(20);
    expect(evaluateExpression('10%3')).toBe(1);
  });
  it('guide symbols work: √, °, ×, ÷, π, Bangla digits', () => {
    expect(evaluateExpression('√(16)')).toBe(4);
    expect(evaluateExpression('√16')).toBe(4);
    expect(evaluateExpression('sin(30°)')).toBeCloseTo(0.5, 10);
    expect(evaluateExpression('sin(30°)', 'rad')).toBeCloseTo(0.5, 10);
    expect(evaluateExpression('২×৩÷২')).toBe(3);
    expect(evaluateExpression('π')).toBeCloseTo(Math.PI, 12);
  });
  it('bad angle mode and non-finite formatting throw', () => {
    expect(() => evaluateExpression('1+1', 'grad' as never)).toThrow();
    expect(() => formatCalcResult(Infinity)).toThrow();
    expect(() => formatCalcResult(NaN)).toThrow();
    expect(formatCalcResult(-0)).toBe('0');
  });
});

describe('Base64ToImage', () => {
  it('line breaks inside a data URL payload are not truncation', () => {
    const out = extractDataUrl('data:image/png;base64,QUJD\nREVG');
    expect(out?.base64).toBe('QUJDREVG');
  });
  it('non-base64 data URLs are rejected, not truncated at %', () => {
    expect(extractDataUrl('data:image/svg+xml,%3Csvg%3E')).toBeNull();
  });
  it('data URL parameters and uppercase mime are handled', () => {
    const out = extractDataUrl('data:IMAGE/PNG;charset=utf-8;base64,QUJD');
    expect(out?.mimeHint).toBe('image/png');
    expect(out?.base64).toBe('QUJD');
  });
  it('truncated base64 (length % 4 === 1) throws', () => {
    expect(() => decodeBase64ToBytes('QUJDREVG'.slice(0, 5))).toThrow(/Base64/);
  });
  it('SVG with BOM/doctype and GIF version check', () => {
    const svg = new TextEncoder().encode('\uFEFF<!DOCTYPE svg><svg xmlns="x"></svg>');
    expect(detectImageFormat(svg)?.format).toBe('svg');
    expect(detectImageFormat(new TextEncoder().encode('GIF8xxxx'))).toBeNull();
    expect(detectImageFormat(new TextEncoder().encode('GIF89a'))?.format).toBe('gif');
  });
  it('file name never ends in .undefined or leading dots', () => {
    expect(imageFileName('..hidden.', { format: 'png', mime: 'image/png', extension: 'png' })).toBe('hidden.png');
    expect(imageFileName('x', { format: 'constructor' as never, mime: '', extension: 'evil' })).toBe('x.bin');
  });
});

describe('BorderRadius', () => {
  it('tiny values are not a fake 0 and huge values throw', () => {
    expect(formatRadius(0.001)).toBe('0.001');
    expect(formatRadius(1e-7)).not.toBe('0');
    expect(() => formatRadius(1e21)).toThrow();
    expect(() => formatRadius(true as unknown as number)).toThrow();
  });
  it('unknown unit throws; near-equal corners collapse on written value', () => {
    expect(() => buildBorderRadius({ topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 }, 'em' as never)).toThrow();
    expect(buildBorderRadius({ topLeft: 10.0000001, topRight: 10, bottomRight: 10, bottomLeft: 10 }, 'px')).toBe('10px');
  });
});

describe('BoxShadow', () => {
  it('tiny px/opacity are not fake zeros', () => {
    expect(formatPx(0.001)).toBe('0.001');
    expect(hexToRgba('#000000', 0.0000001)).not.toContain(', 0)');
    expect(() => formatPx(1e21)).toThrow();
  });
  it('non-boolean inset and boolean opacity throw', () => {
    const base = { offsetX: 0, offsetY: 4, blur: 12, spread: 0, color: '#000000', opacity: 0.2 };
    expect(() => buildBoxShadow({ ...base, inset: 'yes' as never })).toThrow();
    expect(() => hexToRgba('#000000', true as unknown as number)).toThrow();
  });
});
