// Eduvelto — Tools detail page (26 Nov 2026, 100-Tools Project, Phase 1).
//
// /:lang/tools/:slug — ONE slug-driven component for every registered tool
// (NOT 100 page files). The slug is looked up in the single source
// of truth (toolBySlug in src/lib/toolsMeta.ts):
//
// - Unknown slug: soft 404 — PageShell + EmptyState + a link back
//   to /tools (HTTP 200 + noindex from the SEO fallback, same as
//   PublicGuidePage's not-found branch).
// - Aliased slug (meta.aliasPage is set): the existing page is
//   returned DIRECTLY with no wrapping PageShell — it has its own
//   shell, title and breadcrumb (no nested h1/breadcrumb).
// - Any other slug: description + an honest coming-soon box for the
//   interactive tool + (Finance/Health only) the 300-400 word guide
//   + Related Tools. The guide bodies live in toolsGuides.ts and
//   are imported ONLY here — this page is lazy, so the prose
//   downloads only when a tool page is visited, never on first
//   paint (same split as publicGuideMeta / publicGuideBodies).
//
// Phase-2 plug-in point: when a tool's interactive UI is built,
// register it in TOOL_COMPONENTS in ./tools/toolComponents.ts
// (slug -> lazy component) and the
// detail page renders it in place of the coming-soon box. Do NOT
// build Phase-2 tool UIs here; they come in a later step.

import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import type { CSSProperties, ReactNode } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, LinkButton } from '../components/ui';
import { resolveToolSlug, toolBySlug } from '../lib/toolsMeta';
import { toolCategoryHubPath, toolCategoryHubTitle } from '../lib/toolCategoryHubSlugs';
import type { FullToolMeta } from '../lib/toolsMetaDetails';
import { toolMetaForLang } from '../lib/toolsMetaI18n';
import type { ToolGuideSections } from '../lib/toolsGuides';
import { faqPageJsonLd, relatedToolsFor } from '../lib/toolSeo';
import { registeredToolContent } from '../lib/toolContentRegistry';
import { langUrl, SITE_URL } from '../lib/langRouting';
import { ToolIcon } from '../components/ToolIcon';
import AdSlot from '../components/AdSlot';
import ShareButton from '../components/ShareButton';
import { EmbedWidget, isEmbeddableTool } from '../components/EmbedWidget';
import { ToolLoadingFallback } from '../components/ToolLoadingFallback';
import ToolGuide from './tools/ToolGuide';
// Generated tools (tools-generator, 2 Dec 2026): spec-driven tools render
// through ONE shared component — no per-tool import or registry entry.
// The dispatch below falls back to it for any spec slug.
import { hasGeneratedTool } from '../lib/tools/specs/loaders';
import { ToolPageHeader, ToolPageSections, ToolGuideCards, toolDisplayName, toolStepsKind } from './tools/toolPageShell';
import { TOOL_COMPONENTS } from './tools/toolComponents';
import { recordRecentTool } from '../lib/recentTools';
import { isUnpublishedToolSlug } from '../lib/riskyTools';
// Re-exported so existing importers (embed.test.tsx) keep working;
// EmbedToolPage imports the registry from ./tools/toolComponents.
export { TOOL_COMPONENTS };

// Speed split (15 Dec 2026): generated-tool renderer + specs load
// only on generated-tool slugs — hand-built tools (Translate, PDF…)
// no longer download all 170 specs (~438 KB brotli) to open.
const GeneratedToolPage = lazy(() =>
  import('./tools/GeneratedToolPage').then((m) => ({ default: m.GeneratedToolPage })),
);

// Alias hub pages (6 Dec 2026, code-split): default exports, so a
// plain lazy() works. Rendered only for alias slugs, inside
// <Suspense> below — SSR/prerender shows the loading fallback.
const LifePdfToolsPage = lazy(() => import('./LifePdfToolsPage'));
const LifeCalculatorsPage = lazy(() => import('./LifeCalculatorsPage'));
const LifeConvertersPage = lazy(() => import('./LifeConvertersPage'));
const JobTypingPage = lazy(() => import('./JobTypingPage'));
const OpportunityCvBuilderPage = lazy(() => import('./OpportunityCvBuilderPage'));

// ---------------------------------------------------------------------------
// Tool-component registry (6 Dec 2026, code-split): TOOL_COMPONENTS
// lives in ./tools/toolComponents.ts as one React.lazy entry per
// slug — re-exported above so existing importers keep working.
// Add new tools THERE, never here.
// ---------------------------------------------------------------------------

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: 12,
};

