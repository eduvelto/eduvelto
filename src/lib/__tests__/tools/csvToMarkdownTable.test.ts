// Eduvelto — CSV to Markdown Table tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { csvToMarkdownTable } from '../../tools/csvToMarkdownTable';

describe('csvToMarkdownTable', () => {
  it('builds a padded table with auto alignment (numbers right)', () => {
    const md = csvToMarkdownTable('name,age\nAna,31\nBen,27');
    expect(md).toBe('| name | age |\n| ---- | --: |\n| Ana  |  31 |\n| Ben  |  27 |');
  });
  it('escapes pipes and turns newlines into <br>', () => {
    const md = csvToMarkdownTable('a,b\n"x | y","line1\nline2"');
    expect(md).toContain('x \\| y');
    expect(md).toContain('line1<br>line2');
  });
  it('supports explicit alignment and unpadded output', () => {
    const md = csvToMarkdownTable('a,b\n1,2', { alignment: 'center', pad: false });
    expect(md).toBe('| a | b |\n| :-: | :-: |\n| 1 | 2 |');
  });
  it('titles columns Column N without a header', () => {
    const md = csvToMarkdownTable('1,2\n3,4', { hasHeader: false });
    expect(md.split('\n')[0]).toBe('| Column 1 | Column 2 |');
  });
  it('reads tab-separated spreadsheet paste', () => {
    const md = csvToMarkdownTable('name\tage\nAna\t31');
    expect(md).toContain('Ana');
    expect(md).toContain('31');
  });
  it('throws on empty input', () => {
    expect(() => csvToMarkdownTable('')).toThrow('Empty input');
  });
});
