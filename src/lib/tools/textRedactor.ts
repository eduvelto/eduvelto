// Eduvelto — Text Redactor engine (Privacy batch, 6 Dec 2026).
//
// Mirrors printxpdf.com/tools/text-redactor: hides email addresses,
// phone numbers, card-like numbers, IP addresses and web links in
// text before it is shared, as labels ([EMAIL]), as [REDACTED], or
// as solid blocks that keep the original length.
//
// Patterns, not meaning: it matches the shape of the data —
// something@domain for emails, 13 to 19 digits for card numbers,
// four numbers from 0 to 255 for IPv4, and formatted numbers of
// 7 to 15 digits for phones. It does not recognise names, street
// addresses or anything without a fixed pattern, so the result must
// still be read through before sharing.

export type RedactKind = 'email' | 'phone' | 'card' | 'ip' | 'url';
export type RedactStyle = 'label' | 'redacted' | 'block';

export interface RedactOptions {
  emails?: boolean;
  phones?: boolean;
  cards?: boolean;
  ips?: boolean;
  urls?: boolean;
  /** 'label' (default): [EMAIL], [PHONE] …; 'redacted': [REDACTED]; 'block': █ keeping the length. */
  style?: RedactStyle;
}

export interface RedactResult {
  text: string;
  counts: Record<RedactKind, number>;
  total: number;
}

export const REDACT_LABELS: Record<RedactKind, string> = {
  email: '[EMAIL]',
  phone: '[PHONE]',
  card: '[CARD]',
  ip: '[IP]',
  url: '[URL]',
};

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"')\]]+/;
const IPV4_RE = /\b(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\b/;
/** 13–19 digits, optionally grouped with spaces or dashes (card style). */
const CARD_RE = /(?:\d[ -]?){13,19}/;
/** Formatted phone candidate: optional +, digits grouped with spaces, dashes, dots or brackets. */
const PHONE_RE = /(?:\+\d{1,3}[ .-]?)?(?:\(?\d{1,5}\)?[ .-]?){2,}\d{1,5}/;

const COMBINED_RE = new RegExp(
  `(?<email>${EMAIL_RE.source})|(?<url>${URL_RE.source})|(?<ip>${IPV4_RE.source})|(?<card>${CARD_RE.source})|(?<phone>${PHONE_RE.source})`,
  'g',
);

function countDigits(text: string): number {
  return text.replace(/\D/g, '').length;
}

/**
 * Validate a phone candidate. Plain runs of fewer than 10 digits
 * with no spaces or + are left alone, so order numbers and dates
 * are not hidden. Formatted numbers need 7–15 digits. Dates such
 * as 2026-12-06 (8 digits, dashes only) are left alone, and so are
 * space-separated dates such as 2026 12 06 or 06 12 2026.
 */
function isPhoneCandidate(text: string): boolean {
  const digits = countDigits(text);
  if (digits < 7 || digits > 15) return false;
  if (digits < 10 && !text.startsWith('+') && !/[ ()]/.test(text)) return false;
  // A dotted quad (999.999.999.999) is an address shape, not a phone —
  // a valid one is already caught as an IP; an invalid one stays visible.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(text)) return false;
  const groups = text.replace(/^[+(]/, '').split(/[^0-9]+/).filter(Boolean);
  const isYear = (g: string) => /^(19|20)\d\d$/.test(g);
  if (groups.length === 3) {
    const [a, b, c] = groups;
    if (isYear(a) && b.length <= 2 && c.length <= 2) return false;
    if (isYear(c) && a.length <= 2 && b.length <= 2) return false;
  }
  return true;
}

/** Validate a card candidate: 13–19 digits, not part of a longer run. */
function isCardCandidate(text: string): boolean {
  const trimmed = text.replace(/[ -]+$/, '');
  const digits = countDigits(trimmed);
  return digits >= 13 && digits <= 19;
}

function replacement(kind: RedactKind, original: string, style: RedactStyle): string {
  if (style === 'redacted') return '[REDACTED]';
  if (style === 'block') return '█'.repeat([...original].length);
  return REDACT_LABELS[kind];
}

/**
 * Redact the enabled kinds in `text`. A single pass keeps matches
 * from overlapping (a card number is never also read as a phone).
 * Returns the redacted text plus how many of each kind were hidden.
 */
export function redactText(text: string, options: RedactOptions = {}): RedactResult {
  const enabled: Record<RedactKind, boolean> = {
    email: options.emails ?? true,
    phone: options.phones ?? true,
    card: options.cards ?? true,
    ip: options.ips ?? true,
    url: options.urls ?? true,
  };
  const style = options.style ?? 'label';
  const counts: Record<RedactKind, number> = { email: 0, phone: 0, card: 0, ip: 0, url: 0 };

  const out = text.replace(COMBINED_RE, (match, _p1, _p2, _p3, _p4, _p5, _offset, _full, groups) => {
    const g = groups as Record<string, string | undefined>;
    let kind: RedactKind | null = null;
    if (g.email !== undefined) kind = 'email';
    else if (g.url !== undefined) kind = 'url';
    else if (g.ip !== undefined) kind = 'ip';
    else if (g.card !== undefined) kind = 'card';
    else if (g.phone !== undefined) kind = 'phone';
    if (kind === null || !enabled[kind]) return match;

    if (kind === 'card') {
      if (!isCardCandidate(match)) return match;
      // A trailing separator belongs to the text, not the number.
      const trimmed = match.replace(/[ -]+$/, '');
      counts.card += 1;
      return replacement('card', trimmed, style) + match.slice(trimmed.length);
    }
    if (kind === 'phone') {
      if (!isPhoneCandidate(match)) return match;
      counts.phone += 1;
      return replacement('phone', match, style);
    }
    if (kind === 'url') {
      // Trailing punctuation is sentence punctuation, not the link.
      const trimmed = match.replace(/[.,;:!?]+$/, '');
      counts.url += 1;
      return replacement('url', trimmed, style) + match.slice(trimmed.length);
    }
    counts[kind] += 1;
    return replacement(kind, match, style);
  });

  return { text: out, counts, total: counts.email + counts.phone + counts.card + counts.ip + counts.url };
}

/** True when the text contains any enabled kind (for the empty-state hint). */
export function hasSensitiveData(text: string, options: RedactOptions = {}): boolean {
  return redactText(text, options).total > 0;
}
