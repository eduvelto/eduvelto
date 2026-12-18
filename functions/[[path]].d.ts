// Type declarations for functions/[[path]].js (Cloudflare Pages
// Function, plain JS). Mirrors the prerender.d.mts precedent: the file
// itself runs under Pages/Node; this file types its exported API for
// the vitest suite + `tsc --noEmit`. Keep the two in sync.

export function isKnownRoute(cleanPath: string): boolean;
export function onRequest(context: any): Promise<Response>;
export function notFoundResponse(context: any, url: URL): Promise<Response>;
export function __resetDictionaryCacheForTests(): void;
export function buildDictionaryWordPage(
  shell: string,
  lang: string,
  slug: string,
  entry: [string, string, string, string, string, string, number],
): string;
// Slice D technical batch (18 Dec 2026).
export function isNoindexPath(cleanPath: string): boolean;
export function applyNoindexToHtml(html: string, cleanPath: string): string;
export function withSecurityHeaders(response: Response, cleanPath: string): Promise<Response>;
