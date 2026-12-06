// Eduvelto — YAML engine tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { jsonToYaml, parseYaml, YamlParseError } from '../../tools/yamlData';

describe('jsonToYaml', () => {
  it('emits maps, lists and scalars', () => {
    expect(jsonToYaml({ name: 'eduvelto', tags: ['web', 'tools'], count: 3, ok: true, nothing: null })).toBe(
      'name: eduvelto\ntags:\n  - web\n  - tools\ncount: 3\nok: true\nnothing: null\n',
    );
  });
  it('quotes strings YAML would misread', () => {
    expect(jsonToYaml({ country: 'NO', version: '1.10', code: '012', yes: 'yes' })).toBe(
      'country: "NO"\nversion: "1.10"\ncode: "012"\n"yes": "yes"\n',
    );
  });
  it('writes multi-line strings as literal blocks', () => {
    expect(jsonToYaml({ notes: 'first\nsecond' })).toBe('notes: |-\n  first\n  second\n');
    expect(jsonToYaml({ notes: 'first\nsecond\n' })).toBe('notes: |\n  first\n  second\n');
  });
  it('round-trips through parseYaml', () => {
    const value = { a: { b: [1, 'NO', true, null] }, c: 'has: colon' };
    expect(parseYaml(jsonToYaml(value))).toEqual(value);
  });
  it('emits nested arrays of objects with dash alignment', () => {
    expect(jsonToYaml({ users: [{ id: 1, name: 'Ana' }, { id: 2, name: 'Ben' }] })).toBe(
      'users:\n  - id: 1\n    name: Ana\n  - id: 2\n    name: Ben\n',
    );
  });
});

describe('parseYaml', () => {
  it('parses maps, lists, nesting and comments', () => {
    expect(parseYaml('# comment\nname: eduvelto\ntags:\n  - web\n  - tools\nmeta:\n  version: 1.10')).toEqual({
      name: 'eduvelto',
      tags: ['web', 'tools'],
      meta: { version: 1.1 },
    });
  });
  it('keeps yes/no/on/off as strings (YAML 1.2 core)', () => {
    expect(parseYaml('a: yes\nb: no\nc: on\nd: off\ne: true\nf: False')).toEqual({
      a: 'yes', b: 'no', c: 'on', d: 'off', e: true, f: false,
    });
  });
  it('parses quoted strings, null, numbers and flow collections', () => {
    expect(parseYaml('a: "1.0"\nb: \'it\'\'s\'\nc: ~\nd: 0x10\ne: [1, 2]\nf: {k: v}')).toEqual({
      a: '1.0', b: "it's", c: null, d: 16, e: [1, 2], f: { k: 'v' },
    });
  });
  it('parses literal and folded block scalars', () => {
    expect(parseYaml('a: |\n  first\n  second\nb: >-\n  one\n  two')).toEqual({
      a: 'first\nsecond\n',
      b: 'one two',
    });
  });
  it('accepts a leading --- document marker', () => {
    expect(parseYaml('---\na: 1')).toEqual({ a: 1 });
  });
  it('rejects tabs with a line number', () => {
    expect(() => parseYaml('a:\n\tb: 1')).toThrow(YamlParseError);
    try {
      parseYaml('a:\n\tb: 1');
    } catch (err) {
      expect((err as YamlParseError).line).toBe(2);
    }
  });
  it('rejects duplicate keys with a line number', () => {
    expect(() => parseYaml('a: 1\na: 2')).toThrow(/Duplicate key/);
  });
  it('rejects anchors and aliases with a line number', () => {
    expect(() => parseYaml('a: &x 1\nb: *x')).toThrow(/not supported/);
  });
  it('rejects a second document', () => {
    expect(() => parseYaml('a: 1\n---\nb: 2')).toThrow(/one document/i);
  });
  it('parses a list of maps', () => {
    expect(parseYaml('- id: 1\n  name: Ana\n- id: 2\n  name: Ben')).toEqual([
      { id: 1, name: 'Ana' },
      { id: 2, name: 'Ben' },
    ]);
  });
});
