/** @vitest-environment jsdom */
// Depth-6 slice B: duplicate-line-remover, text-sorter, color-converter,
// markdown-to-html, html-to-markdown, remove-extra-spaces, find-and-replace,
// prefix-suffix-adder. Each case failed on the pre-depth6 engine.
import { describe, it, expect } from 'vitest';
import { dedupeLines, removeExtraSpaces, findAndReplace, sortTextLines } from '../../tools/textUtils';
import { convertColor } from '../../tools/colorConverter';
import { markdownToHtml, htmlToMarkdown } from '../../tools/docConverters';
import { addPrefixSuffix } from '../../tools/textTools';

describe('depth6 duplicate lines', () => {
  it('CRLF/CR/trailing newline make no phantom blank line', () => {
    expect(dedupeLines('a\r\nb\r\na\r\n')).toEqual({ result: 'a\nb', originalCount: 3, uniqueCount: 2, removed: 1 });
    expect(dedupeLines('a\rb\ra').result).toBe('a\nb');
    expect(dedupeLines('a\nb\n').originalCount).toBe(2);
    // A real blank line before the final terminator still counts.
    expect(dedupeLines('a\n\n').result).toBe('a\n');
  });
  it('NFC and NFD spellings of one line are duplicates', () => {
    expect(dedupeLines('é\ne\u0301').uniqueCount).toBe(1);
  });
  it('blank lines can be removed on request; sort uses Bangla collation', () => {
    expect(dedupeLines('a\n\n\nb', { removeBlankLines: true }).result).toBe('a\nb');
    expect(dedupeLines('আ\nঅ\nক', { sort: true }).result).toBe('অ\nআ\nক');
  });
});

describe('depth6 text sorter', () => {
  it('CRLF lines carry no stray carriage return; empty text is zero lines', () => {
    expect(sortTextLines('b\r\na\r\nc', { mode: 'az' }).lines).toEqual(['a', 'b', 'c']);
    expect(sortTextLines('', { mode: 'az' })).toMatchObject({ lines: [], totalLines: 0 });
    expect(sortTextLines('b\na\n', { mode: 'az' }).totalLines).toBe(2);
  });
  it('numeric mode reads Bangla digits, commas and leading numbers; blanks are not zero', () => {
    expect(sortTextLines('১০\n২\n১', { mode: 'numeric' }).lines).toEqual(['১', '২', '১০']);
    expect(sortTextLines('10a\n2a\n1a', { mode: 'numeric' }).lines).toEqual(['1a', '2a', '10a']);
    expect(sortTextLines('1,000\n999\n2.5', { mode: 'numeric' }).lines).toEqual(['2.5', '999', '1,000']);
    expect(sortTextLines('\n5\n-3\n0', { mode: 'numeric', blanks: 'keep' }).lines).toEqual(['-3', '0', '5', '']);
  });
  it('length mode counts graphemes, not UTF-16 units', () => {
    // ক্ষ = 1 grapheme, a = 1, ab = 2, 😀😀 = 2.
    expect(sortTextLines('ab\nক্ষ\na', { mode: 'length' }).lines[2]).toBe('ab');
    expect(sortTextLines('😀😀\nabc', { mode: 'length' }).lines).toEqual(['😀😀', 'abc']);
  });
  it('blank lines are not counted as duplicates', () => {
    const r = sortTextLines('a\n\na\n', { mode: 'az', dedupe: 'first', blanks: 'keep' });
    expect(r.duplicateOccurrences).toBe(1);
    expect(r.duplicateGroups).toBe(1);
  });
});

describe('depth6 remove extra spaces', () => {
  it('collapses NBSP and other Unicode spaces; CR line breaks split', () => {
    expect(removeExtraSpaces('a\u00A0\u00A0b\u2003c')).toBe('a b c');
    expect(removeExtraSpaces('a  b\rc   d')).toBe('a b\nc d');
    expect(removeExtraSpaces('a  b\r\nc   d')).toBe('a b\nc d');
  });
});

describe('depth6 find and replace', () => {
  it('whole-word still applies in regex mode', () => {
    expect(findAndReplace('cat scatter cat', 'cat', 'dog', { wholeWord: true, useRegex: true }))
      .toEqual({ result: 'dog scatter dog', count: 2 });
  });
});

