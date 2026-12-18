// Type declarations for functions/[[path]].js (Cloudflare Pages
// Function, plain JS). Mirrors the prerender.d.mts precedent: the file
// itself runs under Pages/Node; this file types its exported API for
// the vitest suite + `tsc --noEmit`. Keep the two in sync.

export function isKnownRoute(cleanPath: string): boolean;
export function onRequest(context: any): Promise<Response>;
export function notFoundResponse(context: any, url: URL): Promise<Response>;
export function __resetDictionaryCacheForTests(): void;
