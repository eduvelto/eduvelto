// Eduvelto — SSR entry (Phase 1, SSG + bilingual, 25 Nov 2026,
// feature/ssg-bilingual-support).
//
// Built with `vite build --ssr src/entry-server.tsx --outDir
// dist-ssr` and consumed by scripts/prerender.mjs, which calls
// render(url) per public URL and writes the resulting HTML to
// dist/. The SAME App component serves the browser (src/main.tsx)
// and the prerender — no forked templates.
//
// What render() returns:
// - html: the app rendered to a string for this URL (StaticRouter).
// - helmet: the react-helmet-async server state (title / meta /
//   link / script, each with toString()) — the prerender script
//   injects these into the <head> of the output page.
//
// HONEST LIMIT (documented, not hidden): renderToString runs the
// render pass only — effects never run, so data-backed pages render
// their loading/empty state here and perform NO Firestore reads.
// The prerender script therefore injects the real per-page head
// tags (from resolveRouteSeo / bookSeoData formulas) plus, for book
// pages, a server-rendered summary block with the book's real data
// from the fixture / live REST. Full data-awaiting SSR is Phase 2
// work; Phase 1 delivers correct head + URLs + shell + book
// summaries. A render that throws for a URL is caught by the
// prerender script, which falls back to shell + head injection.

import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import App from './App';
import { AuthProvider } from './lib/auth';
import { LanguageProvider } from './i18n/LanguageContext';
import { parseLangSegment } from './lib/langRouting';
import { ThemeProvider } from './lib/theme';
import { resolveFallbackSeo, resolveRouteSeo } from './lib/seo';
import { registerSeoResolvers } from './lib/seoCore';
import { registerDictionaryBnLookupForSeo } from './lib/dictionary';
import { setServerInitialData } from './lib/initialData';
import { registerPhasedStrings } from './i18n/phasedStrings';
import { registerToolContent } from './lib/toolContentRegistry';
import { toolMetaFull } from './lib/toolsMetaDetails';
import { toolGuideBySlug, toolGuideSectionsBySlug } from './lib/toolsGuides';
import { PHASED_STRINGS } from './i18n/phased/all';

// Entry-chunk refactor (12 Dec 2026): RouteSeo lazy-loads lib/seo
// on the client; SSR registers the resolvers synchronously so
// prerender helmet head tags are unchanged.
registerSeoResolvers({ resolveRouteSeo, resolveFallbackSeo });

// Phase 3 (13 Dec 2026): register the dictionary Bangla-meaning
// lookup synchronously so prerendered word-page titles carry the
// meaning ("<word> Meaning in Bengali (<বাংলা>) | Eduvelto").
// SSR-bundle only — the client registers it when the dictionary
// chunk loads, keeping the word data out of the seo chunk.
registerDictionaryBnLookupForSeo();

// Speed split (15 Dec 2026): client loads phased tables on demand;
// SSR registers all six synchronously so prerendered /es, /ar, …
// pages keep translated chrome in static HTML.
registerPhasedStrings(PHASED_STRINGS);

// Phase 3.1 (18 Dec 2026): register the heavy tool prose
// (toolsMetaDetails + toolsGuides) synchronously so prerendered
// tool pages carry their guide, FAQ, below-the-fold sections and
// matching FAQPage JSON-LD in static HTML. SSR bundle only — the
// client keeps the idle dynamic-import path in ToolsDetailPage.
registerToolContent({ toolMetaFull, toolGuideBySlug, toolGuideSectionsBySlug });

