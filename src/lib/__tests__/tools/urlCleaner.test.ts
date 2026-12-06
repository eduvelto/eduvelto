// Eduvelto — URL Cleaner engine tests (Social batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import { cleanTextWithUrls, cleanUrl } from '../../tools/urlCleaner';

describe('cleanUrl', () => {
  it('removes utm tags and keeps the parameters a page needs', () => {
    const r = cleanUrl('https://example.com/product?id=42&utm_source=newsletter&utm_medium=email#details');
    expect(r.url).toBe('https://example.com/product?id=42#details');
    expect(r.removed).toEqual(['utm_source', 'utm_medium']);
  });

  it('removes fbclid, gclid, msclkid and mc_eid', () => {
    const r = cleanUrl('https://example.com/?fbclid=IwAR0&gclid=abc&msclkid=1&mc_eid=x&q=shoes');
    expect(r.url).toBe('https://example.com/?q=shoes');
    expect(r.removed).toEqual(['fbclid', 'gclid', 'msclkid', 'mc_eid']);
  });

  it('removes any utm_* name, case-insensitively', () => {
    const r = cleanUrl('https://example.com/?UTM_SOURCE=Facebook&utm_custom=1');
    expect(r.url).toBe('https://example.com/');
    expect(r.removed).toEqual(['UTM_SOURCE', 'utm_custom']);
  });

  it('removes HubSpot and Matomo tags', () => {
    const r = cleanUrl('https://example.com/?_hsenc=1&pk_campaign=summer&id=7');
    expect(r.url).toBe('https://example.com/?id=7');
    expect(r.removed).toEqual(['_hsenc', 'pk_campaign']);
  });

  it('removes si only on YouTube', () => {
    const yt = cleanUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123');
    expect(yt.url).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt.removed).toEqual(['si']);
    const other = cleanUrl('https://example.com/?si=abc123&v=1');
    expect(other.url).toBe('https://example.com/?si=abc123&v=1');
    expect(other.removed).toEqual([]);
  });

  it('removes ref only on Amazon', () => {
    const amz = cleanUrl('https://www.amazon.com/dp/B0ABC/?ref_=nav_custrec_signin&tag=x');
    expect(amz.url).toBe('https://www.amazon.com/dp/B0ABC/?tag=x');
    expect(amz.removed).toEqual(['ref_']);
    const other = cleanUrl('https://example.com/?ref=home');
    expect(other.removed).toEqual([]);
  });

  it('removes the X share code s only on X', () => {
    const x = cleanUrl('https://x.com/user/status/123?s=20&t=abc');
    expect(x.url).toBe('https://x.com/user/status/123?t=abc');
    expect(x.removed).toEqual(['s']);
  });

  it('removes TikTok share codes', () => {
    const r = cleanUrl('https://www.tiktok.com/@user/video/123?_t=abc&_r=1&is_from_webapp=1&foo=bar');
    expect(r.url).toBe('https://www.tiktok.com/@user/video/123?foo=bar');
    expect(r.removed).toEqual(['_t', '_r', 'is_from_webapp']);
  });

  it('leaves a clean link unchanged', () => {
    const r = cleanUrl('https://example.com/product?id=42#details');
    expect(r.url).toBe('https://example.com/product?id=42#details');
    expect(r.removed).toEqual([]);
  });

  it('reads a scheme-less link as https and returns it scheme-less', () => {
    const r = cleanUrl('example.com/page?utm_source=x&id=1');
    expect(r.url).toBe('example.com/page?id=1');
    expect(r.removed).toEqual(['utm_source']);
  });

  it('returns unparseable text unchanged', () => {
    const r = cleanUrl('not a link at all');
    expect(r.url).toBe('not a link at all');
    expect(r.removed).toEqual([]);
  });

  it('removes every copy of a repeated tracking parameter', () => {
    const r = cleanUrl('https://example.com/?utm_source=a&utm_source=b&id=1');
    expect(r.url).toBe('https://example.com/?id=1');
    expect(r.removed).toEqual(['utm_source', 'utm_source']);
  });
});

describe('cleanTextWithUrls', () => {
  it('cleans a list, one link per line, and counts removals', () => {
    const r = cleanTextWithUrls(
      'https://example.com/a?utm_source=x&id=1\nhttps://example.com/b?fbclid=y\nhttps://example.com/c',
    );
    expect(r.output).toBe('https://example.com/a?id=1\nhttps://example.com/b\nhttps://example.com/c');
    expect(r.linksFound).toBe(3);
    expect(r.linksCleaned).toBe(2);
    expect(r.paramsRemoved).toBe(2);
  });

  it('cleans links inside a message and keeps the surrounding text', () => {
    const r = cleanTextWithUrls('দেখুন এই লিংকটি: https://example.com/page?utm_medium=social&id=5 — খুব ভালো।');
    expect(r.output).toBe('দেখুন এই লিংকটি: https://example.com/page?id=5 — খুব ভালো।');
    expect(r.linksFound).toBe(1);
    expect(r.linksCleaned).toBe(1);
    expect(r.paramsRemoved).toBe(1);
  });

  it('does not swallow sentence punctuation after a link', () => {
    const r = cleanTextWithUrls('লিংকটি এখানে https://example.com/?utm_source=x।');
    expect(r.output).toBe('লিংকটি এখানে https://example.com/।');
    expect(r.paramsRemoved).toBe(1);
  });

  it('does not expand short links', () => {
    const r = cleanTextWithUrls('https://bit.ly/abc123');
    expect(r.output).toBe('https://bit.ly/abc123');
    expect(r.linksFound).toBe(1);
    expect(r.linksCleaned).toBe(0);
  });

  it('handles text with no links', () => {
    const r = cleanTextWithUrls('কোনো লিংক নেই।');
    expect(r.output).toBe('কোনো লিংক নেই।');
    expect(r.linksFound).toBe(0);
    expect(r.paramsRemoved).toBe(0);
  });
});
