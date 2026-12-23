// Eduvelto — tool SEO helpers (27 Nov 2026, tool-SEO program).
//
// Template-driven: everything derives from the toolsMeta source of truth,
// so a new tool gets its SEO automatically the moment its toolsMeta entry
// lands — no per-tool hand edits anywhere.
//
// - toolWebApplicationJsonLd: WebApplication schema for a tool page.
//   Used by resolveRouteSeo (src/lib/seo.ts) — travels through helmet
//   into <head> in the browser AND into prerendered HTML.
// - faqPageJsonLd: FAQPage schema from a structured guide's FAQs.
//   Used by ToolsDetailPage (it already imports the guide sections) —
//   rendered as a body <script>, which SSR/prerender picks up too.
//   seo.ts deliberately does NOT import toolsGuides (heavy prose must
//   not download on first paint), so the FAQPage cannot live there.
// - relatedToolsFor: 5 related tools for a tool page — same-category
//   first (curated relatedSlugs first within the category), the rest
//   of the same category ranked by title/description token overlap
//   with the current tool (7 Dec 2026, coordinator #8 — was raw
//   registry order), then cross-category fill from the curated list,
//   then registry order.
//   The video category has only 5 members, so its tools get 4
//   same-category + 1 cross-category fill; every other tool gets 5
//   same-category.
import { TOOLS_META, toolBySlug, type ToolCategory, type ToolMeta } from './toolsMeta';
import { RELATED_DISCOVERY } from './relatedDiscovery';
import { isHubDelistedToolSlug } from './riskyTools';

/** Schema.org application category per Eduvelto tool category. */
export function applicationCategoryFor(category: ToolCategory): string {
  switch (category) {
    case 'finance':
      return 'FinanceApplication';
    case 'health':
      return 'HealthApplication';
    case 'education':
    case 'teacher':
      return 'EducationalApplication';
    case 'developer':
      return 'DeveloperApplication';
    case 'video':
    case 'image':
      return 'MultimediaApplication';
    case 'job':
      return 'BusinessApplication';
    case 'pdf':
    case 'text':
    case 'utility':
    default:
      return 'UtilitiesApplication';
  }
}

export function toolWebApplicationJsonLd(
  meta: ToolMeta,
  canonical: string,
  lang: string,
  description: string,
  /** Phased 8-language rollout (28 Nov 2026): the resolved tool name
   *  (overlay title for the top-20 tools) — defaults to the bn/en
   *  meta title when omitted. */
  name?: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${canonical}#webapp`,
    url: canonical,
    name: name ?? (lang === 'bn' ? meta.titleBn : meta.titleEn),
    description,
    applicationCategory: applicationCategoryFor(meta.category),
    operatingSystem: 'Web',
    inLanguage: [lang],
    isAccessibleForFree: true,
    // Trust (23 Dec 2026, global-tools depth): tie every tool to the
    // site Organization/WebSite nodes already emitted on the page, so
    // crawlers see one publisher instead of an orphan WebApplication.
    // No aggregateRating/review — Eduvelto has no verified review
    // corpus, and inventing one would be fake trust.
    provider: { '@id': 'https://eduvelto.com#organization' },
    publisher: { '@id': 'https://eduvelto.com#organization' },
    isPartOf: { '@id': 'https://eduvelto.com#website' },
    offers: { '@type': 'Offer', price: '0', priceCurrency: lang === 'bn' ? 'BDT' : 'USD' },
  };
}

