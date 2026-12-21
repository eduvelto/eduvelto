// Eduvelto — legal pages + Footer links tests (Phase 2, 25 Nov 2026).
//
// renderToString runs in plain node (no jsdom — the repo has none),
// following the LanguageContext.test.tsx pattern: useAuth is mocked
// (logged out), the window is faked per language (the /:lang path
// segment drives the provider), and modules are re-imported per
// scenario so the provider reads the fresh fake window. Effects do
// not run under renderToString, so this proves the FIRST paint —
// the copy a crawler and a first visitor see.
//
// The consumer and the provider must come from the SAME module
// instance, so every render re-imports LanguageContext AND the
// component after vi.resetModules().

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { SITE_URL, resolveRouteSeo } from '../seo';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

type Lang = 'bn' | 'en';

function setupWindow(lang: Lang) {
  (globalThis as unknown as { window: unknown }).window = {
    location: { pathname: `/${lang}`, search: '', href: `https://eduvelto.com/${lang}` },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

afterEach(() => {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { document?: unknown }).document;
});

async function renderComponent(lang: Lang, modulePath: string): Promise<string> {
  setupWindow(lang);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const mod = await import(modulePath);
  const Comp = mod.default as React.ComponentType;
  return renderToString(
    React.createElement(
      HelmetProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}`] },
        React.createElement(LanguageProvider, null, React.createElement(Comp)),
      ),
    ),
  );
}

const LEGAL_PATHS = ['/about', '/contact', '/privacy-policy', '/terms'] as const;

describe('legal pages — SEO (both languages)', () => {
  it.each(LEGAL_PATHS)('%s resolves, indexable, with the lang-prefixed canonical', (path) => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(path, lang);
      expect(seo, `no SEO for ${path} (${lang})`).not.toBeNull();
      expect(seo!.robots, `${path} (${lang}) robots`).toBeUndefined();
      expect(seo!.canonical).toBe(`${SITE_URL}/${lang}${path}`);
      expect(seo!.title.length, `${path} (${lang}) title`).toBeGreaterThan(10);
      expect(seo!.description.length, `${path} (${lang}) description`).toBeGreaterThan(40);
    }
  });
});

describe('legal pages — rendered copy (both languages)', () => {
  it('Privacy Policy discloses the DoubleClick DART cookie', async () => {
    const bn = await renderComponent('bn', '../../pages/PrivacyPage');
    expect(bn).toContain('DoubleClick DART কুকি');
    const en = await renderComponent('en', '../../pages/PrivacyPage');
    expect(en).toContain('DoubleClick DART cookie');
  });

  it('Privacy + Contact use the real contact email, never the invented support@ address', async () => {
    for (const page of ['PrivacyPage', 'ContactPage'] as const) {
      for (const lang of ['bn', 'en'] as const) {
        const html = await renderComponent(lang, `../../pages/${page}`);
        expect(html, `${page} (${lang})`).toContain('ahmmizan23@gmail.com');
        expect(html, `${page} (${lang})`).not.toContain('support@eduvelto.com');
      }
    }
  });

  it('Contact email stays plain + mailto in static HTML, wrapped in Cloudflare email_off markers (21 Dec 2026)', async () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = await renderComponent(lang, '../../pages/ContactPage');
      // Prerendered (renderToString) output carries the markers verbatim,
      // so Cloudflare obfuscation leaves the address readable as served.
      expect(html, `Contact (${lang}) email_off`).toContain(
        '<!--email_off--><a href="mailto:ahmmizan23@gmail.com">ahmmizan23@gmail.com</a><!--/email_off-->',
      );
      expect(html, `Contact (${lang}) obfuscated`).not.toContain('/cdn-cgi/l/email-protection');
      expect(html, `Contact (${lang}) terms refund link`).toContain(`href="/${lang}/terms#paid-refunds"`);
    }
  });

  it('Terms states paid Pro + refund/download-failure remedy honestly, bn + en (21 Dec 2026)', async () => {
    const bn = await renderComponent('bn', '../../pages/TermsPage');
    expect(bn).toContain('২. পেইড পণ্য, Pro ও ফেরত (রিফান্ড)');
    expect(bn).toContain('id="paid-refunds"');
    expect(bn).toContain('প্রশ্নপত্র জেনারেটরের Pro সুবিধা');
    expect(bn).toContain('Teacher Monthly ৳১৯৯/মাস');
    expect(bn).toContain('href="/bn/pricing"');
    expect(bn).toContain('ডাউনলোড ব্যর্থ হলে');
    expect(bn).toContain('সঠিক ফাইলটি আবার দেওয়া');
    expect(bn).toContain('দ্বৈত (ডুপ্লিকেট) পেমেন্ট');
    expect(bn).toContain('অতিরিক্ত পেমেন্টটি ফেরত দেওয়া হবে');
    expect(bn).toContain('সফলভাবে ডাউনলোড হয়ে');
    expect(bn).toContain('মন বদল');
    expect(bn).toContain('ত্রুটিপূর্ণ/ভুল পণ্যের ক্ষেত্রে');
    expect(bn).toContain('নিজে থেকে টাকা কাটা হয় না');

    const en = await renderComponent('en', '../../pages/TermsPage');
    expect(en).toContain('2. Paid products, Pro &amp; refunds');
    expect(en).toContain('id="paid-refunds"');
    expect(en).toContain('Question Paper Generator Pro features');
    expect(en).toContain('Teacher Monthly ৳199/month');
    expect(en).toContain('href="/en/pricing"');
    expect(en).toContain('If a download fails');
    expect(en).toContain('provide the correct file again (a replacement)');
    expect(en).toContain('Duplicate payment');
    expect(en).toContain('the extra payment will be refunded');
    expect(en).toContain('After a successful download');
    expect(en).toContain('no refund is given for a change of mind');
    expect(en).toContain('defective or wrong product');
    expect(en).toContain('nothing is charged automatically');
  });

  it('About names the library without counts (owner no-numbers rule, 1 Dec 2026)', async () => {
    const bn = await renderComponent('bn', '../../pages/AboutPage');
    expect(bn).toContain('ডিজিটাল লাইব্রেরি');
    expect(bn).not.toContain('১৭০টি বই');
    const en = await renderComponent('en', '../../pages/AboutPage');
    expect(en).toContain('digital library');
    expect(en).not.toContain('170 books');
  });

  it('About + Editorial Policy name the AI provider in both languages (20 Dec 2026 AdSense trust)', async () => {
    for (const page of ['AboutPage', 'EditorialPolicyPage'] as const) {
      for (const lang of ['bn', 'en'] as const) {
        const html = await renderComponent(lang, `../../pages/${page}`);
        expect(html, `${page} (${lang}) AI provider`).toContain('Google Gemini');
      }
    }
    const bn = await renderComponent('bn', '../../pages/AboutPage');
    expect(bn).toContain('তৃতীয় পক্ষের AI সেবা Google Gemini');
    const en = await renderComponent('en', '../../pages/AboutPage');
    expect(en).toContain('third-party AI service Google Gemini');
  });

  it('Terms carries the educational disclaimer — no guaranteed results', async () => {
    expect(await renderComponent('bn', '../../pages/TermsPage')).toContain(
      'তথ্যের নির্ভুলতা — কোনো গ্যারান্টি নেই',
    );
    expect(await renderComponent('en', '../../pages/TermsPage')).toContain(
      'Accuracy — no guarantee of results',
    );
  });

  it('Privacy, Terms + About state the paid store honestly — no "payment is never taken" / "100% free" claim (5 Dec 2026, policy build)', async () => {
    for (const page of ['PrivacyPage', 'TermsPage', 'AboutPage'] as const) {
      for (const lang of ['bn', 'en'] as const) {
        const html = await renderComponent(lang, `../../pages/${page}`);
        expect(html, `${page} (${lang})`).not.toContain('payment is never taken');
        expect(html, `${page} (${lang})`).not.toContain('পেমেন্ট নেওয়াই হয় না');
        expect(html, `${page} (${lang})`).not.toContain('100% free');
        expect(html, `${page} (${lang})`).not.toContain('১০০% বিনামূল্যে');
        expect(html, `${page} (${lang})`).not.toContain('no paid tier');
        expect(html, `${page} (${lang})`).not.toContain('কোনো পেইড স্তর নেই');
      }
    }
    // The payment passages name the real flow: bKash/Nagad Send Money + TrxID.
    for (const page of ['PrivacyPage', 'TermsPage'] as const) {
      for (const lang of ['bn', 'en'] as const) {
        const html = await renderComponent(lang, `../../pages/${page}`);
        expect(html, `${page} (${lang})`).toContain('TrxID');
      }
    }
  });
});

describe('Footer links all four legal pages (both languages)', () => {
  it('links /about, /contact, /privacy-policy and /terms with the right labels', async () => {
    const bn = await renderComponent('bn', '../../components/Footer');
    for (const path of LEGAL_PATHS) {
      // Footer links are language-prefixed (LangLink) — /bn/about etc.
      expect(bn, `Footer (bn) missing ${path}`).toContain(`href="/bn${path}"`);
    }
    for (const label of ['আমাদের সম্পর্কে', 'যোগাযোগ', 'গোপনীয়তা নীতি', 'শর্তাবলী']) {
      expect(bn, `Footer (bn) missing label ${label}`).toContain(label);
    }

    const en = await renderComponent('en', '../../components/Footer');
    for (const path of LEGAL_PATHS) {
      expect(en, `Footer (en) missing ${path}`).toContain(`href="/en${path}"`);
    }
    for (const label of ['About', 'Contact', 'Privacy Policy', 'Terms']) {
      expect(en, `Footer (en) missing label ${label}`).toContain(label);
    }
  });
});
