// Eduvelto — Strip HTML Tags logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { decodeHtmlEntity, stripHtmlTags } from '../../tools/stripHtmlTags';

describe('decodeHtmlEntity', () => {
  it('decodes common named entities', () => {
    expect(decodeHtmlEntity('amp')).toBe('&');
    expect(decodeHtmlEntity('lt')).toBe('<');
    expect(decodeHtmlEntity('nbsp')).toBe(' ');
    expect(decodeHtmlEntity('mdash')).toBe('—');
  });

  it('decodes decimal and hex numeric entities', () => {
    expect(decodeHtmlEntity('#65')).toBe('A');
    expect(decodeHtmlEntity('#x1F600')).toBe('😀');
  });

  it('leaves unknown entities as-is', () => {
    expect(decodeHtmlEntity('nosuchthing')).toBe('&nosuchthing;');
  });
});

describe('stripHtmlTags', () => {
  it('keeps paragraphs as line breaks', () => {
    expect(stripHtmlTags('<p>Hello</p><p>World</p>')).toBe('Hello\n\nWorld');
  });

  it('keeps list items on separate lines', () => {
    expect(stripHtmlTags('<ul><li>one</li><li>two</li></ul>')).toBe('one\n\ntwo');
  });

  it('decodes entities such as &amp;', () => {
    expect(stripHtmlTags('<p>Tom &amp; Jerry &#65;</p>')).toBe('Tom & Jerry A');
  });

  it('removes scripts, styles and the head with their contents', () => {
    expect(
      stripHtmlTags(
        '<html><head><title>Hidden</title><style>p{color:red}</style></head><body><script>alert(1)</script><p>Seen</p></body></html>',
      ),
    ).toBe('Seen');
  });

  it('keeps link text and drops the address', () => {
    expect(stripHtmlTags('<a href="https://example.com">click here</a>')).toBe('click here');
  });

  it('keeps a less-than sign in normal text', () => {
    expect(stripHtmlTags('3 < 4 and 5 > 2')).toBe('3 < 4 and 5 > 2');
  });

  it('removes comments', () => {
    expect(stripHtmlTags('a<!-- hidden note -->b')).toBe('ab');
  });

  it('joins everything with spaces when line breaks are off', () => {
    expect(stripHtmlTags('<p>Hello</p><p>World</p>', { keepLineBreaks: false })).toBe('Hello World');
  });

  it('leaves entities as-is when decoding is off', () => {
    expect(stripHtmlTags('<p>Tom &amp; Jerry</p>', { decodeEntities: false })).toBe('Tom &amp; Jerry');
  });

  it('handles a fragment and plain text without tags', () => {
    expect(stripHtmlTags('just text')).toBe('just text');
    expect(stripHtmlTags('')).toBe('');
  });
});

describe('depth13 strip html fixes', () => {
  it('decodes ensp as U+2002, not the em space', () => {
    expect(decodeHtmlEntity('ensp').codePointAt(0)).toBe(0x2002);
    expect(decodeHtmlEntity('emsp').codePointAt(0)).toBe(0x2003);
    expect(decodeHtmlEntity('Tab')).toBe('\t');
  });
  it('keeps table cells tab-separated, one row per line', () => {
    expect(
      stripHtmlTags('<table><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></table>'),
    ).toBe('a\tb\nc\td');
  });
  it('does not mistake literal NUL-digit-NUL text for a CDATA placeholder', () => {
    expect(stripHtmlTags('<p>\u00000\u0000</p><![CDATA[secret]]>')).toContain('secret');
    expect(stripHtmlTags('<p>\u00000\u0000</p><![CDATA[secret]]>')).toContain('\u00000\u0000');
  });
});
