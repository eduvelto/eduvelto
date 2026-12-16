// Eduvelto — Extract URLs logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Finds every web link in a block of text
// and lists them one per line. A link starts with http://, https://,
// ftp:// or www. and runs to the next space. A full stop or comma
// after it is left out, and a closing bracket is kept only when the
// link opened one, as in many Wikipedia addresses. Bare domains such
// as example.com are NOT found — a link needs its scheme or www.,
// which avoids mistaking file names and abbreviations for links.
// Nothing is visited or opened; the text is only read.

export type ExtractSort = 'none' | 'az' | 'za';

export interface ExtractUrlsOptions {
  /** Drop repeats. Default true (duplicates are removed by default). */
  dedupe?: boolean;
  /** Sort the list. Default 'none' (order found in the text). */
  sort?: ExtractSort;
}

export interface ExtractUrlsResult {
  items: string[];
  /** Links found before deduping. */
  found: number;
  /** Repeats dropped by deduping. */
  duplicatesRemoved: number;
}

const URL_RE = /(?:https?|ftp):\/\/[^\s<>"']+|www\.[^\s<>"']+/gi;

/**
 * Trim sentence punctuation off the tail of a matched URL. A closing
 * bracket or parenthesis is dropped only when the URL did not open
 * one — so "...(band)" keeps its ")" but "(see https://x/y)." loses
 * the trailing ")." pair.
 */
export function trimUrlTail(url: string): string {
  let out = url;
  for (;;) {
    const last = out[out.length - 1];
    if (last === undefined) return out;
    if ('.,;:!?*'.includes(last)) {
      out = out.slice(0, -1);
      continue;
    }
    if (last === ')') {
      const opens = (out.match(/\(/g) ?? []).length;
      const closes = (out.match(/\)/g) ?? []).length;
      if (closes > opens) {
        out = out.slice(0, -1);
        continue;
      }
    }
    if (last === ']') {
      const opens = (out.match(/\[/g) ?? []).length;
      const closes = (out.match(/\]/g) ?? []).length;
      if (closes > opens) {
        out = out.slice(0, -1);
        continue;
      }
    }
    if (last === '}') {
      const opens = (out.match(/\{/g) ?? []).length;
      const closes = (out.match(/\}/g) ?? []).length;
      if (closes > opens) {
        out = out.slice(0, -1);
        continue;
      }
    }
    return out;
  }
}

export function extractUrls(text: string, options?: ExtractUrlsOptions): ExtractUrlsResult {
  const dedupe = options?.dedupe ?? true;
  const sort = options?.sort ?? 'none';
  const raw = text.match(URL_RE) ?? [];
  const found = raw
    .map(trimUrlTail)
    // Drop scheme-only scraps like "https://" with no host after them.
    .filter((u) => /^(?:(?:https?|ftp):\/\/|www\.)[\p{L}\p{N}]/iu.test(u));
  let items = [...found];
  let duplicatesRemoved = 0;
  if (dedupe) {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const item of items) {
      if (seen.has(item)) {
        duplicatesRemoved += 1;
        continue;
      }
      seen.add(item);
      unique.push(item);
    }
    items = unique;
  }
  if (sort === 'az') items = [...items].sort((a, b) => a.localeCompare(b));
  else if (sort === 'za') items = [...items].sort((a, b) => b.localeCompare(a));
  return { items, found: found.length, duplicatesRemoved };
}