// Phase 2 (16 Dec 2026, owner "SEO/index sob koro"): preload the
// public content templates so their React.lazy chunks are resolved
// before renderToString — otherwise tool/guide/news/store pages
// prerender shell-only (header/footer, no H1/body) and Google's
// first pass sees head/JSON-LD but not the page text. SSR bundle
// only; the client bundle keeps lazy loading unchanged.
// The prerender script awaits this before calling render() so the
// React.lazy payloads for these templates are fulfilled and
// renderToString emits real page body instead of the Suspense
// shell. (Top-level await is unavailable in the build target, and
// static imports alone do not fulfil the lazy payloads.)
export const ssrReady: Promise<unknown> = Promise.all([
  import('./pages/ToolsDetailPage'),
  import('./pages/ToolCategoryHubPage'),
  import('./pages/ToolsHubPage'),
  import('./pages/PublicGuidePage'),
  import('./pages/NewsArticlePage'),
  import('./pages/NewsHubPage'),
  // Phase 3 SEO (18 Dec 2026): /question-maker prerendered shell-only
  // (no H1/body in static HTML) — preload its landing template too.
  import('./pages/QuestionMakerLandingPage'),
  // Phase 3.1 (18 Dec 2026): /faq, /holidays and the convert-pair
  // pages prerender their real body, not the Suspense shell.
  import('./pages/FaqPage'),
  import('./pages/HolidaysPage'),
  import('./pages/ConvertPairPage'),
  import('./pages/OpportunityDetailPage'),
  import('./pages/OpportunityHubPage'),
  import('./pages/StoreProductPage'),
  import('./pages/StorePage'),
  import('./pages/GuidesHubPage'),
  import('./pages/DictionaryHubPage'),
  // Phase 2 remaining hub templates (17 Dec 2026): jobs +
  // admissions hubs/sub-hubs prerender real H1/body, not shell.
  // Every component behind a prerendered /jobs or /admissions
  // path in scripts/prerender.mjs is listed here.
  import('./pages/JobsPage'),
  import('./pages/JobHubPage'),
  import('./pages/JobsCommonPage'),
  import('./pages/JobGuidePage'),
  import('./pages/PublicBcsEnglishPage'),
  import('./pages/RecentRepeatedPage'),
  import('./pages/PracticeDraftsPage'),
  import('./pages/SyllabusMockPage'),
  import('./pages/AdmissionsIndexPage'),
  import('./pages/AdmissionUnitPage'),
  import('./pages/NursingMockPage'),
  import('./pages/NuHubPage'),
  import('./pages/NuGroupPage'),
  // PageSpeed phase 2 (17 Dec 2026): homepage below-fold/tab
  // widgets went lazy on the client; preload them here so the
  // prerendered homepage keeps their full static HTML.
  // AdSense P0 (19 Dec 2026): trust pages + learn/books/opportunity
  // templates prerendered as empty shells (8 words in <main>) because
  // their lazy chunks were never resolved before renderToString.
  // Preload them like the tool/guide templates above so the static
  // HTML carries the real body a crawler/reviewer sees first.
  import('./pages/AboutPage'),
  import('./pages/ContactPage'),
  import('./pages/SupportPage'),
  import('./pages/FounderPage'),
  import('./pages/PrivacyPage'),
  import('./pages/TermsPage'),
  import('./pages/EditorialPolicyPage'),
  import('./pages/ContentAccuracyPage'),
  import('./pages/CertificatePolicyPage'),
  import('./pages/DisclaimerPage'),
  import('./pages/CopyrightPolicyPage'),
  import('./pages/AccessibilityPage'),
  import('./pages/WhyEduveltoPage'),
  import('./pages/OpportunityGuidePage'),
  import('./pages/StudyHubPage'),
  import('./pages/LearnHubPage'),
  import('./pages/LibraryPage'),
  import('./pages/BookPage'),
  import('./pages/ClassIndexPage'),
  import('./pages/ClassDashboardPage'),
  import('./pages/AcademicPracticePage'),
  import('./components/JobCards'),
  import('./components/DailyQuizWidget'),
  import('./components/HomeQuestionMakerPanel'),
]);

export function render(
  url: string,
  initialData?: unknown,
): { html: string; helmet: HelmetServerState | null } {
  const helmetContext: { helmet?: HelmetServerState } = {};
  // Park the prerender's payload for the synchronous render pass so
  // payload-fed sections (homepage Popular Books / Library
  // Highlights) are real content in the static HTML, not an empty
  // shell that fills in after hydration. Always cleared, even on a
  // render throw, so payloads never leak across pages.
  setServerInitialData(initialData ?? null);
  let html: string;
  try {
    html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
        <AuthProvider>
          <ThemeProvider>
            <LanguageProvider initialLang={parseLangSegment(url.split('?')[0]) ?? undefined}>
              <App />
            </LanguageProvider>
          </ThemeProvider>
        </AuthProvider>
      </StaticRouter>
    </HelmetProvider>,
    );
  } finally {
    setServerInitialData(null);
  }
  return { html, helmet: helmetContext.helmet ?? null };
}
