// Eduvelto — phased 8-language strings (owner order 28 Nov 2026).
//
// SHORT UI STRINGS ONLY for the phased scope: the homepage, the core
// pages (/tools, /free-quiz, /about, /support, /contact), the header
// chrome, the tool-page shell and the top-20 tools' main labels and
// buttons. Long guide/FAQ prose stays bn/en (guides are NOT translated
// in this phase).
//
// MECHANISM: keyed by the EXACT English string. LanguageContext's t()
// (and the standalone t() in strings.ts) consults this table first
// when the active language is one of the six phased languages; a miss
// falls back to the English string, then Bangla — so nothing ever
// renders blank or a raw key, and no call site needs editing: every
// existing t({ bn, en }) call picks the translation up automatically.
// Tool titles/descriptions/crumbs do NOT live here — they are per-slug
// data in src/lib/toolsMetaI18n.ts (consulted by resolveRouteSeo,
// ToolsDetailPage and the tools hub).
//
// HONESTY: only strings in these tables (plus toolsMetaI18n.ts) are
// translated. Everything else on a phased page renders in English
// (the fallback), never in a guessed language. Never claim all tools
// are in 8 languages — only the phased scope is.
//
// SPEED SPLIT (15 Dec 2026): the six tables live in ./phased/<lang>.ts
// and are dynamic-imported ONLY when that language is active. Before,
// all six (~94 KB source) shipped in the entry chunk to every bn/en
// visitor. This module is the light registry: phasedString() reads
// the in-memory cache (English fallback until the table arrives —
// LanguageProvider re-renders when loadPhasedStrings resolves).
// SSR/prerender registers all tables synchronously from
// ./phased/all.ts via registerPhasedStrings (entry-server), so
// static /es, /ar, … HTML keeps its translated chrome.

export type PhasedLang = 'hi' | 'ar' | 'es' | 'pt' | 'fr' | 'id';

export const PHASED_LANGS: readonly PhasedLang[] = ['hi', 'ar', 'es', 'pt', 'fr', 'id'];

export function isPhasedLang(code: string): code is PhasedLang {
  return (PHASED_LANGS as readonly string[]).includes(code);
}

const cache: Partial<Record<PhasedLang, Record<string, string>>> = {};
const pending: Partial<Record<PhasedLang, Promise<void>>> = {};
const listeners = new Set<() => void>();

/** SSR/prerender + tests: register tables synchronously. */
export function registerPhasedStrings(
  tables: Partial<Record<PhasedLang, Record<string, string>>>,
): void {
  for (const lang of PHASED_LANGS) {
    const table = tables[lang];
    if (table) cache[lang] = table;
  }
}

/** True when the language's table is already in memory. */
export function phasedStringsLoaded(lang: string): boolean {
  return !isPhasedLang(lang) || cache[lang] !== undefined;
}

/** Subscribe to "a phased table arrived" (LanguageProvider re-render). */
export function onPhasedStringsLoaded(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

// Removed locales (owner order 22 Dec 2026, bn/en only): no phased
// table is ever loaded again, so the six tables ship in no bundle.
// The data files stay in the repo (dormant, unreferenced) — deleting
// them is a separate cleanup, not needed for the site to be bn/en.
const LOADERS: Partial<Record<PhasedLang, () => Promise<{ default: Record<string, string> }>>> = {};

/** Load one language's table (no-op for bn/en or when already loaded). */
export function loadPhasedStrings(lang: string): Promise<void> {
  if (!isPhasedLang(lang) || cache[lang] || !LOADERS[lang]) return Promise.resolve();
  pending[lang] ??= LOADERS[lang]!()
    .then((m) => {
      cache[lang] = m.default;
      for (const cb of listeners) cb();
    })
    .catch(() => {
      // Chunk failed (offline / stale deploy): English fallback stays;
      // allow a later retry instead of caching the failure forever.
      delete pending[lang];
    });
  return pending[lang];
}

/** Look up a translated UI string. Miss → English → Bangla. Never blank. */
export function phasedString(lang: string, en: string, bn: string): string {
  if (isPhasedLang(lang)) {
    const hit = cache[lang]?.[en];
    if (hit) return hit;
    return en || bn;
  }
  return lang === 'bn' ? bn : en || bn;
}
