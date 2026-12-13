// Eduvelto — route-level SEO (22 Nov 2026, feature/seo-visibility;
// fallback noindex added 23 Nov 2026, feature/seo-50-100-pages;
// REWRITTEN 25 Nov 2026, Phase 1 SSG + bilingual: the tags are now
// rendered declaratively through <SeoHead /> (react-helmet-async)
// instead of the imperative useSeo() DOM writes, so the SAME
// component serves the browser and the SSR/prerender path
// (src/entry-server.tsx reads the tags out of the helmet context).
//
// Mounted once in App.tsx. On every route change it applies the SEO
// for that route (title, meta description, Open Graph, canonical,
// Organization + WebSite + WebPage + Breadcrumb JSON-LD) from
// lib/seo.ts. Routes with no SEO entry (auth, admin, dashboards)
// render nothing — they are not indexable content. /founder resolves
// in lib/seo.ts since Phase 2 (25 Nov 2026) and carries ProfilePage
// + Person JSON-LD instead of the generic WebPage.
//
// Fallback (23 Nov 2026): when a path has no SEO entry, RouteSeo
// applies resolveFallbackSeo — the HOME title/description/canonical
// (the catch-all renders HomePage there) plus robots noindex,
// nofollow — so junk URLs (/jobs/not-an-exam, unknown slugs) never
// look indexable. It never changes what the user sees.
//
// resolveRouteSeo() accepts both /:lang-prefixed and bare legacy
// paths; a lang prefix in the URL is the source of truth for the
// page language (see src/lib/seo.ts).

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import {
  onDictionaryBnLookupRegistered,
  registeredSeoResolvers,
  type SeoResolvers,
} from '../lib/seoCore';
import { stripLangPrefix } from '../lib/langRouting';
import { SeoHead } from './SeoHead';

// Entry-chunk refactor (12 Dec 2026): lib/seo.ts (416 KB of route
// data) is dynamic-imported on the client so it ships as a lazy
// chunk, not in the entry bundle. Until it loads this renders
// null, leaving the prerendered head tags untouched. In SSR,
// entry-server registers the resolvers synchronously (effects
// never run in renderToString), so prerender helmet tags are
// byte-identical to the eager version.
let clientResolvers: SeoResolvers | null = null;
let clientLoad: Promise<SeoResolvers> | null = null;

function loadResolvers(): Promise<SeoResolvers> {
  clientLoad ??= import('../lib/seo').then((m) => {
    clientResolvers = {
      resolveRouteSeo: m.resolveRouteSeo,
      resolveFallbackSeo: m.resolveFallbackSeo,
    };
    return clientResolvers;
  });
  return clientLoad;
}

export function RouteSeo() {
  const location = useLocation();
  const { lang } = useLanguage();
  const sync = registeredSeoResolvers() ?? clientResolvers;
  const [, setLoaded] = useState(false);
  // Phase 3 (13 Dec 2026): when the dictionary chunk registers its
  // Bangla-meaning lookup after this component already rendered a
  // slug-only word title (SPA navigation to a word page), re-render
  // so the title upgrades to include the meaning.
  const [, setBnLookupVersion] = useState(0);
  useEffect(
    () => onDictionaryBnLookupRegistered(() => setBnLookupVersion((v) => v + 1)),
    [],
  );
  const firstPath = useRef(location.pathname);
  useEffect(() => {
    if (!sync) {
      let alive = true;
      const load = () => {
        loadResolvers().then(() => {
          if (alive) setLoaded(true);
        });
      };
      // 12 Dec 2026 perf: the seo chunk is ~194 KB gz and was
      // downloading+parsing during first paint on every landing,
      // even though the prerendered head tags are already correct
      // for the initial route. Defer the first load to idle; an SPA
      // navigation before then loads it immediately (new route =
      // new tags needed now).
      let idleId: number | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      if (location.pathname !== firstPath.current) {
        load();
      } else if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(load, { timeout: 4000 });
      } else {
        timer = setTimeout(load, 2500);
      }
      return () => {
        alive = false;
        if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
        if (timer !== undefined) clearTimeout(timer);
      };
    }
  }, [sync, location.pathname]);
  if (!sync) return null;
  const seo = sync.resolveRouteSeo(location.pathname, lang) ?? sync.resolveFallbackSeo(location.pathname, lang);
  if (!seo) return null;
  const stripped = stripLangPrefix(location.pathname);
  return (
    <SeoHead
      title={seo.title}
      description={seo.description}
      canonical={seo.canonical}
      lang={stripped.lang ?? lang}
      ogType={seo.ogType}
      ogImage={seo.ogImage}
      robots={seo.robots}
      jsonLd={seo.jsonLd}
    />
  );
}
