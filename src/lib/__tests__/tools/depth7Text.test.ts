/** @vitest-environment jsdom */
// Depth-7 slice C: markdown tables, named colours, json/csv, xml,
// binary, morse, caesar. Each case failed on the pre-depth7 engine
// (probed 17 Dec 2026: tables rendered as a paragraph, named colours
// returned null, blank CSV lines became phantom rows, multiline quoted
// CSV fields errored, XML errors carried no line number, Bangla-digit
// binary/morse failed, unsupported Morse characters vanished silently).
import { describe, it, expect } from 'vitest';
import { markdownToHtml, formatXml, minifyXml, jsonToCsv, csvToJson } from '../../tools/docConverters';
import { csvToJson as csvToJsonTool } from '../../tools/mainTablesTools';
import { convertColor, NAMED_COLORS } from '../../tools/colorConverter';
import { binaryToText, textToMorse, morseToText } from '../../tools/textTools';
import { caesarCipherEncoderSpec } from '../../tools/specs/caesarCipherEncoder';

describe('depth7 markdown tables', () => {
  it('renders a GFM table with alignment, inline markup and Bangla digits', () => {
    const { html } = markdownToHtml(
      '| Name | Marks | Note |\n| :--- | ---: | :---: |\n| **Rahim** | ৮৫ | a \\| b |\n| Karim | 90 |',
    );
    expect(html).toContain('<table>');
    expect(html).toContain('<th style="text-align:left">Name</th>');
    expect(html).toContain('<th style="text-align:right">Marks</th>');
    expect(html).toContain('<th style="text-align:center">Note</th>');
    expect(html).toContain('<td style="text-align:left"><strong>Rahim</strong></td>');
    expect(html).toContain('<td style="text-align:right">৮৫</td>');
    expect(html).toContain('<td style="text-align:center">a | b</td>');
    // Ragged body row is padded to the header width.
    expect(html).toContain('<tr><td style="text-align:left">Karim</td><td style="text-align:right">90</td><td style="text-align:center"></td></tr>');
  });
  it('works without outer pipes; extra body cells are dropped', () => {
    const { html } = markdownToHtml('Name | Marks\n--- | ---\nRahim | 85 | extra');
    expect(html).toContain('<th>Name</th>');
    expect(html).toContain('<td>Rahim</td><td>85</td>');
    expect(html).not.toContain('extra');
  });
  it('a pipe inside inline code does not split the cell', () => {
    const { html } = markdownToHtml('| Code |\n| --- |\n| `a|b` |');
    expect(html).toContain('<td><code>a|b</code></td>');
  });
  it('header/separator column mismatch is not a table', () => {
    const { html } = markdownToHtml('| A | B |\n| --- |\n| 1 | 2 |');
    expect(html).not.toContain('<table>');
  });
  it('table cells stay XSS-safe', () => {
    const { html } = markdownToHtml('| X |\n| --- |\n| <script>alert(1)</script> |\n| [x](javascript:alert(1)) |');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('href="javascript:');
  });
  it('a table after a paragraph line still renders; following text is separate', () => {
    const { html } = markdownToHtml('Results:\n\n| A |\n| --- |\n| 1 |\n\nDone.');
    expect(html).toContain('<p>Results:</p>');
    expect(html).toContain('<table>');
    expect(html).toContain('<p>Done.</p>');
  });
});

describe('depth7 named colours', () => {
  it('accepts CSS named colours, case-insensitively', () => {
    expect(convertColor('red')).toMatchObject({ hex: '#ff0000', name: 'red' });
    expect(convertColor(' rebeccaPurple ')).toMatchObject({ hex: '#663399', name: 'rebeccapurple' });
    expect(convertColor('darkslategrey')?.hex).toBe('#2f4f4f');
    expect(convertColor('teal')?.rgb).toEqual({ r: 0, g: 128, b: 128 });
  });
  it('transparent is black with alpha 0', () => {
    expect(convertColor('transparent')).toMatchObject({ hex: '#000000', alpha: 0, name: 'transparent' });
  });
  it('reports the exact name for a matching hex, none otherwise', () => {
    expect(convertColor('#ff0000')?.name).toBe('red');
    expect(convertColor('#f00')?.name).toBe('red');
    expect(convertColor('cyan')?.name).toBe('cyan');
    expect(convertColor('#12766e')?.name).toBeUndefined();
    expect(convertColor('notacolor')).toBeNull();
  });
  it('the table holds the CSS named colours', () => {
    expect(Object.keys(NAMED_COLORS)).toHaveLength(148);
    expect(NAMED_COLORS.rebeccapurple).toBe('#663399');
  });
});

