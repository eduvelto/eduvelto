import { describe, expect, it } from 'vitest';
import { langAwareTo } from '../LangLink';
import { legacyRedirectTarget } from '../../lib/langRouting';

describe('langAwareTo (Phase 1 links fix, 15 Dec 2026)', () => {
  it('prefixes bare public targets with the current language', () => {
    expect(langAwareTo('/dictionary', 'en')).toBe('/en/dictionary');
    expect(langAwareTo('/dictionary', 'bn')).toBe('/bn/dictionary');
    expect(langAwareTo('/faq', 'en')).toBe('/en/faq');
    expect(langAwareTo('/opportunities', 'en')).toBe('/en/opportunities');
    expect(langAwareTo('/jobs/bcs?x=1#top', 'en')).toBe('/en/jobs/bcs?x=1#top');
    expect(langAwareTo('/library?type=book', 'en')).toBe('/en/library?type=book');
    expect(langAwareTo('/', 'en')).toBe('/en');
  });
  it('leaves app/auth/admin and already-prefixed targets unchanged', () => {
    expect(langAwareTo('/login', 'en')).toBe('/login');
    expect(langAwareTo('/admin/users', 'en')).toBe('/admin/users');
    expect(langAwareTo('/app/tools', 'en')).toBe('/app/tools');
    expect(langAwareTo('/en/tools/unicode-to-bijoy', 'bn')).toBe('/en/tools/unicode-to-bijoy');
    expect(langAwareTo('https://example.com/x', 'en')).toBe('https://example.com/x');
  });
  it('bare policy/store/dictionary URLs now have a legacy target (were 404 / bn-bounce)', () => {
    expect(legacyRedirectTarget('/faq')).toBe('/en/faq');
    expect(legacyRedirectTarget('/accessibility', 'en')).toBe('/en/accessibility');
    expect(legacyRedirectTarget('/copyright-policy')).toBe('/en/copyright-policy');
    expect(legacyRedirectTarget('/store/medical-last-minute-note')).toBe('/en/store/medical-last-minute-note');
    expect(legacyRedirectTarget('/study', 'bn')).toBe('/bn/study');
    expect(langAwareTo('/study', 'en')).toBe('/en/study');
    expect(legacyRedirectTarget('/dictionary/infection', 'en')).toBe('/en/dictionary/infection');
    expect(legacyRedirectTarget('/login')).toBeNull();
  });
});
