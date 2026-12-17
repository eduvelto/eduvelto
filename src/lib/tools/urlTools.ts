/**
 * URL Encoder & Decoder + UTM builder — pure functions.
 * encodeURIComponent / decodeURIComponent, with a clear error on bad input.
 */
/**
 * scope 'component' (default) encodes every special character, for a
 * single query value. scope 'full' keeps the URL structure (: / ? & =)
 * intact and encodes only spaces, Bangla and other unsafe characters,
 * for a whole link.
 */
export function encodeUrl(text: string, scope: 'component' | 'full' = 'component'): string {
  try {
    return scope === 'full' ? encodeURI(text) : encodeURIComponent(text);
  } catch {
    // A lone surrogate (broken half of an emoji) makes the platform
    // encoder throw a raw URIError — surface a readable message.
    throw new Error('This text cannot be URL-encoded — it contains a broken character. Remove it and try again.');
  }
}

export function decodeUrl(text: string, plusAsSpace = false): string {
  try {
    // In form data (application/x-www-form-urlencoded) "+" means a
    // space; in a plain URL it is a literal plus. Opt-in only, and
    // %2B still decodes to a real "+" either way.
    return decodeURIComponent(plusAsSpace ? text.replace(/\+/g, ' ') : text);
  } catch {
    throw new Error('Not a valid percent-encoded URL — check for a lone % sign.');
  }
}

export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

export function buildUtmUrl(baseUrl: string, utm: UtmParams): string {
  let url: URL;
  try {
    url = new URL(baseUrl.trim());
  } catch {
    throw new Error('Enter a full URL starting with http:// or https:// first.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Enter a full URL starting with http:// or https:// first.');
  }
  if (utm.source) url.searchParams.set('utm_source', utm.source);
  if (utm.medium) url.searchParams.set('utm_medium', utm.medium);
  if (utm.campaign) url.searchParams.set('utm_campaign', utm.campaign);
  if (utm.term) url.searchParams.set('utm_term', utm.term);
  if (utm.content) url.searchParams.set('utm_content', utm.content);
  return url.toString();
}

export function parseUrlParts(raw: string): { protocol: string; host: string; path: string; query: string; hash: string } | null {
  try {
    const url = new URL(raw.trim());
    return { protocol: url.protocol, host: url.host, path: url.pathname, query: url.search, hash: url.hash };
  } catch {
    return null;
  }
}
