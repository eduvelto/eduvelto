// Eduvelto — JSON to YAML / YAML to JSON wrapper tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { convertJsonToYaml } from '../../tools/jsonToYaml';
import { convertYamlToJson } from '../../tools/yamlToJson';

describe('convertJsonToYaml', () => {
  it('converts JSON text to YAML', () => {
    expect(convertJsonToYaml('{"name": "eduvelto", "version": "1.10"}')).toBe('name: eduvelto\nversion: "1.10"\n');
  });
  it('reports invalid JSON', () => {
    expect(() => convertJsonToYaml('{bad')).toThrow();
  });
  it('throws on empty input', () => {
    expect(() => convertJsonToYaml('')).toThrow('Empty input');
  });
});

describe('convertYamlToJson', () => {
  it('converts YAML text to JSON with 2-space indent by default', () => {
    expect(convertYamlToJson('name: eduvelto\nversion: 1.10')).toBe('{\n  "name": "eduvelto",\n  "version": 1.1\n}');
  });
  it('supports 4-space and minified output', () => {
    expect(convertYamlToJson('a: 1', 4)).toBe('{\n    "a": 1\n}');
    expect(convertYamlToJson('a: 1', 0)).toBe('{"a":1}');
  });
  it('reports the line of a problem', () => {
    expect(() => convertYamlToJson('a: 1\na: 2')).toThrow(/Line 2/);
  });
  it('round-trips the YAML this tool writes', () => {
    const yaml = convertJsonToYaml('{"country": "NO", "tags": ["a", "b"], "n": 3}');
    expect(convertYamlToJson(yaml)).toBe('{\n  "country": "NO",\n  "tags": [\n    "a",\n    "b"\n  ],\n  "n": 3\n}');
  });
});
