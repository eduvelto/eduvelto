// Eduvelto — XML to JSON tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { convertXmlToJson, XmlParseError } from '../../tools/xmlToJson';

describe('convertXmlToJson', () => {
  it('converts elements, attributes and repeated elements', () => {
    const json = convertXmlToJson('<catalog><book id="7"><title>Learning XML</title><author>Ana</author><author>Ben</author></book></catalog>');
    expect(JSON.parse(json)).toEqual({
      catalog: {
        book: {
          '@attr': { id: '7' },
          title: 'Learning XML',
          author: ['Ana', 'Ben'],
        },
      },
    });
  });
  it('keeps values as strings and puts mixed text under #text', () => {
    const json = convertXmlToJson('<a x="007">leading <b>bold</b> tail</a>', { collapseWhitespace: false });
    expect(JSON.parse(json)).toEqual({
      a: {
        '@attr': { x: '007' },
        b: 'bold',
        '#text': 'leading  tail',
      },
    });
  });
  it('collapses whitespace by default', () => {
    const json = convertXmlToJson('<a>\n  hello\n  world\n</a>');
    expect(JSON.parse(json)).toEqual({ a: 'hello world' });
  });
  it('reads CDATA as text and drops comments', () => {
    const json = convertXmlToJson('<a><!-- note --><![CDATA[x < y]]></a>');
    expect(JSON.parse(json)).toEqual({ a: 'x < y' });
  });
  it('keeps prefixed names and xmlns attributes', () => {
    const json = convertXmlToJson('<a xmlns:dc="urn:x"><dc:title>T</dc:title></a>');
    expect(JSON.parse(json)).toEqual({ a: { '@attr': { 'xmlns:dc': 'urn:x' }, 'dc:title': 'T' } });
  });
  it('decodes entities', () => {
    const json = convertXmlToJson('<a>A &amp; B &#65;</a>');
    expect(JSON.parse(json)).toEqual({ a: 'A & B A' });
  });
  it('rejects mismatched tags', () => {
    expect(() => convertXmlToJson('<a><b></a>')).toThrow(XmlParseError);
  });
  it('rejects unclosed elements and unknown entities', () => {
    expect(() => convertXmlToJson('<a>oops')).toThrow(XmlParseError);
    expect(() => convertXmlToJson('<a>&nbsp;</a>')).toThrow(XmlParseError);
  });
  it('round-trips the @attr/#text convention', () => {
    const json = convertXmlToJson('<book id="7">hi</book>');
    expect(JSON.parse(json)).toEqual({ book: { '@attr': { id: '7' }, '#text': 'hi' } });
  });
});