export function faqPageJsonLd(
  faqs: Array<{ q: string; a: string }>,
  url: string,
): Record<string, unknown> | undefined {
  if (faqs.length === 0) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/**
 * Up to `count` related tools for a tool page. Same-category first
 * (the brief's requirement), curated relatedSlugs first within each
 * tier, never the tool itself, never a duplicate. Always returns
 * `count` items while the registry holds enough tools.
 *
 * Factory-level relevance (7 Dec 2026, coordinator #8): the
 * same-category fill (step 2) used to come in raw registry order, so
 * a finance tool could list five unrelated finance tools before a
 * genuinely related one. The fill is now ranked by title/description
 * token overlap with the current tool (title words count double),
 * registry order as the tiebreak. Curated slugs still come first,
 * and the same-category count guarantee is unchanged.
 */

/** Generic words that carry no relevance signal (EN + BN). */
const RELEVANCE_STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'with',
  'from', 'by', 'your', 'you', 'this', 'that', 'it', 'is', 'are', 'be',
  'free', 'online', 'tool', 'tools', 'use', 'using', 'easily', 'quickly',
  'best', 'make', 'create', 'convert', 'calculator', 'converter',
  'generator', 'checker', 'maker', 'pdf', 'image', 'text', 'file', 'files',
  'করুন', 'এবং', 'থেকে', 'দিয়ে', 'জন্য', 'হয়', 'হবে', 'একটি', 'এই', 'সেই',
  'করে', 'করা', 'আপনার', 'আপনি', 'সহজে', 'বিনামূল্যে', 'অনলাইন', 'টুল',
]);

/** Lowercased word tokens of a string, stopwords and 1-letter tokens dropped. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((tok) => tok.length >= 2 && !RELEVANCE_STOPWORDS.has(tok));
}

/**
 * Per-token weights for a tool: title words 2, description words 1.
 * Memoised per slug — relatedToolsFor runs once per tool page, and the
 * test suite calls it for every registry entry.
 */
const TOKEN_WEIGHTS_CACHE = new Map<string, Map<string, number>>();

function tokenWeights(meta: ToolMeta): Map<string, number> {
  const cached = TOKEN_WEIGHTS_CACHE.get(meta.slug);
  if (cached) return cached;
  const weights = new Map<string, number>();
  const add = (text: string, w: number): void => {
    for (const tok of tokenize(text)) {
      weights.set(tok, Math.max(weights.get(tok) ?? 0, w));
    }
  };
  add(`${meta.titleEn} ${meta.titleBn}`, 2);
  add(`${meta.descriptionEn} ${meta.descriptionBn}`, 1);
  TOKEN_WEIGHTS_CACHE.set(meta.slug, weights);
  return weights;
}

/** Shared-token score between two tools (title words count on both sides). */
function relevanceScore(a: Map<string, number>, b: Map<string, number>): number {
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  let score = 0;
  for (const [tok, w] of small) {
    const wb = big.get(tok);
    if (wb !== undefined) score += w + wb;
  }
  return score;
}

/** Full relevance ranking for one tool (curated same-category first). */
function rankedRelated(meta: ToolMeta): ToolMeta[] {
  const picked: ToolMeta[] = [];
  const seen = new Set<string>([meta.slug]);
  const push = (candidate: ToolMeta | undefined): void => {
    // Delink policy (20 Dec 2026 risky 13 + 22 Dec zodiac delist):
    // a delisted tool never appears in any related-tools list, even
    // when a curated relatedSlugs entry points at it (e.g. the
    // zodiac page curated daily-horoscope). Its own page still
    // works by direct URL and still lists safe related tools.
    if (candidate && !seen.has(candidate.slug) && !isHubDelistedToolSlug(candidate.slug)) {
      seen.add(candidate.slug);
      picked.push(candidate);
    }
  };
  const curated = meta.relatedSlugs
    .map((slug) => toolBySlug(slug))
    .filter((m): m is ToolMeta => Boolean(m));
  // 1. curated slugs that share the category.
  for (const m of curated) if (m.category === meta.category) push(m);
  // 2. other same-category tools, most-relevant first (title/description
  // token overlap), registry order as tiebreak.
  const selfTokens = tokenWeights(meta);
  const sameCategory = TOOLS_META.map((m, idx) => ({ m, idx }))
    .filter(({ m }) => m.category === meta.category && !seen.has(m.slug))
    .map((entry) => ({
      ...entry,
      score: relevanceScore(selfTokens, tokenWeights(entry.m)),
    }))
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  for (const { m } of sameCategory) push(m);
  // 3. curated cross-category slugs.
  for (const m of curated) push(m);
  // 4. anything else, registry order.
  for (const m of TOOLS_META) push(m);
  return picked;
}

