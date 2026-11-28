// Eduvelto — guide review badge tests (29 Nov 2026, fix batch).
//
// Guides whose metadata records review-needed passages
// (needsReview — GST + DU admission) must NOT carry the
// unconditional "verified" editorial badge their meta contradicts:
// they carry the honest under-review badge instead. Verified
// guides keep the verified badge.
//
// renderToString in plain node (no jsdom — the repo has none), same
// pattern as aliasHubEditorialBadge.test.tsx: window/document are
// faked per render, modules are reset, and the real
// LanguageProvider + page are dynamically imported so they share
// one fresh module graph.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));
import {
  EDITORIAL_BADGE_BN,
  EDITORIAL_BADGE_EN,
  EDITORIAL_REVIEW_BADGE_BN,
  EDITORIAL_REVIEW_BADGE_EN,
} from '../../components/EditorialBadge';

function setupWindow(lang: 'bn' | 'en') {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/', hostname: 'eduvelto.com' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => undefined },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
    title: 'Eduvelto',
  };
}

async function renderGuide(guide: string, lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Page } = await import('../PublicGuidePage');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(Page, { guide }),
      ),
    ),
  );
}

describe('guides with needsReview carry the under-review badge, not the verified one (29 Nov 2026)', () => {
  const reviewGuides = ['gst-admission-preparation', 'du-admission-preparation'];
  for (const guide of reviewGuides) {
    it(`${guide} shows the review badge in Bangla`, async () => {
      const html = await renderGuide(guide, 'bn');
      expect(html).toContain(EDITORIAL_REVIEW_BADGE_BN);
      expect(html).toContain('খসড়া পাঠ');
      expect(html).toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
      expect(html).not.toContain(EDITORIAL_BADGE_BN);
      expect(html).not.toContain('যাচাইকৃত');
    });

    it(`${guide} shows the review badge in English`, async () => {
      const html = await renderGuide(guide, 'en');
      expect(html).toContain(EDITORIAL_REVIEW_BADGE_EN.replace('&', '&amp;'));
      expect(html).toContain('awaiting teacher review');
      expect(html).not.toContain(EDITORIAL_BADGE_EN.replace('&', '&amp;'));
      expect(html).not.toContain('Verified: Eduvelto Education');
    });
  }
});

describe('verified guides keep the verified badge (29 Nov 2026)', () => {
  const verifiedGuides = ['nctb-books-study-method', 'pdf-compress-guide'];
  for (const guide of verifiedGuides) {
    it(`${guide} shows the verified badge in Bangla`, async () => {
      const html = await renderGuide(guide, 'bn');
      expect(html).toContain(EDITORIAL_BADGE_BN);
      expect(html).not.toContain(EDITORIAL_REVIEW_BADGE_BN);
      expect(html).not.toContain('খসড়া পাঠ');
    });

    it(`${guide} shows the verified badge in English`, async () => {
      const html = await renderGuide(guide, 'en');
      expect(html).toContain(EDITORIAL_BADGE_EN.replace('&', '&amp;'));
      expect(html).not.toContain(EDITORIAL_REVIEW_BADGE_EN.replace('&', '&amp;'));
      expect(html).not.toContain('awaiting teacher review');
    });
  }
});
