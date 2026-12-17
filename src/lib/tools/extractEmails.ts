// Eduvelto — Extract Emails logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Finds every email address in a block of
// text and lists them one per line. An address is a name, an @ sign
// and a domain with a dot. Plus signs, dots and accented letters in
// the name are recognised, and a full stop that ends a sentence is
// not taken as part of the address. Duplicates can be removed,
// ignoring case, and the list can be sorted.
//
// This only finds text shaped like an email address — it cannot tell
// whether a mailbox exists, and it does not find addresses written
// as "name at example dot com".

export type ExtractSort = 'none' | 'az' | 'za';

export interface ExtractEmailsOptions {
  /** Drop repeats, ignoring case. Default true. */
  dedupe?: boolean;
  /** Sort the list. Default 'none' (order found in the text). */
  sort?: ExtractSort;
}

export interface ExtractEmailsResult {
  items: string[];
  /** Addresses found before deduping. */
  found: number;
  /** Repeats dropped by deduping. */
  duplicatesRemoved: number;
}

/**
 * Email pattern: Unicode-aware local part and domain. The trailing
 * `[\p{L}]{2,}` keeps a sentence-final full stop out of the match —
 * "mail ana@example.com." matches "ana@example.com", not the dot.
 */
// \p{M} (combining marks) included so Bangla addresses match whole.
const EMAIL_RE = /[\p{L}\p{M}\p{N}._%+'-]+@[\p{L}\p{M}\p{N}.-]+\.[\p{L}]{2,}/gu;

function isPlausibleEmail(email: string): boolean {
  const [local, domain] = email.split('@');
  if (!local || !domain) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (local.startsWith("'") || local.endsWith("'")) return false;
  return domain
    .split('.')
    .every((label) => label !== '' && !label.startsWith('-') && !label.endsWith('-'));
}

export function extractEmails(text: string, options?: ExtractEmailsOptions): ExtractEmailsResult {
  const dedupe = options?.dedupe ?? true;
  const sort = options?.sort ?? 'none';
  // A quotation apostrophe glued to the front ("'ana@x.com'") is
  // punctuation, not part of the mailbox — strip it instead of
  // dropping the address. An apostrophe INSIDE the name
  // (o'brien@x.com) is part of it and is kept; a leading dot stays
  // implausible and is dropped, as before.
  const found = (text.match(EMAIL_RE) ?? [])
    .map((m) => m.replace(/^'+/, ''))
    .filter(isPlausibleEmail);
  let items = [...found];
  let duplicatesRemoved = 0;
  if (dedupe) {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const item of items) {
      const key = item.toLowerCase();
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
