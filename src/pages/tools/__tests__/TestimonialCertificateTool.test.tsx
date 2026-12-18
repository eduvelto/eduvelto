// Eduvelto — TestimonialCertificateTool print regression (18 Dec 2026).
//
// QA (phase2-final-qa-2026-12-18) found print produced 8 pages with
// the certificate repeated on each: the print CSS used
// visibility:hidden (page height stays ~10,374px) + position:fixed
// (fixed boxes repeat on every printed page). The fix display:none's
// everything that is not the certificate or an ancestor of it, so
// the printed height collapses to one A4-landscape certificate.
// renderToString in plain node proves the shipped <style> carries
// the fixed rules and none of the defective ones; the 1-page result
// itself is verified by Chromium print-to-PDF (see commit message).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(lang: string): Promise<string> {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.com', search: '', href: 'https://eduvelto.com/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    },
    history: { replaceState: () => {} },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    addEventListener: () => {},
    removeEventListener: () => {},
    innerWidth: 390,
    innerHeight: 844,
    navigator: { userAgent: 'node', language: 'en', onLine: true },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '', style: {}, classList: { add: () => {}, remove: () => {} } },
    body: { style: {} },
    createElement: () => ({ style: {}, getContext: () => null }),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  try {
    const [{ TestimonialCertificateTool }, ctx] = await Promise.all([
      import('../TestimonialCertificateTool'),
      import('../../../i18n/LanguageContext'),
    ]);
    return renderToString(
      React.createElement(ctx.LanguageProvider, null, React.createElement(TestimonialCertificateTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('TestimonialCertificateTool print CSS (1-page regression)', () => {
  it('renders the certificate preview node the print rules target', async () => {
    const html = await renderTool('bn');
    expect(html).toContain('id="testimonial-cert-print"');
    expect(html).toContain('id="tc-studentName"');
    expect(html).toContain('প্রত্যয়নপত্র');
  });

  it('print CSS collapses the page to the certificate only', async () => {
    const html = await renderTool('bn');
    // One A4 landscape page, no margins.
    expect(html).toContain('@page { size: A4 landscape; margin: 0; }');
    // Non-certificate content is removed from layout (not merely
    // hidden), so printed height = certificate height = 1 page.
    expect(html).toContain(
      'body *:not(:has(#testimonial-cert-print)):not(#testimonial-cert-print):not(#testimonial-cert-print *) { display: none !important; }',
    );
    // Shell ancestors cannot offset/shrink/push it to a second page.
    expect(html).toContain('body *:has(#testimonial-cert-print)');
    expect(html).toContain('min-height: 0 !important');
    // Certificate itself is static (never repeats per page) and
    // cannot split across pages.
    expect(html).toContain('#testimonial-cert-print { position: static !important;');
    expect(html).toContain('break-inside: avoid !important');
    expect(html).toContain('page-break-inside: avoid !important');
  });

  it('none of the defective 8-page rules remain', async () => {
    const html = await renderTool('en');
    expect(html).not.toContain('visibility: hidden');
    expect(html).not.toContain('visibility: visible');
    expect(html).not.toContain('position: fixed');
  });
});
