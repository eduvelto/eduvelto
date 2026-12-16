// Eduvelto — CookieConsentBanner + EditorialBadge tests (28 Nov 2026).
//
// Renders with renderToString in plain node (same pattern as
// ShareButton.test.tsx). The banner's visibility logic runs in an
// effect (LocalStorage read after mount), so the server render is
// null by design — that is pinned here, because the prerendered
// HTML must never carry the banner. The show-after-mount / hide-
// after-Accept behaviour is verified live (Playwright), not here.
// The badge's exact owner-ordered wording is pinned in both
// languages.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import CookieConsentBanner, { COOKIE_CONSENT_KEY } from '../CookieConsentBanner';
import { EditorialReviewBadge, EDITORIAL_REVIEW_BADGE_BN, EDITORIAL_REVIEW_BADGE_EN } from '../EditorialBadge';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

describe('CookieConsentBanner', () => {
  it('uses the agreed LocalStorage key', () => {
    expect(COOKIE_CONSENT_KEY).toBe('eduvelto-cookie-consent');
  });

  it('renders nothing on the server (no banner in prerendered HTML)', () => {
    // The LocalStorage check runs in an effect after mount, so the
    // first render — the one prerender captures — is empty.
    expect(renderToString(<CookieConsentBanner />)).toBe('');
  });
});

describe('EditorialReviewBadge (verified badge removed 16 Dec 2026)', () => {
  it('carries only the honest draft wording, no verification label or byline', () => {
    expect(EDITORIAL_REVIEW_BADGE_BN).toBe('খসড়া পাঠ — শিক্ষক যাচাইয়ের অপেক্ষায়');
    expect(EDITORIAL_REVIEW_BADGE_EN).toBe('Draft lesson — awaiting teacher review');
  });

  it('renders the Bangla text when lang is bn', () => {
    mockLangState.lang = 'bn';
    const html = renderToString(<EditorialReviewBadge />);
    expect(html).toContain('খসড়া পাঠ — শিক্ষক যাচাইয়ের অপেক্ষায়');
    expect(html).not.toContain('যাচাইকৃত');
  });

  it('renders the English text when lang is en', () => {
    mockLangState.lang = 'en';
    const html = renderToString(<EditorialReviewBadge />);
    expect(html).toContain('Draft lesson — awaiting teacher review');
    expect(html).not.toContain('Verified');
  });
});
