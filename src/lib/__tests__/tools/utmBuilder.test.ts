// Eduvelto — UTM Builder engine tests (Social batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import { buildUtmUrl, normalizeUtmValue } from '../../tools/utmBuilder';

describe('normalizeUtmValue', () => {
  it('lowercases and turns spaces into underscores', () => {
    expect(normalizeUtmValue('Email Newsletter')).toBe('email_newsletter');
    expect(normalizeUtmValue('  Summer Sale 2026 ')).toBe('summer_sale_2026');
  });

  it('collapses repeated underscores and dashes', () => {
    expect(normalizeUtmValue('a  b--c')).toBe('a_b_c');
    expect(normalizeUtmValue('__lead__')).toBe('lead');
  });
});

describe('buildUtmUrl', () => {
  it('adds all five tags to a plain link', () => {
    const r = buildUtmUrl({
      url: 'https://example.com/offer',
      source: 'newsletter',
      medium: 'email',
      campaign: 'summer-sale',
      term: 'shoes',
      content: 'top-link',
    });
    expect(r.url).toBe(
      'https://example.com/offer?utm_source=newsletter&utm_medium=email&utm_campaign=summer_sale&utm_term=shoes&utm_content=top_link',
    );
    expect(r.error).toBeUndefined();
  });

  it('omits empty optional fields', () => {
    const r = buildUtmUrl({ url: 'https://example.com/', source: 'facebook', medium: 'social', campaign: 'launch' });
    expect(r.url).toBe('https://example.com/?utm_source=facebook&utm_medium=social&utm_campaign=launch');
  });

  it('replaces existing utm tags and keeps other parameters and the fragment', () => {
    const r = buildUtmUrl({
      url: 'https://example.com/product?id=42&utm_source=old&utm_medium=old#details',
      source: 'newsletter',
      medium: 'email',
      campaign: 'winter',
    });
    expect(r.url).toBe('https://example.com/product?id=42&utm_source=newsletter&utm_medium=email&utm_campaign=winter#details');
  });

  it('normalises values by default', () => {
    const r = buildUtmUrl({
      url: 'https://example.com/',
      source: 'Email Newsletter',
      medium: 'Email',
      campaign: 'Summer Sale',
    });
    expect(r.url).toBe('https://example.com/?utm_source=email_newsletter&utm_medium=email&utm_campaign=summer_sale');
  });

  it('keeps the typed case when normalisation is off', () => {
    const r = buildUtmUrl(
      { url: 'https://example.com/', source: 'Email', medium: '', campaign: '' },
      false,
    );
    expect(r.url).toBe('https://example.com/?utm_source=Email');
  });

  it('reads a bare address as https', () => {
    const r = buildUtmUrl({ url: 'example.com/offer', source: 'x', medium: '', campaign: '' });
    expect(r.url).toBe('https://example.com/offer?utm_source=x');
  });

  it('requires a link and a source', () => {
    expect(buildUtmUrl({ url: '', source: 'x', medium: '', campaign: '' })).toEqual({
      url: null,
      error: 'url-required',
    });
    expect(buildUtmUrl({ url: 'https://example.com/', source: '  ', medium: '', campaign: '' })).toEqual({
      url: null,
      error: 'source-required',
    });
  });

  it('rejects an unparseable link', () => {
    const r = buildUtmUrl({ url: 'not a link at all', source: 'x', medium: '', campaign: '' });
    expect(r.url).toBeNull();
    expect(r.error).toBe('url-invalid');
  });

  it('rejects non-web schemes and bare words (13 Dec 2026 QA)', () => {
    for (const url of ['javascript:alert(1)', 'data:text/html,hi', 'mailto:a@b.com', 'ftp://example.com/f', 'hello', 'https://', 'example.com/path with space']) {
      const r = buildUtmUrl({ url, source: 'x', medium: '', campaign: '' });
      expect(r.url, url).toBeNull();
      expect(r.error, url).toBe('url-invalid');
    }
  });

  it('accepts host:port without a scheme and localhost', () => {
    expect(buildUtmUrl({ url: 'example.com:8080/offer', source: 'x', medium: '', campaign: '' }).url).toBe(
      'https://example.com:8080/offer?utm_source=x',
    );
    expect(buildUtmUrl({ url: 'http://localhost:5173/', source: 'x', medium: '', campaign: '' }).url).toBe(
      'http://localhost:5173/?utm_source=x',
    );
  });
});
