// Eduvelto — URL Cleaner engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Removes tracking parameters from links — utm tags, fbclid, gclid,
// msclkid, mc_eid, HubSpot and Matomo tags, and share codes from
// YouTube, X, Amazon and TikTok — leaving everything else in the
// address exactly as it was. Short codes such as si or ref are
// removed only on the sites where they are known to be tracking.
// Short links are never expanded (that would mean visiting the
// link); only the text of the address is changed. Pure functions
// only: no network, no storage, no DOM.

/** Tracking parameter names removed from every site (lowercase). */
export const TRACKING_PARAMS: ReadonlySet<string> = new Set([
  // UTM campaign tags (any utm_* name is removed — see isTrackingParam).
  'fbclid',
  'fb_action_ids',
  'fb_action_types',
  'fb_source',
  'gclid',
  'gclsrc',
  'gbraid',
  'wbraid',
  'dclid',
  'srsltid',
  'msclkid',
  'mc_eid',
  'mc_cid',
  '_ga',
  '_gid',
  '_gac',
  '_gcl_au',
  'yclid',
  'twclid',
  'li_fat_id',
  'igshid',
  'igsh',
  'vero_id',
  'vero_conv',
  '_hsenc',
  '_hsmi',
  'hsctatracking',
  'pk_campaign',
  'pk_source',
  'pk_kwd',
  'pk_medium',
  'pk_content',
  'pk_cid',
  'pk_uid',
  'piwik_campaign',
  'piwik_source',
  'piwik_kwd',
  'piwik_medium',
]);

/**
 * Share codes removed only on the site where they are known to be
 * tracking. Keyed by the host suffix they apply to.
 */
export const HOST_TRACKING_PARAMS: Readonly<Record<string, readonly string[]>> = {
  'youtube.com': ['si'],
  'youtu.be': ['si'],
  'amazon.com': ['ref', 'ref_'],
  'amazon.co.uk': ['ref', 'ref_'],
  'amazon.in': ['ref', 'ref_'],
  'x.com': ['s'],
  'twitter.com': ['s'],
  'tiktok.com': [
    '_t',
    '_r',
    'is_from_webapp',
    'sender_device',
    'sender_web_id',
    'sec_uid',
    'social_share_type',
    'u_code',
    'ug_btm',
    'tt_from',
    'is_copy_url',
    'share_app_id',
    'share_item_id',
    'enable_tour',
  ],
};

function hostTrackingParams(hostname: string): ReadonlySet<string> {
  const host = hostname.toLowerCase();
  const names = new Set<string>();
  for (const [domain, params] of Object.entries(HOST_TRACKING_PARAMS)) {
    if (host === domain || host.endsWith(`.${domain}`)) {
      for (const p of params) names.add(p);
    }
  }
  return names;
}

function isTrackingParam(name: string, hostname: string): boolean {
  const lower = name.toLowerCase();
  if (lower.startsWith('utm_')) return true;
  if (TRACKING_PARAMS.has(lower)) return true;
  return hostTrackingParams(hostname).has(lower);
}

export interface CleanUrlResult {
  /** The cleaned link (unchanged when nothing was removed). */
  url: string;
  /** Tracking parameter names that were removed, in link order. */
  removed: string[];
}

/**
 * Remove tracking parameters from one link. A link with no scheme is
 * read as https:// and returned without a scheme, so nothing else in
 * the address changes. Unparseable text is returned unchanged.
 */
export function cleanUrl(raw: string): CleanUrlResult {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { url: raw, removed: [] };
  const hadScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    try {
      parsed = new URL(`https://${trimmed}`);
    } catch {
      return { url: raw, removed: [] };
    }
  }
  const removed: string[] = [];
  const params = parsed.searchParams;
  for (const name of [...params.keys()]) {
    if (isTrackingParam(name, parsed.hostname)) {
      removed.push(name);
      params.delete(name);
    }
  }
  let url = parsed.toString();
  if (!hadScheme && url.startsWith('https://')) url = url.slice('https://'.length);
  return { url, removed };
}

export interface CleanTextResult {
  /** The text with its links cleaned (surrounding text untouched). */
  output: string;
  /** How many links were found in the text. */
  linksFound: number;
  /** How many links had at least one tracking parameter removed. */
  linksCleaned: number;
  /** Total tracking parameters removed. */
  paramsRemoved: number;
}

const URL_IN_TEXT_RE = /(?:https?:\/\/|www\.)[^\s<>"')\]]+/g;

/** Peel sentence punctuation off the end of a link found in text. */
function peelTrailingPunctuation(match: string): { url: string; tail: string } {
  let end = match.length;
  while (end > 0 && '.,;:!।'.includes(match[end - 1])) end -= 1;
  // An unmatched closing bracket belongs to the sentence, not the link.
  if (end > 0 && match[end - 1] === ')' && !match.slice(0, end).includes('(')) end -= 1;
  return { url: match.slice(0, end), tail: match.slice(end) };
}

/**
 * Clean every link in a piece of text — one per line, or links inside
 * a message. The surrounding text is kept; only the links change.
 */
export function cleanTextWithUrls(text: string): CleanTextResult {
  let linksFound = 0;
  let linksCleaned = 0;
  let paramsRemoved = 0;
  const output = text.replace(URL_IN_TEXT_RE, (match) => {
    const { url, tail } = peelTrailingPunctuation(match);
    if (url.length === 0) return match;
    linksFound += 1;
    const cleaned = cleanUrl(url);
    if (cleaned.removed.length > 0) {
      linksCleaned += 1;
      paramsRemoved += cleaned.removed.length;
      return cleaned.url + tail;
    }
    return match;
  });
  return { output, linksFound, linksCleaned, paramsRemoved };
}
