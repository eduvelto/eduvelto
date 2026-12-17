// Eduvelto — Extract URLs logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Finds every web link in a block of text
// and lists them one per line. A link starts with http://, https://,
// ftp:// or www. and runs to the next space. A full stop or comma
// after it is left out, and a closing bracket is kept only when the
// link opened one, as in many Wikipedia addresses. Bare domains such
// as example.com are NOT found — a link needs its scheme or www.,
// which avoids mistaking file names and abbreviations for links.
// Nothing is visited or opened; the text is only read. A Bangla
// danda or curly closing quote after a link is trimmed like a
// full stop, and deduping ignores scheme/host letter case.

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
    if ('.,;:!?*|\u0964\u0965\u2026\u00bb\u201d\u2019\u203a'.includes(last)) {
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
      // Scheme and host are case-insensitive, the path is not:
      // HTTPS://Example.COM/Path duplicates https://example.com/Path
      // but not https://example.com/path.
      const key = item.replace(
        /^((?:https?|ftp):\/\/|www\.)([^/?#]*)/i,
        (_m, scheme: string, host: string) => {
          const at = host.lastIndexOf('@');
          const user = at >= 0 ? host.slice(0, at + 1) : '';
          const rest = at >= 0 ? host.slice(at + 1) : host;
          return scheme.toLowerCase() + user + rest.toLowerCase();
        },
      );
      if (seen.has(key)) {
        duplicatesRemoved += 1;
        continue;
      }
      seen.add(key);
      unique.push(item);
    }
    items = unique;
  }
  if (sort === 'az') items = [...items].sort((a, b) => a.localeCompare(b));
  else if (sort === 'za') items = [...items].sort((a, b) => b.localeCompare(a));
  return { items, found: found.length, duplicatesRemoved };
}
