// Depth11 slice C probes: text/developer/data edge cases (17 Dec 2026).
import { describe, expect, it } from 'vitest';
import { extractEmails } from '../../tools/extractEmails';
import { extractUrls } from '../../tools/extractUrls';
import { extractNumbers } from '../../tools/extractNumbers';
import { extractCsvColumns } from '../../tools/csvColumnExtractor';
import { removeDuplicateCsvRows } from '../../tools/csvRemoveDuplicates';
import { parseUrl, urlPartsToCsv } from '../../tools/urlParser';
import { buildUtmUrl } from '../../tools/utmBuilder';
import { addInstagramLineBreaks } from '../../tools/instagramLineBreaks';

describe('depth11C extractEmails', () => {
  it('keeps an apostrophe in the local part instead of returning a different mailbox', () => {
    expect(extractEmails("mail o'brien@example.com today").items).toEqual(["o'brien@example.com"]);
  });
  it('salvages a quoted address but still drops a leading-dot one', () => {
    expect(extractEmails("mail 'ana@example.com' or .bob@example.com").items).toEqual(['ana@example.com']);
  });
});

describe('depth11C extractUrls', () => {
  it('trims Bangla danda and curly closing quote from the tail', () => {
    expect(extractUrls('দেখুন https://example.com/page। আর “https://example.com/a”').items).toEqual([
      'https://example.com/page',
      'https://example.com/a',
    ]);
  });
  it('dedupes scheme/host case variants but keeps path case distinct', () => {
    const r = extractUrls('HTTPS://Example.COM/Path https://example.com/Path https://example.com/path');
    expect(r.items).toEqual(['HTTPS://Example.COM/Path', 'https://example.com/path']);
    expect(r.duplicatesRemoved).toBe(1);
  });
});

describe('depth11C extractNumbers', () => {
  it('does not split a version/IP/date into fragment numbers', () => {
    expect(extractNumbers('version 1.2.3 at 192.168.0.1 on 17.12.2026').items).toEqual([]);
  });
  it('dedupes numerically equal spellings', () => {
    const r = extractNumbers('1 and 1.0 and 01 and +1 and 1e0 and 2', { dedupe: true });
    expect(r.items).toEqual(['1', '2']);
    expect(r.duplicatesRemoved).toBe(4);
  });
  it('sorts huge exponents without NaN comparator', () => {
    expect(extractNumbers('2e999 and 1e999 and 5', { sortByValue: true }).items).toEqual(['5', '1e999', '2e999']);
  });
});

describe('depth11C csvColumnExtractor', () => {
  it('accepts Bangla-digit column numbers', () => {
    const r = extractCsvColumns('name,email,phone\nAna,a@x.com,555', '২, ১');
    expect(r.picked).toEqual(['email', 'name']);
  });
  it('accepts a quoted header name containing a comma', () => {
    const r = extractCsvColumns('"Last, First",age\n"Ana, A",31', '"Last, First"');
    expect(r.picked).toEqual(['Last, First']);
    expect(r.csv).toContain('"Ana, A"');
  });
});

describe('depth11C csvRemoveDuplicates', () => {
  it('never collapses rows whose compared column is blank', () => {
    const csv = 'name,email\nAna,\nBen,\nAna,a@x.com\nCid,a@x.com';
    const r = removeDuplicateCsvRows(csv, { mode: 'column', column: 'email' });
    expect(r.kept).toBe(3);
    expect(r.removed).toBe(1);
  });
  it('accepts a Bangla-digit column number', () => {
    const r = removeDuplicateCsvRows('name,email\nAna,a@x.com\nBen,a@x.com', { mode: 'column', column: '২' });
    expect(r.removed).toBe(1);
  });
  it('ignoreSpaces collapses internal runs and NBSP', () => {
    const csv = 'name\nAna  Rahman\nAna\u00a0Rahman';
    const r = removeDuplicateCsvRows(csv, { ignoreSpaces: true });
    expect(r.removed).toBe(1);
  });
  it('treats a trailing empty cell as the same row and drops a repeated header line', () => {
    const csv = 'name,email\nAna,a@x.com\nAna,a@x.com,\nname,email';
    const r = removeDuplicateCsvRows(csv);
    expect(r.kept).toBe(1);
    expect(r.removed).toBe(2);
  });
});

describe('depth11C urlParser', () => {
  it('rejects tab/newline-smuggled hosts instead of silently rewriting them', () => {
    expect(parseUrl('https://exa\tmple.com/')).toBeNull();
    expect(parseUrl('https://example.com/a b')).toBeNull();
  });
  it('guards CSV formula cells hidden behind leading space/tab/pipe', () => {
    const parts = parseUrl('https://example.com/?q=%09%3Dcmd&r=%7Ccalc');
    expect(parts).not.toBeNull();
    const csv = urlPartsToCsv(parts!);
    expect(csv).toContain("'\\t=cmd".replace('\\t', '\t'));
    expect(csv).toContain("'|calc");
  });
});

describe('depth11C utmBuilder', () => {
  it('strips embedded credentials from the shareable tagged link', () => {
    const r = buildUtmUrl({ url: 'https://user:secret@example.com/offer', source: 'fb', medium: 'post', campaign: 'x' });
    expect(r.url).not.toContain('secret');
    expect(r.url).not.toContain('user');
    expect(r.url).toContain('utm_source=fb');
  });
  it('replaces case-variant existing utm tags instead of duplicating them', () => {
    const r = buildUtmUrl({ url: 'https://example.com/?UTM_SOURCE=old&id=42', source: 'new', medium: '', campaign: '' });
    expect(r.url).toContain('utm_source=new');
    expect(r.url?.toLowerCase()).not.toContain('utm_source=old');
    expect(r.url).toContain('id=42');
  });
});

describe('depth11C instagramLineBreaks', () => {
  it('trims leading/trailing blank lines instead of filling them', () => {
    const r = addInstagramLineBreaks('\n\nHello\n\nWorld\n\n');
    expect(r.output).toBe('Hello\n\u2800\nWorld');
    expect(r.blankLines).toBe(1);
  });
  it('treats NBSP/ZWSP-only lines as blank and re-fills old filler lines', () => {
    const r = addInstagramLineBreaks('A\n\u00a0\nB\n\u200b\nC\n.\nD', 'fullstop');
    expect(r.output).toBe('A\n.\nB\n.\nC\n.\nD');
    expect(r.blankLines).toBe(3);
  });
  it('flags captions over the 2200-character limit', () => {
    expect(addInstagramLineBreaks('a'.repeat(2201)).overLimit).toBe(true);
    expect(addInstagramLineBreaks('hello').overLimit).toBe(false);
  });
});