const guideStyle: CSSProperties = {
  fontSize: 16,
  lineHeight: 1.75,
};

const sectionTitleStyle: CSSProperties = {
  fontSize: 20,
  margin: '28px 0 12px',
};

// Loading fallback for lazy tool UIs: the shared skeleton in
// ../components/ToolLoadingFallback (tool name + bn/en loading
// text + reserved tool-shaped area). This is what prerendered
// HTML carries for the tool UI slot (renderToString cannot
// resolve lazy); the live client swaps in the real UI.

export default function ToolsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useLanguage();
  // Slug aliases (6 Dec 2026, TOOL_SLUG_ALIASES): an aliased slug
  // redirects to its canonical tool URL — the tool stays findable
  // under the name the owner asked for (/bn/tools/pdf-resizer →
  // /bn/tools/pdf-page-resizer) without a second tool, a second
  // meta entry or a sitemap entry. The redirect is RETURNED only
  // after every hook below has run (batch4 QA): returning early
  // here changed the hook count when navigation reused this
  // component instance across an alias ↔ canonical slug change,
  // which crashes React ("rendered fewer hooks than expected").
  const aliasTarget = slug && resolveToolSlug(slug) !== slug ? resolveToolSlug(slug) : null;
  // Recent tools (12 Dec 2026): remember this visit in the
  // visitor's own browser for the tools-hub "recent" row. Only
  // real tools are recorded — an unknown slug (404 branch below)
  // must not evict a real tool from the capped recent list.
  useEffect(() => {
    if (
      slug &&
      toolBySlug(resolveToolSlug(slug)) &&
      !isUnpublishedToolSlug(resolveToolSlug(slug))
    ) {
      recordRecentTool(resolveToolSlug(slug));
    }
  }, [slug]);
  // Speed (15 Dec 2026): slim registry meta renders the tool at
  // once; the heavy below-fold prose (toolsMetaDetails ~268 KB gz +
  // toolsGuides) dynamic-imports at idle and merges in. Before, both
  // blocked the tool UI itself on every tool page.
  const slimMeta = slug ? toolBySlug(slug) : undefined;
  // Phase 3.1 (18 Dec 2026): SSR/prerender registers the heavy
  // prose synchronously (entry-server + toolContentRegistry), so
  // the static HTML carries the guide, FAQ and below-the-fold
  // sections. On the client nothing is registered and the idle
  // dynamic import below is unchanged.
  const syncContent = slug ? registeredToolContent(slug) : null;
  // Idle-loaded prose is keyed by the slug it was loaded FOR
  // (batch4 QA): unkeyed state survived a tool → tool navigation
  // (same component instance), so the previous tool's full meta /
  // guide rendered under the new tool's URL until the idle import
  // for the new slug landed.
  const [idle, setIdle] = useState<{
    slug: string;
    fullMeta: FullToolMeta | undefined;
    guide: { guideBn: string; guideEn: string } | undefined;
    guideSections: ToolGuideSections | undefined;
  } | null>(null);
  const idleForSlug = idle && idle.slug === slug ? idle : null;
  const fullMeta = syncContent?.fullMeta ?? idleForSlug?.fullMeta;
  const guide = syncContent?.guide ?? idleForSlug?.guide;
  const guideSections = syncContent?.guideSections ?? idleForSlug?.guideSections;
  const detailsLoaded = syncContent !== null || idleForSlug !== null;
  useEffect(() => {
    // No idle prose for an alias redirect or an unknown slug (404).
    if (!slug || aliasTarget || !toolBySlug(slug)) return;
    let live = true;
    const load = () => {
      Promise.all([import('../lib/toolsMetaDetails'), import('../lib/toolsGuides')])
        .then(([details, guides]) => {
          if (!live) return;
          setIdle({
            slug,
            fullMeta: details.toolMetaFull(slug),
            guide: guides.toolGuideBySlug(slug),
            guideSections: guides.toolGuideSectionsBySlug(slug),
          });
        })
        .catch(() => {
          if (live) {
            setIdle({ slug, fullMeta: undefined, guide: undefined, guideSections: undefined });
          }
        });
    };
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(load, { timeout: 3000 });
    } else {
      timer = setTimeout(load, 1500);
    }
    return () => {
      live = false;
      if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [slug, aliasTarget]);
  const meta: FullToolMeta | undefined = fullMeta ?? slimMeta;

  // Alias redirect — after all hooks (see aliasTarget above).
  if (aliasTarget) {
    return <Navigate to={langUrl(`/tools/${aliasTarget}`, lang)} replace />;
  }

  if (!meta) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState
          bn="এই ঠিকানায় কোনো টুল নেই।"
          en="There is no tool at this address."
        />
        <LinkButton to={langUrl('/tools', lang)} variant="primary">
          {lang === 'bn' ? 'সব টুল' : 'All tools'}
        </LinkButton>
      </PageShell>
    );
  }

  // Unpublished health tools (owner decision 20 Dec 2026):
  // medicine-dosage / lab-test-result / blood-alcohol stay in the
  // registry but are unpublished until safe wording/sources
  // exist. The Cloudflare Function 302s their URLs to the
  // category hub; this is the same redirect for client-side
  // navigation that never reaches the Function. After all hooks,
  // like the alias redirect above.
  if (isUnpublishedToolSlug(meta.slug)) {
    return <Navigate to={langUrl(toolCategoryHubPath(meta.category), lang)} replace />;
  }

  // Tool-SEO program (27 Nov 2026): 5 related tools, same-category first.
  const related = relatedToolsFor(meta, 5);
  // FAQPage JSON-LD matching the VISIBLE FAQs (Phase 3.1): the
  // structured guide's FAQ block (ToolGuide) plus the details
  // FAQ section (ToolPageSections meta.faqs), in visible order,
  // deduped by question. Same canonical as resolveRouteSeo; the
  // body <script> is picked up by SSR/prerender like the head tags.
  const visibleFaqs = [
    ...(guideSections ? guideSections[lang === 'bn' ? 'bn' : 'en'].faq : []),
    ...(detailsLoaded ? (meta.faqs ?? []).map((f) => ({
      q: lang === 'bn' ? f.qBn : f.qEn,
      a: lang === 'bn' ? f.aBn : f.aEn,
    })) : []),
  ].filter((item, i, all) => all.findIndex((x) => x.q === item.q) === i);
  const faqJsonLd = visibleFaqs.length > 0
    ? faqPageJsonLd(visibleFaqs, `${SITE_URL}/${lang}/tools/${meta.slug}`)
    : undefined;

  // Aliased slugs render their existing page directly — no wrapping
  // PageShell (the alias page has its own shell, title and
  // breadcrumb; wrapping it would nest h1s and breadcrumbs).
  // Below-the-fold parity (23 Dec 2026, worker2 fix bundle): the
  // alias return used to skip the whole standard content layer —
  // no Topics/About/FAQ sections, no FAQPage schema, no Related
  // tools (typing-speed-test linked to no other tool at all). The
  // alias pages keep their own in-page guide; the standard
  // sections now render UNDER the alias page, outside its
  // PageShell, in a centred column. In prerender the alias UI is
  // a lazy Suspense fallback, but these sections are synchronous
  // (registered content), so the static HTML carries them.
  if (meta.aliasPage) {
    const aliasFallback = (
      <ToolLoadingFallback name={lang === 'bn' ? meta.titleBn : meta.titleEn} lang={lang} />
    );
    let aliasPageNode: ReactNode = null;
    switch (meta.aliasPage) {
      case 'life-pdf-tools':
        aliasPageNode = (
          <Suspense fallback={aliasFallback}>
            <LifePdfToolsPage />
          </Suspense>
        );
        break;
      case 'life-calculators':
        aliasPageNode = (
          <Suspense fallback={aliasFallback}>
            <LifeCalculatorsPage />
          </Suspense>
        );
        break;
      case 'life-converters':
        aliasPageNode = (
          <Suspense fallback={aliasFallback}>
            <LifeConvertersPage variant="tool" />
          </Suspense>
        );
        break;
      case 'job-typing':
        aliasPageNode = (
          <Suspense fallback={aliasFallback}>
            <JobTypingPage variant="tool" />
          </Suspense>
        );
        break;
      case 'opportunity-cv-builder':
        aliasPageNode = (
          <Suspense fallback={aliasFallback}>
            <OpportunityCvBuilderPage initialTab={meta.slug === 'cover-letter-builder' ? 'letter' : 'cv'} />
          </Suspense>
        );
        break;
      default:
        break;
    }
    return (
      <>
        {aliasPageNode}
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 16px 32px' }}>
          {detailsLoaded ? <ToolPageSections meta={meta} kind={toolStepsKind(meta)} /> : null}
          {faqJsonLd ? (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />
          ) : null}
          {related.length > 0 ? (
            <div id="related-tools" style={{ scrollMarginTop: 12 }}>
              <h2 style={sectionTitleStyle}>{t({ bn: 'সম্পর্কিত টুলস', en: 'Related tools' })}</h2>
              <div style={gridStyle}>
                {related.map((relatedMeta) => {
                  const rel = toolMetaForLang(relatedMeta, lang);
                  return (
                    <Link
                      key={relatedMeta.slug}
                      to={langUrl(`/tools/${relatedMeta.slug}`, lang)}
                      className="ev-card ev-card-hover"
                      style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', minHeight: 44 }}
                    >
                      <ToolIcon slug={relatedMeta.slug} category={relatedMeta.category} size={36} style={{ marginBottom: 10 }} />
                      <strong style={{ display: 'block', fontSize: 16 }}>
                        {toolDisplayName(relatedMeta)}
                      </strong>
                      <span style={{ display: 'block', color: 'var(--heading)', fontSize: 14, marginTop: 8 }}>
                        {t({ bn: relatedMeta.descriptionBn, en: rel.description })}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
          {detailsLoaded ? <ToolGuideCards meta={meta} /> : null}
        </div>
      </>
    );
  }

  // Guides stay bn/en in this phase (28 Nov 2026): Bangla for bn,
  // English for every other language (the honest fallback).
  const guideText = guide ? (lang === 'bn' ? guide.guideBn : guide.guideEn) : null;
  const ToolUI =
    TOOL_COMPONENTS[meta.slug] ??
    (hasGeneratedTool(meta.slug) ? GeneratedToolPage : undefined);
  // Phased 8-language rollout (28 Nov 2026): the top-20 tools resolve
  // their title/description/crumb through the overlay; other tools
  // fall back to English.
  const tm = toolMetaForLang(meta, lang);
  // Unified shell (5 Dec 2026, PrintxPDF build): the displayed
  // tool name is the ENGLISH name on both /bn and /en — the
  // PageShell title is hidden and ToolPageHeader below renders the
  // big serif headline, trust badges and the 1-2-3 steps. The
  // breadcrumb crumb and the share title stay localised.
  const displayName = toolDisplayName(meta);

  return (
    // Full-width tool pages (owner 6 Dec 08:10: "oder moto korte
    // mane size o oder moto" — PrintxPDF's tool area spans nearly
    // the full viewport). maxWidth 1240 is the site's established
    // wide-page width (GuidesHubPage, Job* pages): at a 1280px
    // desktop viewport the tool area spans 1240px + 16px side
    // padding; at 390px mobile it spans the screen minus the
    // 16px padding. Tool pages ONLY — the 404 branch below keeps
    // the default 720px reading width, and no other page family
    // is touched.
    <PageShell titleBn={displayName} titleEn={displayName} hideTitle wide maxWidth={1240}>
      <Breadcrumb
        items={
          lang === 'bn' || lang === 'en'
            ? [
                { label: t({ bn: 'টুলস', en: 'Tools' }), to: '/tools' },
                {
                  label: toolCategoryHubTitle(meta.category, lang),
                  to: toolCategoryHubPath(meta.category),
                },
                { label: tm.crumb },
              ]
            : [
                { label: t({ bn: 'টুলস', en: 'Tools' }), to: '/tools' },
                { label: tm.crumb },
              ]
        }
      />
      <ToolPageHeader
        displayName={displayName}
        description={t({ bn: meta.descriptionBn, en: tm.description })}
        kind={toolStepsKind(meta)}
        slug={meta.slug}
      />
      {/* Share / copy-link (28 Nov 2026): one shared button on every
          tool page — native share sheet where available, otherwise
          copies the canonical tool URL. */}
      <div style={{ margin: '4px 0 16px', display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center' }}>
        <ShareButton
          url={`${SITE_URL}/${lang}/tools/${meta.slug}`}
          title={tm.title}
        />
        {/* Bug report (12 Dec 2026 audit): plain mailto to the
            published contact address, prefilled with the tool —
            no backend, no account, works for every visitor. */}
        <a
          href={`mailto:ahmmizan23@gmail.com?subject=${encodeURIComponent(`Eduvelto tool problem: ${meta.slug}`)}&body=${encodeURIComponent(`Tool: ${SITE_URL}/${lang}/tools/${meta.slug}\nProblem: `)}`}
          style={{ color: 'var(--teal-text)', fontWeight: 700, fontSize: 14 }}
        >
          {t({ bn: 'সমস্যা জানান', en: 'Report a problem' })}
        </a>
      </div>
      {/* ev-tool-shell (5 Dec 2026): the shared tool shell — the
          drop-zone styling for file inputs (see index.css) and the
          generous first-field area apply to every tool UI inside. */}
      <div className="ev-tool-shell">
        {ToolUI ? (
          <Suspense fallback={<ToolLoadingFallback name={displayName} lang={lang} />}>
            <ToolUI />
          </Suspense>
        ) : (
          <AlertBox tone="info">
            {t({
              bn: 'এই টুলটি এখনো তৈরি হয়নি।',
              en: 'This tool is not built yet.',
            })}
          </AlertBox>
        )}
      </div>
      {/* "Embed This Tool" (28 Nov 2026, growth batch item 4): the
          iframe-snippet widget for the top-20 embeddable tools only,
          directly under the tool UI and before the first AdSlot. */}
      {isEmbeddableTool(meta.slug) ? (
        <EmbedWidget
          slug={meta.slug}
          // Page-language title (bn/en): the staged item-4 change must
          // not depend on the phased i18n overlay (toolMetaForLang),
          // which lives in a sibling batch.
          title={lang === 'bn' ? meta.titleBn : meta.titleEn}
          lang={lang === 'bn' ? 'bn' : 'en'}
        />
      ) : null}
      {/* Ads rollout B1 (27 Nov 2026): the display slots for EVERY tool
          page live here, once — in-content below the tool UI and
          in-content-2 before Related tools. Tool components must NOT
          mount their own AdSlot (Lab's local slots were removed for
          this reason). LifePdfToolsPage is a standalone route
          (/life/pdf-tools, no tool slug aliases to it) with real tool
          content and mounts its own slots directly. Placements follow
          adsConfig.isInPageSlotAllowed('tool', …); on production the
          slots render nothing until AdSense IDs exist, on preview
          hosts a labelled placeholder. */}
      <AdSlot placement="in-content" />
      {guideSections ? (
        <ToolGuide guide={guideSections} />
      ) : guideText ? (
        <>
          <h2 style={sectionTitleStyle}>
            {t({ bn: 'বিস্তারিত গাইড', en: 'Detailed guide' })}
          </h2>
          <p style={guideStyle}>{guideText}</p>
        </>
      ) : null}
      {/* Below-the-fold tool-page sections (6 Dec 2026): About,
          What it does, Why in the browser, How-to steps, FAQ —
          content from the tool's toolsMeta fields, shell fallbacks
          when a tool has none yet. Related tools (already icon +
          name + one-liner cards) follow below, then guide cards. */}
      {detailsLoaded ? <ToolPageSections meta={meta} kind={toolStepsKind(meta)} /> : null}
      {faqJsonLd ? (
        // dangerouslySetInnerHTML on purpose: a plain {JSON.stringify(..)}
        // child renders HTML-escaped (&quot;) inside <script>, which is
        // invalid JSON-LD. Helmet does the same raw injection for head
        // JSON-LD; this is the body equivalent.
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      <AdSlot placement="in-content-2" />
      {related.length > 0 ? (
        <div id="related-tools" style={{ scrollMarginTop: 12 }}>
          <h2 style={sectionTitleStyle}>{t({ bn: 'সম্পর্কিত টুলস', en: 'Related tools' })}</h2>
          <div style={gridStyle}>
            {related.map((relatedMeta) => {
              const rel = toolMetaForLang(relatedMeta, lang);
              return (
                <Link
                  key={relatedMeta.slug}
                  to={langUrl(`/tools/${relatedMeta.slug}`, lang)}
                  className="ev-card ev-card-hover"
                  style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', minHeight: 44 }}
                >
                  <ToolIcon slug={relatedMeta.slug} category={relatedMeta.category} size={36} style={{ marginBottom: 10 }} />
                  <strong style={{ display: 'block', fontSize: 16 }}>
                    {toolDisplayName(relatedMeta)}
                  </strong>
                  <span style={{ display: 'block', color: 'var(--heading)', fontSize: 14, marginTop: 8 }}>
                    {t({ bn: relatedMeta.descriptionBn, en: rel.description })}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* Guide cards (6 Dec 2026): only when a real matching
          Eduvelto public guide exists for this tool — otherwise
          nothing renders. The global footer already carries the
          site's link columns, so no tool-page footer block here. */}
      {detailsLoaded ? <ToolGuideCards meta={meta} /> : null}
      {/* Editorial verification badge (owner order 28 Nov 2026):
          tool pages only — never on question banks, books or exam
          pages. One component covers all 275 tools. EXCEPTION:
          daily-horoscope NEVER shows it — the horoscope is
          entertainment only and must never carry the word
          "Verified"/"যাচাইকৃত" (owner order 3 Dec 2026). */}
    </PageShell>
  );
}