/**
 * Orphan-discovery assignment (16 Dec 2026, quality audit): with the
 * plain top-5 ranking, 42 of 629 tools appeared in NO other tool's
 * related list, so they got no internal links from tool pages at all.
 * The 5th slot is therefore reserved as a discovery slot: the first
 * four picks stay exactly as ranked (curated first), and each tool
 * that would otherwise receive zero inbound related links is assigned
 * to the most relevant same-category page whose discovery slot is
 * still free. Pages with no assignment keep their ranked 5th pick.
 * Assignments are precomputed into relatedDiscovery.ts by
 * scripts/generate-related-discovery.ts (computing them in the
 * browser cost ~300 ms on first tool-page render); the test suite
 * fails if the generated map goes stale against the registry.
 */
export function computeDiscoveryAssignments(): Map<string, ToolMeta> {
  const basePicks = new Map<string, ToolMeta[]>();
  const inbound = new Map<string, number>(TOOLS_META.map((m) => [m.slug, 0]));
  for (const meta of TOOLS_META) {
    const base = rankedRelated(meta).slice(0, 4);
    basePicks.set(meta.slug, base);
    for (const pick of base) inbound.set(pick.slug, (inbound.get(pick.slug) ?? 0) + 1);
  }
  const assigned = new Map<string, ToolMeta>();
  const categorySizes = new Map<string, number>();
  for (const m of TOOLS_META) {
    categorySizes.set(m.category, (categorySizes.get(m.category) ?? 0) + 1);
  }
  // Delisted tools are orphans BY POLICY (delinked everywhere) —
  // never assign them a discovery slot, or the slot would re-link
  // exactly what the delink removed.
  const orphans = TOOLS_META.filter(
    (m) => (inbound.get(m.slug) ?? 0) === 0 && !isHubDelistedToolSlug(m.slug),
  );
  for (const orphan of orphans) {
    const orphanTokens = tokenWeights(orphan);
    const eligible = (m: ToolMeta): boolean =>
      m.slug !== orphan.slug &&
      !assigned.has(m.slug) &&
      !(basePicks.get(m.slug) ?? []).some((p) => p.slug === orphan.slug);
    const rankSources = (pool: ToolMeta[]): ToolMeta[] =>
      pool
        .map((m, idx) => ({ m, idx, score: relevanceScore(orphanTokens, tokenWeights(m)) }))
        .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx))
        .map(({ m }) => m);
    let sources = rankSources(
      TOOLS_META.filter((m) => m.category === orphan.category && eligible(m)),
    );
    if (sources.length === 0) {
      // Orphan in a one-tool category (e.g. 'calc'): host it on a page
      // from a category of five or fewer tools, whose 5th slot is
      // already a cross-category fill, so no same-category link is lost.
      sources = rankSources(
        TOOLS_META.filter(
          (m) => (categorySizes.get(m.category) ?? 0) <= 5 && eligible(m),
        ),
      );
    }
    if (sources.length > 0) assigned.set(sources[0].slug, orphan);
  }
  return assigned;
}

export function relatedToolsFor(meta: ToolMeta, count = 5): ToolMeta[] {
  const ranked = rankedRelated(meta);
  if (count !== 5) return ranked.slice(0, count);
  const discoverySlug = RELATED_DISCOVERY[meta.slug];
  const discovery = discoverySlug ? toolBySlug(discoverySlug) : undefined;
  if (
    !discovery ||
    isHubDelistedToolSlug(discovery.slug) ||
    ranked.slice(0, 4).some((m) => m.slug === discovery.slug)
  ) {
    return ranked.slice(0, 5);
  }
  return [...ranked.slice(0, 4), discovery];
}
