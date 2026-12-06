// Eduvelto — GuidesHubPage PDF section (6 Dec 2026, guides-hub item).
//
// The hub lists the seven PDF guides under their own "পিডিএফ গাইড"
// heading, before the general tool guides — the Bangla PDF guide
// hub's first section. Renders with renderToString in plain node
// (no jsdom), the same pattern as toolGuideRender.test.tsx.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import GuidesHubPage from '../GuidesHubPage';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderHub(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/guides`}>
      <Routes>
        <Route path="/:lang/guides" element={<GuidesHubPage />} />
      </Routes>
    </StaticRouter>,
  );
}

describe('GuidesHubPage PDF section', () => {
  it('lists the seven PDF guides under a PDF heading (bn)', () => {
    const html = renderHub('bn');
    expect(html).toContain('পিডিএফ গাইড');
    expect(html).toContain('নিরাপদে PDF ব্যবহারের নিয়ম');
    expect(html).toContain('PDF ফাইল ছোট করার নিয়ম');
    expect(html).toContain('PDF ফাইল একত্র করার নিয়ম');
    expect(html).toContain('PDF ভাগ করার নিয়ম');
    expect(html).toContain('PDF থেকে Word করার নিয়ম');
    expect(html).toContain('ছবি থেকে PDF বানানোর নিয়ম');
    expect(html).toContain('PDF-এর পাতা JPG করার নিয়ম');
    // PDF section comes before the general tool-guides section.
    expect(html.indexOf('পিডিএফ গাইড')).toBeLessThan(html.indexOf('টুল ব্যবহারের গাইড'));
  });

  it('lists the seven PDF guides under a PDF heading (en)', () => {
    const html = renderHub('en');
    expect(html).toContain('PDF Guides');
    expect(html).toContain('Safe PDF Usage Rules');
    expect(html).toContain('How to Compress a PDF File');
    expect(html).toContain('How to Merge PDF Files');
    expect(html).toContain('How to Split a PDF File');
    expect(html).toContain('How to Convert PDF to Word');
    expect(html).toContain('How to Turn Images into a PDF');
    expect(html).toContain('How to Convert PDF Pages to JPG');
    expect(html.indexOf('PDF Guides')).toBeLessThan(html.indexOf('Tool Guides'));
  });

  it('intro mentions the PDF guides (bn)', () => {
    const html = renderHub('bn');
    expect(html).toContain('PDF ফাইল নিয়ে কাজের ধাপে ধাপে গাইড');
  });
});
