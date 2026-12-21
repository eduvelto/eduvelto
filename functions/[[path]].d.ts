// Type declarations for functions/[[path]].js (Cloudflare Pages
// Function, plain JS). Mirrors the prerender.d.mts precedent: the file
// itself runs under Pages/Node; this file types its exported API for
// the vitest suite + `tsc --noEmit`. Keep the two in sync.

export function isKnownRoute(cleanPath: string): boolean;
export function normalizeCanonicalPath(pathname: string): string;
export function onRequest(context: any): Promise<Response>;
export function notFoundResponse(context: any, url: URL): Promise<Response>;
export function __resetDictionaryCacheForTests(): void;
export function dictionaryRelatedSlugs(
  data: Record<string, [string, string, string, string, string, string, number]>,
  slug: string,
  limit?: number,
): string[];
export type DictionaryEnrichmentTuple = [
  string,
  Array<[string, string]>,
  Array<[string, string]>,
  string,
  string[],
  string[],
  // Stage A ex2 / ex2Bn / usageBn (quality-v7); optional so
  // pre-existing 6-tuples in tests stay valid.
  string?,
  string?,
  string?,
  // Curated related words (synonyms batch 156, 21 Dec 2026).
  Array<[string, string]>?,
];
export function buildDictionaryWordPage(
  shell: string,
  lang: string,
  slug: string,
  entry: [
    string,
    string,
    string,
    string,
    string,
    string,
    number,
    (DictionaryEnrichmentTuple | null)?,
  ],
  related?: { slug: string; word: string; bn: string }[],
): string;
// Slice D technical batch (18 Dec 2026).
export function resolveConvertPairEdge(
  slug: string,
): { from: string; to: string; sitemap: boolean } | null;
export function isNoindexPath(cleanPath: string): boolean;
export function isNoindexFollowPath(cleanPath: string): boolean;
export function applyNoindexToHtml(html: string, cleanPath: string): string;
export function withSecurityHeaders(response: Response, cleanPath: string): Promise<Response>;

export declare const RISKY_TOOL_SLUGS: string[];
export declare const UNPUBLISHED_TOOL_SLUGS: string[];
export declare const UNDER_150_WORD_NOINDEX_PATHS: string[];
