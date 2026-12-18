// Eduvelto — tool below-the-fold content registry (Phase 3.1,
// 18 Dec 2026).
//
// ToolsDetailPage renders the slim registry meta at once and
// dynamic-imports the heavy prose (toolsMetaDetails + toolsGuides)
// at idle on the client, so the tool UI is never blocked by ~1 MB
// of guide text. That idle load never runs in renderToString, so
// prerendered tool pages shipped WITHOUT their guide, FAQ and
// below-the-fold sections — and without the FAQPage JSON-LD that
// describes them.
//
// This registry is the SSR half of that split, following the
// seoCore resolver-registry pattern: entry-server.tsx registers
// the heavy modules' lookup functions synchronously before
// render(), and ToolsDetailPage reads them synchronously when
// present. The client bundle never includes entry-server, so
// registration never happens there and the idle dynamic-import
// path is unchanged. This module imports TYPES only — the heavy
// data modules stay out of every client chunk that imports it.

import type { FullToolMeta } from './toolsMetaDetails';
import type { ToolGuideSections } from './toolsGuides';

export type ToolContentResolvers = {
  toolMetaFull: (slug: string) => FullToolMeta | undefined;
  toolGuideBySlug: (slug: string) => { guideBn: string; guideEn: string } | undefined;
  toolGuideSectionsBySlug: (slug: string) => ToolGuideSections | undefined;
};

export type RegisteredToolContent = {
  fullMeta: FullToolMeta | undefined;
  guide: { guideBn: string; guideEn: string } | undefined;
  guideSections: ToolGuideSections | undefined;
};

let registered: ToolContentResolvers | null = null;

/** SSR only (entry-server.tsx): make the heavy tool prose
 *  resolvable synchronously during renderToString so prerendered
 *  tool pages carry their guide/FAQ/sections in static HTML. */
export function registerToolContent(resolvers: ToolContentResolvers): void {
  registered = resolvers;
}

/** The synchronously-registered content for a tool slug, or null
 *  when nothing is registered (every client render — the idle
 *  dynamic import in ToolsDetailPage owns that path). */
export function registeredToolContent(slug: string): RegisteredToolContent | null {
  if (!registered) return null;
  return {
    fullMeta: registered.toolMetaFull(slug),
    guide: registered.toolGuideBySlug(slug),
    guideSections: registered.toolGuideSectionsBySlug(slug),
  };
}
