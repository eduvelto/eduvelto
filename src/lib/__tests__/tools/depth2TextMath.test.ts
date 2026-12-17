import { describe, it, expect } from 'vitest';
import { lineDiff, wordDiff, diffRows, diffToText } from '../../tools/textDiff';
import { validateJson, formatJson, jsonStats, findDuplicateKeys, findJsonErrorPosition } from '../../tools/jsonFormatter';
import { fractionSteps, fractionToPercent, fractionAdd } from '../../tools/mathTools';
import { parseLocalizedNumber } from '../../tools/banglaDigits';

describe('textDiff depth (slice B)', () => {
  it('similarity percentage', () => {
    expect(lineDiff('a\nb', 'a\nb').similarity).toBe(100);
    expect(lineDiff('a\nb', 'a\nx').similarity).toBe(50);
    expect(lineDiff('', '').similarity).toBe(100);
    expect(lineDiff('', 'a').similarity).toBe(0);
  });
  it('ignore case and whitespace options', () => {
    expect(lineDiff('Hello  World', 'hello world').added).toBe(1);
    expect(lineDiff('Hello  World', 'hello world', { ignoreCase: true, ignoreWhitespace: true }).unchanged).toBe(1);
    expect(lineDiff('a ', 'a', { ignoreWhitespace: true }).unchanged).toBe(1);
    // display text keeps the original line
    expect(lineDiff('Hello', 'hello', { ignoreCase: true }).ops[0].text).toBe('Hello');
  });
  it('word-level diff highlights only the changed Bangla word', () => {
    const { aOps, bOps } = wordDiff('আমি ঢাকা যাব', 'আমি চট্টগ্রাম যাব');
    expect(aOps.filter((o) => o.type === 'remove').map((o) => o.text)).toEqual(['ঢাকা']);
    expect(bOps.filter((o) => o.type === 'add').map((o) => o.text)).toEqual(['চট্টগ্রাম']);
    expect(aOps.map((o) => o.text).join('')).toBe('আমি ঢাকা যাব');
    expect(bOps.map((o) => o.text).join('')).toBe('আমি চট্টগ্রাম যাব');
  });
  it('diffRows pairs changed lines and leaves extras plain', () => {
    const rows = diffRows(lineDiff('a\nb\nc', 'a\nx\nc\nd'));
    expect(rows.map((r) => r.kind)).toEqual(['same', 'change', 'same', 'add']);
    expect(rows[1].aWords?.some((o) => o.type === 'remove')).toBe(true);
  });
  it('diffToText is unified-style', () => {
    expect(diffToText(lineDiff('a\nb', 'a\nx'))).toBe('  a\n- b\n+ x');
  });
  it('long mostly-identical texts diff correctly (prefix/suffix trim)', () => {
    const base = Array.from({ length: 2000 }, (_, i) => `line ${i}`).join('\n');
    const changed = base.replace('line 1000', 'line ONE THOUSAND');
    const r = lineDiff(base, changed);
    expect(r.added).toBe(1);
    expect(r.removed).toBe(1);
    expect(r.unchanged).toBe(1999);
  });
});

describe('jsonFormatter depth (slice B)', () => {
  it('error carries line and column', () => {
    const check = validateJson('{\n  "a": 1,\n  "b": }');
    expect(check.valid).toBe(false);
    expect(check.line).toBe(3);
    expect(check.column).toBeGreaterThan(1);
  });
  it('scanner locates trailing comma, single quotes and trailing content', () => {
    expect(validateJson('{"a":1,}').line).toBe(1);
    expect(findJsonErrorPosition("{'a':1}")).toBe(1);
    expect(findJsonErrorPosition('{"a":1} extra')).toBe(8);
    expect(findJsonErrorPosition('{"a":[1,2,{"b":"x\\u00e9"}]}')).toBeNull();
    expect(validateJson('[1,\n2,\n]').line).toBe(3);
  });
  it('tab indent formatting', () => {
    expect(formatJson('{"a":1}', '\t')).toBe('{\n\t"a": 1\n}');
  });
  it('stats count keys, depth and types; Bangla bytes counted as UTF-8', () => {
    const stats = jsonStats('{"name":"ঢাকা","tags":["a","b"],"n":3,"ok":true,"x":null}');
    expect(stats?.rootType).toBe('object');
    expect(stats?.keys).toBe(5);
    expect(stats?.arrays).toBe(1);
    expect(stats?.strings).toBe(3);
    expect(stats?.numbers).toBe(1);
    expect(stats?.booleans).toBe(1);
    expect(stats?.nulls).toBe(1);
    expect(stats?.maxDepth).toBe(3);
    expect(stats?.bytes).toBeGreaterThan('{"name":"","tags":["a","b"],"n":3,"ok":true,"x":null}'.length);
    expect(jsonStats('not json')).toBeNull();
    expect(jsonStats('42')?.rootType).toBe('number');
  });
  it('duplicate keys found with paths; same key in sibling objects is fine', () => {
    expect(findDuplicateKeys('{"a":1,"a":2}')).toEqual(['a']);
    expect(findDuplicateKeys('{"user":{"name":"x","name":"y"},"other":{"name":"z"}}')).toEqual(['user.name']);
    expect(findDuplicateKeys('[{"id":1},{"id":2}]')).toEqual([]);
    expect(findDuplicateKeys('{"a":"\\"a\\":1","a":2}')).toEqual(['a']);
    expect(findDuplicateKeys('{"a":}')).toEqual([]);
  });
});

describe('fraction depth (slice B)', () => {
  it('Bangla digits parse for fraction fields', () => {
    expect(parseLocalizedNumber('১')).toBe(1);
    expect(parseLocalizedNumber('৩')).toBe(3);
    expect(fractionAdd(parseLocalizedNumber('১') as number, parseLocalizedNumber('২') as number, 1, 3)?.text).toBe('5/6');
  });
  it('worked steps via LCM, en and bn', () => {
    const steps = fractionSteps('add', 1, 2, 1, 3);
    expect(steps?.en[0]).toContain('LCM of the denominators 2 and 3 is 6');
    expect(steps?.en.join(' ')).toContain('5/6');
    expect(steps?.bn[0]).toContain('লসাগু ৬');
    expect(steps?.bn.join(' ')).toContain('৫/৬');
    expect(steps?.bn.join(' ')).not.toMatch(/[A-Za-z]/);
  });
  it('steps simplify, flip for division, and handle zero', () => {
    expect(fractionSteps('mul', 2, 4, 1, 1)?.en.join(' ')).toContain('GCD 2');
    expect(fractionSteps('div', 1, 2, 3, 4)?.en[0]).toContain('Flip the second fraction');
    expect(fractionSteps('sub', 1, 2, 1, 2)?.en.join(' ')).toContain('result is 0');
    expect(fractionSteps('div', 1, 2, 0, 3)).toBeNull();
    expect(fractionSteps('add', 1, 0, 1, 3)).toBeNull();
    for (const op of ['add', 'sub', 'mul', 'div'] as const) {
      expect(fractionSteps(op, 3, 4, 5, 6)?.bn.join(' ')).not.toMatch(/[A-Za-z]/);
    }
  });
  it('percent form', () => {
    const r = fractionAdd(1, 2, 1, 3);
    expect(r && fractionToPercent(r)).toBe('83.3333%');
  });
});
