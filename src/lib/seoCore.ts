// Eduvelto — SEO core (12 Dec 2026, entry-chunk refactor).
//
// The tiny, data-free part of lib/seo.ts: the SeoData type, OG
// constants, OG locale map, and the resolver registry. SeoHead and
// RouteSeo import from HERE so the 416 KB route-data module
// (lib/seo.ts + its data imports) stays out of the entry chunk —
// RouteSeo dynamic-imports it on the client after mount.
//
// SSR/prerender: effects never run in renderToString, so
// entry-server.tsx registers the real resolvers synchronously via
// registerSeoResolvers() before render(); RouteSeo then resolves
// synchronously and helmet head tags are identical to before.
// The client bundle never includes entry-server, so registration
// never happens there and seo.ts loads as a lazy chunk. Until it
// loads RouteSeo renders null, leaving the prerendered head tags
// untouched (no fallback flash overwriting correct tags).

import type { SupportedLang } from './langRouting';

export type SeoData = {
  title: string;
  description: string;
  /** Absent only for the noindex fallback (Phase 3.1, 18 Dec
   *  2026): an unknown URL must not canonicalise to the homepage. */
  canonical?: string;
  ogType?: string;
  ogImage?: string;
  /** 'noindex, nofollow' — only for pages that must not be indexed
   *  (unknown slugs, login-gated/empty states). Absent = indexable. */
  robots?: string;
  /** JSON-LD objects, injected as separate script tags. */
  jsonLd?: unknown[];
};

export const LOGO_URL = 'https://eduvelto.com/logo.png';
/** Purpose-built 1200x630 social preview image (23 Nov 2026,
 *  feature/seo-50-100-pages, SEO-009): navy + approved white logo +
 *  Bangla tagline + eduvelto.com. Replaces logo.png (2729x912,
 *  386 KB, no dimensions) as the og:image / twitter:image. The
 *  Organization logo stays LOGO_URL. */
export const OG_IMAGE_URL = 'https://eduvelto.com/og-image.jpg';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** OG locale pair for a page language (SEO review IMP-34, 24 Nov 2026):
 * a share must carry the page's own locale, with the other languages
 * as alternates — the static shell (bn_BD) was wrong on EN pages.
 * Phased 8-language rollout (28 Nov 2026): ar_EG, hi_IN, es_ES,
 * pt_BR, fr_FR, id_ID join bn_BD/en_US. Pure + exported for tests. */
export const OG_LOCALE_FOR_LANG: Record<SupportedLang, string> = {
  bn: 'bn_BD',
  en: 'en_US',
  hi: 'hi_IN',
  ar: 'ar_EG',
  es: 'es_ES',
  pt: 'pt_BR',
  fr: 'fr_FR',
  id: 'id_ID',
};

export function ogLocaleForLang(lang: SupportedLang): { locale: string; alternates: string[] } {
  const locale = OG_LOCALE_FOR_LANG[lang] ?? 'en_US';
  // Phase 1 links fix (15 Dec 2026): alternates only for the indexable
  // languages (bn/en) — listing hi/ar/es/pt/fr/id (noindexed) as
  // og:locale:alternate contradicted hreflang/sitemap. A page actually
  // in one of those languages still gets its own correct og:locale.
  const indexable: SupportedLang[] = ['bn', 'en'];
  return {
    locale,
    alternates: indexable.filter((l) => l !== lang).map((l) => OG_LOCALE_FOR_LANG[l]),
  };
}

export type SeoResolvers = {
  resolveRouteSeo: (pathname: string, lang?: SupportedLang) => SeoData | null;
  resolveFallbackSeo: (pathname: string, lang?: SupportedLang) => SeoData | null;
};

let registered: SeoResolvers | null = null;

/** SSR only (entry-server.tsx): make RouteSeo resolve synchronously
 *  during renderToString so prerender helmet tags are unchanged. */
export function registerSeoResolvers(resolvers: SeoResolvers): void {
  registered = resolvers;
}

export function registeredSeoResolvers(): SeoResolvers | null {
  return registered;
}

// Dictionary Bangla-meaning lookup (SEO Phase 3, 13 Dec 2026).
//
// Word-page titles want the Bangla meaning ("<word> Meaning in
// Bengali (<বাংলা>) | Eduvelto"), but the word data (6,795 entries)
// must stay out of the seo chunk — importing it there would add
// ~170 KB raw / ~44 KB gzip for complete words alone. Instead the
// dictionary module (lib/dictionary.ts, already lazy-loaded with
// the dictionary pages) registers a slug → first-Bangla-sense
// lookup here when its chunk loads; entry-server registers it
// synchronously for SSR/prerender. resolveRouteSeo consults it
// when present and falls back to the slug-only formula otherwise,
// so a word page reached before the dictionary chunk loads still
// gets a correct (just less rich) title. RouteSeo subscribes so
// the title upgrades in place once registration lands.
export type DictionaryBnLookup = (slug: string) => string | undefined;

let dictionaryBnLookup: DictionaryBnLookup | null = null;
const dictionaryBnListeners = new Set<() => void>();

export function registerDictionaryBnLookup(lookup: DictionaryBnLookup): void {
  if (dictionaryBnLookup === lookup) return;
  dictionaryBnLookup = lookup;
  for (const listener of dictionaryBnListeners) listener();
}

export function dictionaryBnForSlug(slug: string): string | undefined {
  return dictionaryBnLookup?.(slug.toLowerCase());
}

/** Subscribe to lookup registration (RouteSeo re-render). Returns
 *  an unsubscribe function. */
export function onDictionaryBnLookupRegistered(listener: () => void): () => void {
  dictionaryBnListeners.add(listener);
  return () => {
    dictionaryBnListeners.delete(listener);
  };
}