describe('depth7 json-to-csv / csv-to-json (docConverters)', () => {
  it('an object with no keys is an honest error, not a blank CSV', () => {
    expect(() => jsonToCsv('[{}]')).toThrow(/no columns/i);
    expect(() => jsonToCsv('{}')).toThrow(/no columns/i);
  });
  it('blank lines do not become phantom rows', () => {
    const r = csvToJson('name,marks\nRahim,85\n\nKarim,90\n\n');
    expect(r.rowCount).toBe(2);
    expect(JSON.parse(r.json)).toEqual([
      { name: 'Rahim', marks: '85' },
      { name: 'Karim', marks: '90' },
    ]);
  });
  it('semicolon and tab CSV are auto-detected', () => {
    expect(JSON.parse(csvToJson('name;marks\nRahim;85').json)).toEqual([{ name: 'Rahim', marks: '85' }]);
    expect(JSON.parse(csvToJson('name\tmarks\nRahim\t85').json)).toEqual([{ name: 'Rahim', marks: '85' }]);
  });
  it('header names are trimmed; duplicates after trimming are rejected', () => {
    expect(JSON.parse(csvToJson('name, marks\nRahim,85').json)).toEqual([{ name: 'Rahim', marks: '85' }]);
    expect(() => csvToJson('a, a\n1,2')).toThrow(/repeated column/);
  });
  it('short rows, header-only and unclosed quotes are honest errors', () => {
    expect(() => csvToJson('a,b,c\n1,2')).toThrow(/Row 2 has 2 fields but the header has 3/);
    expect(() => csvToJson('name,marks')).toThrow(/header/i);
    expect(() => csvToJson('a,b\n"unclosed,2')).toThrow(/never closed/);
  });
});

describe('depth7 csv-to-json converter (mainTablesTools)', () => {
  it('a quoted field may contain a newline', () => {
    const res = csvToJsonTool('name,note\nRahim,"line1\nline2"');
    expect(res.error).toBeNull();
    expect(JSON.parse(res.json!)).toEqual([{ name: 'Rahim', note: 'line1\nline2' }]);
  });
  it('semicolon CSV works and a mid-field quote stays literal', () => {
    expect(JSON.parse(csvToJsonTool('name;marks\nRahim;85').json!)).toEqual([{ name: 'Rahim', marks: '85' }]);
    expect(JSON.parse(csvToJsonTool('a,b\nx"y,2').json!)).toEqual([{ a: 'x"y', b: '2' }]);
  });
  it('errors carry a Bangla version with Bangla digits', () => {
    const res = csvToJsonTool('a,b,c\n1,2');
    expect(res.error).toMatch(/Row 2 has 2 fields/);
    expect(res.errorBn).toContain('২');
    expect(res.errorBn).not.toMatch(/Row/);
    expect(csvToJsonTool('a,b\n"unclosed,2').errorBn).toBeTruthy();
  });
});

describe('depth7 xml formatter', () => {
  it('errors name the line, as the guide and UI promise', () => {
    expect(() => formatXml('<a>\n<b>\n</a>')).toThrow(/line 3/i);
    expect(() => formatXml('<a>\n<b>x</b>')).toThrow(/Unclosed tag: "<a>".*line 1/i);
    expect(() => formatXml('<a>\n</b>')).toThrow(/line 2/i);
  });
  it('a DOCTYPE with an internal subset formats', () => {
    const { formatted } = formatXml('<!DOCTYPE root [ <!ENTITY x "y"> ]><root>&x;</root>');
    expect(formatted).toContain('<!DOCTYPE root [ <!ENTITY x "y"> ]>');
    expect(formatted).toContain('<root>&x;</root>');
  });
  it('bare & and duplicate attributes are reported, valid entities pass', () => {
    expect(() => formatXml('<a>fish & chips</a>')).toThrow(/&amp;/);
    expect(() => formatXml('<a x="1" x="2"/>')).toThrow(/Duplicate attribute "x"/);
    expect(formatXml('<a>fish &amp; chips &#8212; ok</a>').formatted).toContain('&amp;');
  });
  it('minify also tightens spacing inside tags, never inside quotes', () => {
    expect(minifyXml('<a  b = "1  2"   c="3" >text</a>').minified).toBe('<a b="1  2" c="3">text</a>');
    expect(minifyXml('<a><b/></a>').minified).toBe('<a><b/></a>');
  });
});

describe('depth7 binary-to-text', () => {
  it('accepts Bangla digits, comma separators and one continuous run', () => {
    expect(binaryToText('০১০০১০০০ ০১১০১০০১')).toBe('Hi');
    expect(binaryToText('01001000,01101001')).toBe('Hi');
    expect(binaryToText('0100100001101001')).toBe('Hi');
  });
  it('still rejects bad groups and invalid UTF-8', () => {
    expect(binaryToText('0100100')).toBeNull();
    expect(binaryToText('010010000110100')).toBeNull();
    expect(binaryToText('11111111')).toBeNull();
  });
});

describe('depth7 morse', () => {
  it('Bangla digits encode as their Latin digit', () => {
    expect(textToMorse('১২৩')).toBe('.---- ..--- ...--');
    expect(textToMorse('SOS ১')).toBe('... --- ... / .----');
  });
  it('unsupported characters are an honest null, not silently dropped', () => {
    expect(textToMorse('A#B')).toBeNull();
    expect(textToMorse('ঢাকা')).toBeNull();
    expect(textToMorse('HI\nYOU')).toBe('.... .. / -.-- --- ..-');
  });
  it('underscore decodes as a dash', () => {
    expect(morseToText('... ___ ...')).toBe('SOS');
  });
});

describe('depth7 caesar cipher', () => {
  it('text with no English letters is an honest bn+en error', () => {
    const r = caesarCipherEncoderSpec.compute({ text: 'ঢাকা ১২৩', shift: 3, mode: 'encode' });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.bn).toContain('ইংরেজি');
      expect(r.error.en).toMatch(/English letter/);
    }
  });
  it('mixed text still shifts only the English letters', () => {
    const r = caesarCipherEncoderSpec.compute({ text: 'ঢাকা Hello', shift: 3, mode: 'encode' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('ঢাকা Khoor');
  });
});