describe('depth6 color converter', () => {
  it('accepts modern CSS rgb/hsl syntax, percentages and alpha', () => {
    expect(convertColor('rgb(255 0 0)')?.hex).toBe('#ff0000');
    expect(convertColor('rgb(100%, 0%, 0%)')?.hex).toBe('#ff0000');
    expect(convertColor('hsl(0 100% 50%)')?.hex).toBe('#ff0000');
    expect(convertColor('rgba(255, 0, 0, 0.5)')?.alpha).toBe(0.5);
    expect(convertColor('rgb(255 0 0 / 50%)')?.alpha).toBe(0.5);
  });
  it('accepts 4/8-digit hex with alpha and cmyk() input', () => {
    expect(convertColor('#f008')).toMatchObject({ hex: '#ff0000', alpha: 0.53 });
    expect(convertColor('#ff000080')?.alpha).toBe(0.5);
    expect(convertColor('cmyk(0%, 100%, 100%, 0%)')?.hex).toBe('#ff0000');
  });
  it('accepts Bangla digits; still rejects out-of-range values', () => {
    expect(convertColor('rgb(২৫৫, ০, ০)')?.hex).toBe('#ff0000');
    expect(convertColor('rgb(300, 0, 0)')).toBeNull();
    expect(convertColor('hsl(0, 150%, 50%)')).toBeNull();
    expect(convertColor('rgba(255, 0, 0, 2)')).toBeNull();
  });
  it('guide example recomputed from the engine', () => {
    const c = convertColor('#3B82F6');
    expect(c?.rgb).toEqual({ r: 59, g: 130, b: 246 });
    expect(c?.hsl).toEqual({ h: 217, s: 91.2, l: 59.8 });
    expect(c?.cmyk).toEqual({ c: 76, m: 47, y: 0, k: 4 });
  });
});

describe('depth6 markdown to html', () => {
  it('inline images, relative/mailto links and link titles', () => {
    expect(markdownToHtml('![alt](https://e.com/i.png) inline').html)
      .toContain('<img src="https://e.com/i.png" alt="alt"> inline');
    expect(markdownToHtml('[x](/tools) and [mail](mailto:a@b.com)').html)
      .toContain('<a href="/tools"');
    expect(markdownToHtml('[x](/tools) and [mail](mailto:a@b.com)').html).toContain('href="mailto:a@b.com"');
    expect(markdownToHtml('[x](https://e.com "Title")').html).toContain('title="Title"');
    expect(markdownToHtml('[x](javascript:alert(1))').html).not.toContain('<a ');
  });
  it('nested emphasis, escaped markers, + lists, grouped quotes, closing hashes', () => {
    expect(markdownToHtml('**bold *nested* end**').html).toBe('<p><strong>bold <em>nested</em> end</strong></p>');
    expect(markdownToHtml('\\*not italic\\*').html).toBe('<p>*not italic*</p>');
    expect(markdownToHtml('+ one\n+ two').html).toBe('<ul><li>one</li><li>two</li></ul>');
    expect(markdownToHtml('> quote\n> more').html).toBe('<blockquote>quote<br>more</blockquote>');
    expect(markdownToHtml('# Title #').html).toBe('<h1>Title</h1>');
  });
  it('nested list items stay inside the list', () => {
    const html = markdownToHtml('- a\n  - nested\n- b').html;
    expect(html).toContain('<li>a<ul><li>nested</li></ul></li>');
    expect(html).not.toContain('<p>');
  });
});

describe('depth6 html to markdown', () => {
  it('keeps content inside div/section containers', () => {
    expect(htmlToMarkdown('<div><p>one</p><section><p>two</p></section></div>').markdown).toBe('one\n\ntwo');
  });
  it('inline image, line break and safe links; javascript: links dropped to text', () => {
    expect(htmlToMarkdown('<p>a <img src="/i.png" alt="pic"> b<br>c</p>').markdown).toBe('a ![pic](/i.png) b  \nc');
    expect(htmlToMarkdown('<p><a href="/tools">Tools</a></p>').markdown).toBe('[Tools](/tools)');
    expect(htmlToMarkdown('<p><a href="javascript:alert(1)">x</a></p>').markdown).toBe('x');
  });
  it('nested lists indent instead of duplicating', () => {
    expect(htmlToMarkdown('<ul><li>a<ul><li>nested</li></ul></li><li>b</li></ul>').markdown)
      .toBe('- a\n  - nested\n- b');
  });
  it('tables become Markdown tables', () => {
    expect(htmlToMarkdown('<table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>x|y</td></tr></table>').markdown)
      .toBe('| A | B |\n| --- | --- |\n| 1 | x\\|y |');
  });
});

describe('depth6 prefix/suffix', () => {
  it('CRLF and trailing newline make no phantom line; blank lines can be skipped', () => {
    expect(addPrefixSuffix('a\r\nb\r\n', '- ', ';')).toBe('- a;\n- b;');
    expect(addPrefixSuffix('a\nb\n', '- ', '')).toBe('- a\n- b');
    expect(addPrefixSuffix('a\n\nb', '- ', '', { skipBlankLines: true })).toBe('- a\n\n- b');
  });
});
