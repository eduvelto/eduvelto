// Eduvelto — UTM Builder engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Adds campaign tags to a link — utm_source, utm_medium,
// utm_campaign, utm_term and utm_content — so analytics can tell
// where visits came from. Existing utm tags are replaced, other
// parameters and the #section stay in place. Values are lowercased
// with underscores by default, so "Email" and "email" do not become
// two sources in reports. Pure functions only: no network, no
// storage, no DOM.

export interface UtmFields {
  /** The page address, with or without https://. */
  url: string;
  /** Where the visit comes from, such as newsletter. Required. */
  source: string;
  /** What kind, such as email. */
  medium: string;
  /** Which promotion. */
  campaign: string;
  /** A paid keyword. Optional. */
  term?: string;
  /** Which link in a message. Optional. */
  content?: string;
}

export interface BuildUtmResult {
  /** The tagged link, or null when the input was not usable. */
  url: string | null;
  /** Why the link could not be built, if it could not. */
  error?: 'url-required' | 'url-invalid' | 'source-required';
}

/**
 * Normalise a utm value: lower case, spaces become underscores, and
 * repeated underscores collapse to one — so reports stay consistent.
 */
export function normalizeUtmValue(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/**
 * Build a tagged link. Existing utm tags are replaced; the page's own
 * parameters and #section stay in place. A bare address with no
 * scheme is read as https://.
 */
export function buildUtmUrl(fields: UtmFields, normalize = true): BuildUtmResult {
  const urlRaw = fields.url.trim();
  if (urlRaw.length === 0) return { url: null, error: 'url-required' };
  // A tagged link is pasted into posts and messages, so only real
  // web addresses are accepted: http/https with a dotted host (or
  // localhost). Without this, "javascript:…", "mailto:…" and bare
  // words like "hello" were happily "tagged" (13 Dec 2026 QA).
  if (/\s/.test(urlRaw)) return { url: null, error: 'url-invalid' };
  let parsed: URL;
  try {
    parsed = new URL(urlRaw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      // "example.com:8080/x" parses with protocol "example.com:" —
      // that is a host:port typed without a scheme, not a scheme.
      if (!/^[^\s/:]+:\d+(\/|$)/.test(urlRaw)) return { url: null, error: 'url-invalid' };
      parsed = new URL(`https://${urlRaw}`);
    }
  } catch {
    try {
      parsed = new URL(`https://${urlRaw}`);
    } catch {
      return { url: null, error: 'url-invalid' };
    }
  }
  const host = parsed.hostname;
  if (host !== 'localhost' && !host.includes('.') && !host.includes(':')) {
    return { url: null, error: 'url-invalid' };
  }
  const value = (v: string): string => (normalize ? normalizeUtmValue(v) : v.trim());
  const source = value(fields.source);
  if (source.length === 0) return { url: null, error: 'source-required' };
  const medium = value(fields.medium);
  const campaign = value(fields.campaign);
  const term = value(fields.term ?? '');
  const content = value(fields.content ?? '');

  // A tagged link is pasted into posts and messages: never carry
  // embedded credentials (https://user:secret@host) into it.
  parsed.username = '';
  parsed.password = '';
  const params = parsed.searchParams;
  // Replace existing utm tags in any letter case (UTM_SOURCE=old must
  // not survive beside the new utm_source — analytics may read either).
  for (const name of [...params.keys()]) {
    if ((UTM_KEYS as readonly string[]).includes(name.toLowerCase())) params.delete(name);
  }
  const set = (key: (typeof UTM_KEYS)[number], v: string) => {
    if (v.length > 0) params.set(key, v);
  };
  set('utm_source', source);
  set('utm_medium', medium);
  set('utm_campaign', campaign);
  set('utm_term', term);
  set('utm_content', content);
  return { url: parsed.toString() };
}
