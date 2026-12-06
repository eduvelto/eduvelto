// Eduvelto — JSON to XML tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { convertJsonToXml, sanitizeXmlName } from '../../tools/jsonToXml';

describe('convertJsonToXml', () => {
  it('converts a single-key object using that key as root', () => {
    expect(convertJsonToXml('{"book": {"title": "A & B"}}')).toBe('<book>\n  <title>A &amp; B</title>\n</book>\n');
  });
  it('wraps a multi-key object in the root name', () => {
    expect(convertJsonToXml('{"a": 1, "b": 2}', { rootName: 'data' })).toBe('<data>\n  <a>1</a>\n  <b>2</b>\n</data>\n');
  });
  it('turns arrays into repeated elements', () => {
    expect(convertJsonToXml('{"author": ["A", "B"]}')).toBe('<author>A</author>\n<author>B</author>\n');
  });
  it('maps @attr to attributes and #text to element text', () => {
    expect(convertJsonToXml('{"book": {"@attr": {"id": "7"}, "#text": "hi"}}')).toBe('<book id="7">hi</book>\n');
  });
  it('writes null as an empty element and escapes quotes in attributes', () => {
    expect(convertJsonToXml('{"a": null, "b": {"@attr": {"x": "say \\"hi\\""}}}')).toBe('<root>\n  <a/>\n  <b x="say &quot;hi&quot;"/>\n</root>\n');
  });
  it('throws on invalid JSON', () => {
    expect(() => convertJsonToXml('{bad')).toThrow();
  });
});

describe('sanitizeXmlName', () => {
  it('replaces bad characters and prefixes a leading digit', () => {
    expect(sanitizeXmlName('my key')).toBe('my_key');
    expect(sanitizeXmlName('2024')).toBe('_2024');
    expect(sanitizeXmlName('dc:title')).toBe('dc:title');
  });
});
