// Eduvelto — Extract Emails logic tests (Text batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { extractEmails } from '../../tools/extractEmails';

describe('extractEmails', () => {
  it('finds addresses in messy text, one per line, in order', () => {
    const r = extractEmails('Mail ana.lopez@example.com or support@eduvelto.com, thanks.');
    expect(r.items).toEqual(['ana.lopez@example.com', 'support@eduvelto.com']);
    expect(r.found).toBe(2);
  });

  it('does not take a sentence-final full stop as part of the address', () => {
    expect(extractEmails('Write to ana@example.com.').items).toEqual(['ana@example.com']);
  });

  it('recognises plus addressing, dots and accented letters', () => {
    expect(extractEmails('a+b@example.com josé@example.com first.last@sub.example.co.uk').items).toEqual([
      'a+b@example.com',
      'josé@example.com',
      'first.last@sub.example.co.uk',
    ]);
  });

  it('removes duplicates ignoring case by default', () => {
    const r = extractEmails('ANA.LOPEZ@example.com and ana.lopez@EXAMPLE.com');
    expect(r.items).toEqual(['ANA.LOPEZ@example.com']);
    expect(r.found).toBe(2);
    expect(r.duplicatesRemoved).toBe(1);
  });

  it('keeps duplicates when dedupe is off', () => {
    const r = extractEmails('a@x.com a@x.com', { dedupe: false });
    expect(r.items).toEqual(['a@x.com', 'a@x.com']);
    expect(r.duplicatesRemoved).toBe(0);
  });

  it('sorts A-Z and Z-A', () => {
    expect(extractEmails('z@x.com a@x.com m@x.com', { sort: 'az' }).items).toEqual([
      'a@x.com',
      'm@x.com',
      'z@x.com',
    ]);
    expect(extractEmails('z@x.com a@x.com m@x.com', { sort: 'za' }).items).toEqual([
      'z@x.com',
      'm@x.com',
      'a@x.com',
    ]);
  });

  it('does not find "name at example dot com" or bare words', () => {
    expect(extractEmails('write to name at example dot com, or just example.com').items).toEqual([]);
  });

  it('finds nothing in empty text', () => {
    expect(extractEmails('')).toEqual({ items: [], found: 0, duplicatesRemoved: 0 });
  });
});
