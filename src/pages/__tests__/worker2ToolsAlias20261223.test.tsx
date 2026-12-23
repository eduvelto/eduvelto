// Eduvelto — worker2 tools fix bundle (23 Dec 2026).
//
// The 4 alias tool pages (unit-converter, typing-speed-test,
// cv-builder, cover-letter-builder) rendered standalone hub pages
// and skipped the standard content layer: no Topics/About/FAQ
// sections, no FAQPage schema, almost no related-tool links.
// They now carry TOOL_DETAILS records and ToolsDetailPage renders
// the standard below-the-fold sections under the alias page.
// Also pinned: the 11 bare "<Tool> | Eduvelto" titles from the
// popular-24 audit gained seoTitleBn/En tails (<=60 chars total),
// and the 8 sub-110-char meta descriptions were expanded into
// the 140-160 band (seo.ts suffix included).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import ToolsDetailPage from '../ToolsDetailPage';
import { toolGuideBySlug, toolGuideSectionsBySlug } from '../../lib/toolsGuides';
import { TOOL_DETAILS, toolMetaFull } from '../../lib/toolsMetaDetails';
import { registerToolContent } from '../../lib/toolContentRegistry';
import { toolBySlug } from '../../lib/toolsMeta';
import { relatedToolsFor } from '../../lib/toolSeo';
import { PUBLIC_GUIDE_META } from '../../lib/publicGuideMeta';

registerToolContent({ toolMetaFull, toolGuideBySlug, toolGuideSectionsBySlug });

const mockLangState = vi.hoisted(() => ({ lang: 'en' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderTool(path: string): string {
  return renderToString(
    <StaticRouter location={path}>
      <Routes>
        <Route path="/:lang/tools/:slug" element={<ToolsDetailPage />} />
      </Routes>
    </StaticRouter>,
  );
}

const ALIAS_SLUGS = ['unit-converter', 'typing-speed-test', 'cv-builder', 'cover-letter-builder'];

describe('worker2 alias tool pages (23 Dec 2026)', () => {
  it('each alias slug has details with 5 bilingual FAQs and topics', () => {
    for (const slug of ALIAS_SLUGS) {
      const details = TOOL_DETAILS[slug];
      expect(details, slug).toBeTruthy();
      expect(details.faqs?.length, slug).toBe(5);
      for (const faq of details.faqs ?? []) {
        expect(faq.qBn.trim().length, slug).toBeGreaterThan(0);
        expect(faq.qEn.trim().endsWith('?'), `${slug}: ${faq.qEn}`).toBe(true);
        expect(faq.aBn.trim().length, slug).toBeGreaterThan(0);
        expect(faq.aEn.trim().length, slug).toBeGreaterThan(0);
      }
      expect((details.topicsEn ?? []).length, slug).toBeGreaterThan(0);
      expect((details.topicsBn ?? []).length, slug).toBeGreaterThan(0);
      for (const guideSlug of details.guideSlugs ?? []) {
        expect(
          PUBLIC_GUIDE_META.some((g) => g.slug === guideSlug),
          `${slug} guide ${guideSlug}`,
        ).toBe(true);
      }
      const related = relatedToolsFor(toolBySlug(slug)!, 5);
      expect(related.length, slug).toBe(5);
      expect(related.map((m) => m.slug), slug).not.toContain(slug);
    }
  });

  it.each(ALIAS_SLUGS)('/en/tools/%s renders FAQ schema, topics and related tools', (slug) => {
    mockLangState.lang = 'en';
    const html = renderTool(`/en/tools/${slug}`);
    expect(html).toContain('Topics covered');
    expect(html).toContain('Frequently asked questions');
    expect(html).toContain('Related tools');
    expect(html).toContain('"@type":"FAQPage"');
    // Every schema FAQ is also visible on the page.
    for (const faq of TOOL_DETAILS[slug].faqs ?? []) {
      expect(html, `${slug}: ${faq.qEn}`).toContain(faq.qEn);
    }
    const relatedLinks = new Set(
      [...html.matchAll(/href="\/en\/tools\/([a-z0-9-]+)"/g)].map((m) => m[1]),
    );
    relatedLinks.delete(slug);
    expect(relatedLinks.size, slug).toBeGreaterThanOrEqual(5);
  });

  it('typing-speed-test no longer links to zero other tools', () => {
    mockLangState.lang = 'en';
    const html = renderTool('/en/tools/typing-speed-test');
    expect(html).toContain('How is words per minute (WPM) calculated?');
    // Related block is same-category first (toolSeo ranking), so the
    // curated cross-category word-counter does not surface; the job
    // tools do — the page no longer links to zero other tools.
    expect(html).toContain('/en/tools/cv-builder');
  });
});

describe('worker2 popular-24 title/meta fixes (23 Dec 2026)', () => {
  const TITLED = [
    'certificate-maker', 'bmi-calculator', 'unit-converter', 'typing-speed-test',
    'cv-builder', 'loan-emi-calculator', 'ssc-hsc-gpa-calculator',
    'govt-job-age-calculator', 'cover-letter-builder', 'image-to-pdf', 'jpg-to-png',
  ];
  const EXPANDED_META = [
    'certificate-maker', 'bmi-calculator', 'typing-speed-test', 'loan-emi-calculator',
    'ssc-hsc-gpa-calculator', 'govt-job-age-calculator', 'jpg-to-png',
    'bkash-nagad-calculator',
  ];

  it('the 11 bare titles carry seo tails within 60 chars total', () => {
    for (const slug of TITLED) {
      const meta = toolBySlug(slug)!;
      expect(meta.seoTitleEn, slug).toBeTruthy();
      expect(meta.seoTitleBn, slug).toBeTruthy();
      expect(`${meta.seoTitleEn} | Eduvelto`.length, slug).toBeLessThanOrEqual(60);
      expect(`${meta.seoTitleBn} | Eduvelto`.length, slug).toBeLessThanOrEqual(60);
      expect(meta.seoTitleEn, slug).not.toBe(meta.titleEn);
    }
  });

  it('the 8 short metas now land in the 140-160 band with the seo.ts suffix', () => {
    for (const slug of EXPANDED_META) {
      const meta = toolBySlug(slug)!;
      const enMeta = `${meta.descriptionEn.replace(/[.।]+$/, '')} — a free Eduvelto tool.`;
      const bnMeta = `${meta.descriptionBn.replace(/[.।]+$/, '')} — বিনামূল্যের টুল। Eduvelto।`;
      expect(enMeta.length, `${slug} en meta`).toBeGreaterThanOrEqual(140);
      expect(enMeta.length, `${slug} en meta`).toBeLessThanOrEqual(160);
      expect(bnMeta.length, `${slug} bn meta`).toBeLessThanOrEqual(160);
    }
  });

  it('unit-converter meta leads with global units, local units last', () => {
    const meta = toolBySlug('unit-converter')!;
    expect(meta.descriptionEn.indexOf('metric')).toBeLessThan(
      meta.descriptionEn.indexOf('mon'),
    );
  });
});
