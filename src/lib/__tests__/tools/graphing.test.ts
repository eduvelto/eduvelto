// Graphing calculator parser/evaluator — unit tests.
// Every expected value is hand-computed.
import { describe, it, expect } from 'vitest';
import { parseFunction, tableValues, formatTableValue } from '../../tools/graphing';

describe('parseFunction', () => {
  it('x^2 at x=2 is 4', () => {
    expect(parseFunction('x^2')(2)).toBe(4);
  });

  it('sin(0) is 0', () => {
    expect(parseFunction('sin(0)')(0)).toBe(0);
  });

  it('2x+3 at x=1 is 5 (implicit multiplication)', () => {
    expect(parseFunction('2x+3')(1)).toBe(5);
  });

  it('sqrt(16) is 4', () => {
    expect(parseFunction('sqrt(16)')(0)).toBe(4);
  });

  it('handles the rest of the grammar', () => {
    // 2(x+1) at x=3 -> 8; (x+1)(x-1) at x=3 -> 8; x^2+2x+1 at x=2 -> 9.
    expect(parseFunction('2(x+1)')(3)).toBe(8);
    expect(parseFunction('(x+1)(x-1)')(3)).toBe(8);
    expect(parseFunction('x^2+2x+1')(2)).toBe(9);
    // cos(0) is 1; log(100) is 2 (base 10); ln(e) is 1; abs(-3) is 3.
    expect(parseFunction('cos(0)')(0)).toBe(1);
    expect(parseFunction('log(100)')(0)).toBe(2);
    expect(parseFunction('ln(e)')(0)).toBe(1);
    expect(parseFunction('abs(-3)')(0)).toBe(3);
    // pi and e: pi at any x is pi; 2^3 is 8; -x^2 at x=2 is -4.
    expect(parseFunction('pi')(5)).toBe(Math.PI);
    expect(parseFunction('2^3')(0)).toBe(8);
    expect(parseFunction('-x^2')(2)).toBe(-4);
    // Right-associative power: 2^3^2 = 2^9 = 512.
    expect(parseFunction('2^3^2')(0)).toBe(512);
    // Division and tan: (x+6)/2 at x=2 is 4; tan(0) is 0.
    expect(parseFunction('(x+6)/2')(2)).toBe(4);
    expect(parseFunction('tan(0)')(0)).toBe(0);
    // sin(x) at pi/2 is 1 (within float error).
    expect(parseFunction('sin(x)')(Math.PI / 2)).toBeCloseTo(1, 10);
  });

  it('returns NaN (not a crash) outside a function domain', () => {
    expect(parseFunction('sqrt(x)')(-1)).toBeNaN();
    expect(parseFunction('log(x)')(0)).toBe(-Infinity);
    expect(parseFunction('log(x)')(-2)).toBeNaN();
    expect(parseFunction('1/(x-1)')(1)).toBe(Infinity);
  });

  it('throws on bad input', () => {
    expect(() => parseFunction('')).toThrow(/Enter a function/);
    expect(() => parseFunction('x+')).toThrow();
    expect(() => parseFunction('2**x')).toThrow();
    expect(() => parseFunction('foo(x)')).toThrow(/Unknown name "foo"/);
    expect(() => parseFunction('(x+1')).toThrow(/closing bracket/);
    expect(() => parseFunction('sin x')).toThrow(/needs brackets/);
    expect(() => parseFunction('x^2)')).toThrow(/Unexpected extra/);
    expect(() => parseFunction('x @ 2')).toThrow(/Unexpected character/);
    expect(() => parseFunction('1.2.3')).toThrow(/not a valid number/);
  });
});

describe('tableValues', () => {
  it('builds x -5..5 step 1 for x^2', () => {
    const rows = tableValues(parseFunction('x^2'));
    expect(rows).toHaveLength(11);
    expect(rows[0]).toEqual({ x: -5, y: 25 });
    expect(rows[5]).toEqual({ x: 0, y: 0 });
    expect(rows[10]).toEqual({ x: 5, y: 25 });
  });
});

describe('formatTableValue', () => {
  it('rounds to 3 decimals and dashes non-finite values', () => {
    expect(formatTableValue(1.23456)).toBe('1.235');
    expect(formatTableValue(2)).toBe('2');
    expect(formatTableValue(NaN)).toBe('—');
    expect(formatTableValue(Infinity)).toBe('—');
  });
});
