// Eduvelto — worker1 tools deepening (23 Dec 2026, audit D4/D5).
//
// The 6 "standard tier" popular tools (certificate-maker,
// age-calculator, bmi-calculator, background-remover,
// loan-emi-calculator, land-measurement) sat at 674–760 visible
// words with FAQ 3–4, no Topics / What-it-does / Related guides,
// while the deep tier runs 1,300+. They now carry TOOL_DETAILS
// records (About / What it does / Why / How-to / 5 new FAQs /
// Topics / real guide links), so the standard sections render
// with tool-specific content and the FAQPage schema grows to
// guide FAQ + 5 — every schema question visible on the page,
// none repeating the structured-guide FAQ printed above it.
//
// D5 (duplicate-name H2): fixed by the integrator in
// src/pages/tools/ToolGuide.tsx — the guide heading is now
// "Detailed guide: <tool name>" instead of the bare tool name
// repeating the H1. The pin below asserts 0 bare-name H2s in the
// prerender render (tool UIs load lazily client-side).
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

const DEEP_SLUGS = [
  'certificate-maker',
  'age-calculator',
  'bmi-calculator',
  'background-remover',
  'loan-emi-calculator',
  'land-measurement',
];

function detailsEnWords(slug: string): number {
  const d = TOOL_DETAILS[slug];
  const text = [
    d.aboutEn ?? '',
    d.whatItDoesEn ?? '',
    ...(d.howToStepsEn ?? []),
    ...(d.whyEn ?? []),
    ...(d.faqs ?? []).flatMap((f) => [f.qEn, f.aEn]),
    ...(d.topicsEn ?? []),
  ].join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

describe('worker1 D4 deep tool pages (23 Dec 2026)', () => {
  it('each of the 6 has a full bilingual details record', () => {
    for (const slug of DEEP_SLUGS) {
      const d = TOOL_DETAILS[slug];
      expect(d, slug).toBeTruthy();
      expect(d.aboutBn?.trim().length, slug).toBeGreaterThan(0);
      expect(d.aboutEn?.trim().length, slug).toBeGreaterThan(0);
      expect(d.whatItDoesBn?.trim().length, slug).toBeGreaterThan(0);
      expect(d.whatItDoesEn?.trim().length, slug).toBeGreaterThan(0);
      expect((d.howToStepsEn ?? []).length, slug).toBeGreaterThanOrEqual(4);
      expect((d.howToStepsBn ?? []).length, slug).toBe(
        (d.howToStepsEn ?? []).length,
      );
      expect((d.whyEn ?? []).length, slug).toBeGreaterThanOrEqual(4);
      expect((d.whyBn ?? []).length, slug).toBe((d.whyEn ?? []).length);
      expect((d.topicsEn ?? []).length, slug).toBeGreaterThanOrEqual(5);
      expect((d.topicsBn ?? []).length, slug).toBe((d.topicsEn ?? []).length);
      // Deep layer, not a stub: 320+ English words of new content.
      expect(detailsEnWords(slug), `${slug} en words`).toBeGreaterThanOrEqual(320);
      for (const guideSlug of d.guideSlugs ?? []) {
        expect(
          PUBLIC_GUIDE_META.some((g) => g.slug === guideSlug),
          `${slug} guide ${guideSlug}`,
        ).toBe(true);
      }
      const related = relatedToolsFor(toolBySlug(slug)!, 5);
      expect(related.length, slug).toBe(5);
      expect(related.map((m) => m.slug), slug).not.toContain(slug);
    }
    // Certificate-maker has no matching public guide; the other 5 do.
    for (const slug of DEEP_SLUGS.filter((s) => s !== 'certificate-maker')) {
      expect((TOOL_DETAILS[slug].guideSlugs ?? []).length, slug).toBeGreaterThanOrEqual(1);
    }
  });

  it('the 5 new FAQs per tool do not repeat the guide FAQ', () => {
    for (const slug of DEEP_SLUGS) {
      const guide = toolGuideSectionsBySlug(slug);
      expect(guide, slug).toBeTruthy();
      const guideQEn = new Set(guide!.en.faq.map((f) => f.q));
      const guideQBn = new Set(guide!.bn.faq.map((f) => f.q));
      const faqs = TOOL_DETAILS[slug].faqs ?? [];
      expect(faqs.length, slug).toBe(5);
      for (const faq of faqs) {
        expect(faq.qEn.trim().endsWith('?'), `${slug}: ${faq.qEn}`).toBe(true);
        expect(guideQEn.has(faq.qEn), `${slug} dup en: ${faq.qEn}`).toBe(false);
        expect(guideQBn.has(faq.qBn), `${slug} dup bn: ${faq.qBn}`).toBe(false);
        expect(faq.aEn.trim().length, slug).toBeGreaterThan(0);
        expect(faq.aBn.trim().length, slug).toBeGreaterThan(0);
      }
      // Visible FAQ total = guide FAQ + 5 new, i.e. 8–9 like the deep tier.
      expect(guide!.en.faq.length + faqs.length, slug).toBeGreaterThanOrEqual(8);
    }
  });

  it.each(DEEP_SLUGS)(
    '/en/tools/%s renders topics, what-it-does, FAQ schema and related tools',
    (slug) => {
      mockLangState.lang = 'en';
      const html = renderTool(`/en/tools/${slug}`);
      expect(html).toContain('Topics covered');
      expect(html).toContain('About this tool');
      expect(html).toContain('What does it do?');
      expect(html).toContain('Frequently asked questions');
      expect(html).toContain('Related tools');
      expect(html).toContain('"@type":"FAQPage"');
      // Every new FAQ is visible, and the schema carries guide + new.
      const guide = toolGuideSectionsBySlug(slug)!;
      for (const faq of TOOL_DETAILS[slug].faqs ?? []) {
        expect(html, `${slug}: ${faq.qEn}`).toContain(faq.qEn);
      }
      const schemaQuestions = [...html.matchAll(/"@type":"Question"/g)].length;
      expect(schemaQuestions, slug).toBe(guide.en.faq.length + 5);
      const relatedLinks = new Set(
        [...html.matchAll(/href="\/en\/tools\/([a-z0-9-]+)"/g)].map((m) => m[1]),
      );
      relatedLinks.delete(slug);
      expect(relatedLinks.size, slug).toBeGreaterThanOrEqual(5);
      if ((TOOL_DETAILS[slug].guideSlugs ?? []).length > 0) {
        expect(html, slug).toContain('Related guides');
        for (const guideSlug of TOOL_DETAILS[slug].guideSlugs ?? []) {
          expect(html, `${slug} guide link`).toContain(`/en/guides/${guideSlug}`);
        }
      }
    },
  );

  it.each(DEEP_SLUGS)('/bn/tools/%s renders the Bangla deep layer', (slug) => {
    mockLangState.lang = 'bn';
    const html = renderTool(`/bn/tools/${slug}`);
    expect(html).toContain('আলোচ্য বিষয়');
    expect(html).toContain('এটি কী করে?');
    for (const faq of TOOL_DETAILS[slug].faqs ?? []) {
      expect(html, `${slug}: ${faq.qBn}`).toContain(faq.qBn);
    }
  });

  it('D5: one H1; no bare-name duplicate H2 (guide heading is descriptive)', () => {
    mockLangState.lang = 'en';
    for (const slug of DEEP_SLUGS) {
      const html = renderTool(`/en/tools/${slug}`);
      const title = toolBySlug(slug)!.titleEn;
      expect([...html.matchAll(/<h1[\s>]/g)].length, `${slug} h1`).toBe(1);
      const dupH2 = [...html.matchAll(new RegExp(`<h2[^>]*>${title}</h2>`, 'g'))].length;
      expect(dupH2, `${slug} duplicate-name h2`).toBe(0);
      expect(html, `${slug} descriptive guide heading`).toContain(
        `Detailed guide: ${title}`,
      );
    }
  });
});
