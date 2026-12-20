// Eduvelto — URL parser (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Breaks a URL into its protocol, host, port, path, query parameters and
// fragment, with every parameter decoded in a table. Uses the browser's
// own URL rules (the URL API), so the result is what a browser would
// actually request. Pure logic, unit-testable in Node.

export interface UrlQueryParam {
  name: string;
  value: string;
}

export interface ParsedUrl {
  input: string;
  /** True when no scheme was typed and https:// was assumed. */
  assumedScheme: boolean;
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  host: string;
  port: string;
  /** The protocol default (443 for https, 80 for http) when no port is given. */
  defaultPort: string;
  pathname: string;
  search: string;
  params: UrlQueryParam[];
  fragment: string;
}

const DEFAULT_PORTS: Record<string, string> = {
  'https:': '443',
  'http:': '80',
  'ftp:': '21',
  'ws:': '80',
  'wss:': '443',
};

function tryParse(text: string): URL | null {
  try {
    return new URL(text);
  } catch {
    return null;
  }
}

/**
 * Parse a URL. A bare address with no scheme is read as https://
 * (and that is reported via assumedScheme). Returns null when the text
 * is not a URL even with https:// added.
 */
export function parseUrl(raw: string): ParsedUrl | null {
  const input = raw.trim();
  if (input.length === 0) return null;
  // The URL API silently DELETES tabs/newlines anywhere in the text,
  // so "https://exa\tmple.com" would be reported as example.com — a
  // different host than the one pasted. Reject embedded whitespace
  // instead of rewriting the address.
  if (/\s/.test(input)) return null;
  let url = tryParse(input);
  let assumedScheme = false;
  // "example.com:8080/x" parses as protocol "example.com:" — that is
  // a host:port typed without a scheme, not a scheme.
  if (url && url.protocol !== 'http:' && url.protocol !== 'https:' && /^[^\s/:]+:\d+(\/|$)/.test(input)) {
    url = tryParse(`https://${input}`);
    assumedScheme = true;
  }
  if (!url && /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(input)) {
    // A scheme was typed but the address still does not parse
    // (e.g. "https://" alone): assuming https:// again would
    // invent a host named "https" instead of reporting invalid.
    return null;
  }
  if (!url) {
    url = tryParse(`https://${input}`);
    assumedScheme = true;
  }
  if (!url) return null;
  const params: UrlQueryParam[] = [];
  url.searchParams.forEach((value, name) => {
    params.push({ name, value });
  });
  return {
    input,
    assumedScheme,
    protocol: url.protocol,
    username: url.username,
    password: url.password,
    hostname: url.hostname,
    host: url.host,
    port: url.port,
    defaultPort: url.port === '' ? DEFAULT_PORTS[url.protocol] ?? '' : '',
    pathname: url.pathname,
    search: url.search,
    params,
    fragment: url.hash.startsWith('#') ? url.hash.slice(1) : url.hash,
  };
}

function csvCell(value: string): string {
  // Spreadsheet formula injection: a leading =, +, -, @ or | can run
  // as a formula, including when hidden behind spaces/tabs.
  const guarded =
    /^[ \t]*[=+\-@|]/.test(value) && !/^-\d+(\.\d+)?$/.test(value.trim()) ? `'${value}` : value;
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

/** CSV export of the parts table plus one row per query parameter. */
export function urlPartsToCsv(parts: ParsedUrl): string {
  const lines = ['part,value'];
  const rows: Array<[string, string]> = [
    ['protocol', parts.protocol],
    ['username', parts.username],
    ['host', parts.host],
    ['port', parts.port === '' ? parts.defaultPort : parts.port],
    ['path', parts.pathname],
    ['query', parts.search],
    ['fragment', parts.fragment],
  ];
  for (const [part, value] of rows) {
    lines.push(`${part},${csvCell(value)}`);
  }
  for (const p of parts.params) {
    lines.push(`${csvCell(`param:${p.name}`)},${csvCell(p.value)}`);
  }
  return lines.join('\n');
}
