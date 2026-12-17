// Eduvelto — Curl to Fetch converter (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Turns a curl command into JavaScript fetch code: method, headers,
// body, form fields, basic login, cookies and user agent. Quotes and
// line continuations are split the way a shell reads them (single
// quotes, double quotes, $'...' strings, backslash-newline). Options
// with no fetch equivalent are reported as notes instead of being
// silently dropped. Pure logic, unit-testable in Node.

export type CurlNoteCode =
  | 'insecure'
  | 'cookie-browser'
  | 'user-agent-browser'
  | 'redirects-default'
  | 'timeout-abort'
  | 'compressed-auto'
  | 'file-upload-formdata'
  | 'upload-file'
  | 'data-file'
  | 'unknown-option'
  | 'output-ignored'
  | 'verbose-ignored'
  | 'http-version-ignored'
  | 'fail-ignored';

export interface CurlNote {
  code: CurlNoteCode;
  option?: string;
}

export interface CurlHeader {
  name: string;
  value: string;
}

export interface CurlFormField {
  name: string;
  value: string;
  isFile: boolean;
}

export type CurlBodyKind = 'json' | 'text' | 'urlencoded' | 'form' | null;

export interface ParsedCurl {
  url: string;
  method: string;
  headers: CurlHeader[];
  body: string | null;
  bodyKind: CurlBodyKind;
  formFields: CurlFormField[];
  notes: CurlNote[];
}

/**
 * Split a shell command into words the way bash does: single quotes are
 * literal, double quotes keep backslash escapes for $ ` " \ and newline,
 * $'...' decodes \n \t \\ \' \x41 and \u0041, and a backslash-newline
 * is a line continuation. Quotes can appear in the middle of a word.
 */
export function tokenizeCurl(command: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let hasToken = false;
  let i = 0;
  const n = command.length;

  const readSingleQuoted = (): void => {
    i += 1; // opening '
    while (i < n && command[i] !== "'") {
      current += command[i];
      i += 1;
    }
    if (i < n) i += 1; // closing '
  };

  const readDoubleQuoted = (): void => {
    i += 1; // opening "
    while (i < n && command[i] !== '"') {
      const ch = command[i];
      if (ch === '\\' && i + 1 < n && '$`"\\\n'.includes(command[i + 1])) {
        if (command[i + 1] !== '\n') current += command[i + 1];
        i += 2;
      } else {
        current += ch;
        i += 1;
      }
    }
    if (i < n) i += 1; // closing "
  };

  const readAnsiCQuoted = (): void => {
    i += 2; // $'
    while (i < n && command[i] !== "'") {
      const ch = command[i];
      if (ch === '\\' && i + 1 < n) {
        const next = command[i + 1];
        const simple: Record<string, string> = {
          n: '\n',
          t: '\t',
          r: '\r',
          a: '\u0007',
          b: '\b',
          f: '\f',
          v: '\v',
          '\\': '\\',
          "'": "'",
        };
        if (next in simple) {
          current += simple[next];
          i += 2;
        } else if (next === 'x' && /^x[0-9a-fA-F]{1,2}/.test(command.slice(i + 1, i + 4))) {
          const hex = command.slice(i + 2).match(/^[0-9a-fA-F]{1,2}/)?.[0] ?? '';
          current += String.fromCharCode(Number.parseInt(hex, 16));
          i += 2 + hex.length;
        } else if (next === 'u' && /^u[0-9a-fA-F]{4}/.test(command.slice(i + 1, i + 6))) {
          current += String.fromCharCode(Number.parseInt(command.slice(i + 2, i + 6), 16));
          i += 6;
        } else {
          current += next;
          i += 2;
        }
      } else {
        current += ch;
        i += 1;
      }
    }
    if (i < n) i += 1; // closing '
  };

  while (i < n) {
    const ch = command[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
      i += 1;
    } else if (ch === "'") {
      hasToken = true;
      readSingleQuoted();
    } else if (ch === '"') {
      hasToken = true;
      readDoubleQuoted();
    } else if (ch === '$' && command[i + 1] === "'") {
      hasToken = true;
      readAnsiCQuoted();
    } else if (ch === '\\' && i + 1 < n) {
      if (command[i + 1] === '\n') {
        i += 2; // line continuation — starts no token
      } else {
        hasToken = true;
        current += command[i + 1];
        i += 2;
      }
    } else {
      hasToken = true;
      current += ch;
      i += 1;
    }
  }
  if (hasToken) tokens.push(current);
  return tokens;
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += alphabet[b0 >> 2];
    out += alphabet[((b0 & 0x03) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? alphabet[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    out += i + 2 < bytes.length ? alphabet[b2 & 0x3f] : '=';
  }
  return out;
}

const VALUE_OPTIONS: Record<string, string> = {
  '-X': 'method',
  '--request': 'method',
  '-H': 'header',
  '--header': 'header',
  '-d': 'data',
  '--data': 'data',
  '--data-raw': 'data-raw',
  '--data-binary': 'data',
  '--data-ascii': 'data',
  '--data-urlencode': 'urlencode',
  '--json': 'json',
  '-F': 'form',
  '--form': 'form',
  '-u': 'user',
  '--user': 'user',
  '-A': 'user-agent',
  '--user-agent': 'user-agent',
  '-b': 'cookie',
  '--cookie': 'cookie',
  '-e': 'referer',
  '--referer': 'referer',
  '--url': 'url',
  '--max-time': 'max-time',
  '--connect-timeout': 'connect-timeout',
  '-o': 'output',
  '--output': 'output',
  '-T': 'upload-file',
  '--upload-file': 'upload-file',
};

function setHeader(headers: CurlHeader[], name: string, value: string): void {
  const idx = headers.findIndex((h) => h.name.toLowerCase() === name.toLowerCase());
  if (idx >= 0) headers[idx] = { name: headers[idx].name, value };
  else headers.push({ name, value });
}

function headerValue(headers: CurlHeader[], name: string): string | null {
  const found = headers.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return found ? found.value : null;
}

/** Parse a curl command. Returns null when the text is not a curl command. */
export function parseCurl(command: string): ParsedCurl | null {
  const tokens = tokenizeCurl(command);
  if (tokens.length === 0) return null;
  const first = tokens[0];
  if (first !== 'curl' && !first.endsWith('/curl')) return null;

  const parsed: ParsedCurl = {
    url: '',
    method: '',
    headers: [],
    body: null,
    bodyKind: null,
    formFields: [],
    notes: [],
  };
  let explicitMethod: string | null = null;
  let getMode = false;
  let headMode = false;
  let jsonMode = false;
  let uploadMode = false;
  let urlencodedMode = false;
  const dataParts: string[] = [];
  let positionalOnly = false;

  const addNote = (code: CurlNoteCode, option?: string): void => {
    if (!parsed.notes.some((n) => n.code === code && n.option === option)) {
      parsed.notes.push({ code, option });
    }
  };

  const applyValueOption = (kind: string, value: string): void => {
    switch (kind) {
      case 'method':
        explicitMethod = value.toUpperCase();
        break;
      case 'header': {
        const colon = value.indexOf(':');
        if (colon >= 0) {
          setHeader(parsed.headers, value.slice(0, colon).trim(), value.slice(colon + 1).trim());
        }
        break;
      }
      case 'data':
        // curl reads @file from disk (except --data-raw); fetch cannot,
        // so the generated body would be the file name, not its contents.
        if (value.startsWith('@')) addNote('data-file', value);
        dataParts.push(value);
        break;
      case 'data-raw':
        dataParts.push(value);
        break;
      case 'urlencode':
        urlencodedMode = true;
        if (value.startsWith('@') || /^[^=]+@/.test(value)) {
          addNote('data-file', value);
          dataParts.push(value);
        } else if (!value.includes('=')) {
          // Bare content: curl percent-encodes the whole value.
          dataParts.push(encodeURIComponent(value));
        } else {
          dataParts.push(value);
        }
        break;
      case 'json':
        jsonMode = true;
        dataParts.push(value);
        break;
      case 'form': {
        const eq = value.indexOf('=');
        if (eq >= 0) {
          const name = value.slice(0, eq);
          // Drop curl modifiers such as ;type=image/png or ;filename=x.png
          // so they do not end up inside the generated field value.
          const rest = value.slice(eq + 1).split(/;(?=(?:type|filename|headers)=)/)[0];
          parsed.formFields.push({ name, value: rest.startsWith('@') ? rest.slice(1) : rest, isFile: rest.startsWith('@') });
        }
        break;
      }
      case 'user':
        setHeader(parsed.headers, 'Authorization', `Basic ${toBase64(value)}`);
        break;
      case 'user-agent':
        setHeader(parsed.headers, 'User-Agent', value);
        addNote('user-agent-browser');
        break;
      case 'cookie':
        setHeader(parsed.headers, 'Cookie', value);
        addNote('cookie-browser');
        break;
      case 'referer':
        setHeader(parsed.headers, 'Referer', value);
        break;
      case 'url':
        if (parsed.url === '') parsed.url = value;
        break;
      case 'max-time':
      case 'connect-timeout':
        addNote('timeout-abort', kind);
        break;
      case 'output':
        addNote('output-ignored', kind);
        break;
      case 'upload-file':
        uploadMode = true;
        addNote('upload-file', value);
        break;
      default:
        break;
    }
  };

  let i = 1;
  while (i < tokens.length) {
    const token = tokens[i];
    if (!positionalOnly && token === '--') {
      positionalOnly = true;
      i += 1;
      continue;
    }
    if (!positionalOnly && token.startsWith('--')) {
      const eq = token.indexOf('=');
      const name = eq >= 0 ? token.slice(0, eq) : token;
      const attached = eq >= 0 ? token.slice(eq + 1) : null;
      if (name in VALUE_OPTIONS) {
        const kind = VALUE_OPTIONS[name];
        let value = attached;
        if (value === null) {
          i += 1;
          value = tokens[i] ?? '';
        }
        applyValueOption(kind, value);
      } else if (name === '--get' || name === '-G') {
        getMode = true;
      } else if (name === '--head') {
        headMode = true;
      } else if (name === '--insecure' || name === '-k') {
        addNote('insecure', name);
      } else if (name === '--location' || name === '-L') {
        addNote('redirects-default', name);
      } else if (name === '--compressed') {
        addNote('compressed-auto', name);
      } else if (name === '--fail') {
        addNote('fail-ignored', name);
      } else if (name === '--silent' || name === '--verbose' || name === '-s' || name === '-v') {
        addNote('verbose-ignored', name);
      } else if (name === '--http1.0' || name === '--http1.1' || name === '--http2' || name === '--http3') {
        addNote('http-version-ignored', name);
      } else {
        addNote('unknown-option', name);
      }
      i += 1;
      continue;
    }
    if (!positionalOnly && token.startsWith('-') && token.length > 1 && !/^-?\d/.test(token)) {
      // Short-option bundle: -sS, -XPOST, -H'...'.
      let j = 1;
      let consumedNext = false;
      while (j < token.length) {
        const short = `-${token[j]}`;
        if (short in VALUE_OPTIONS) {
          const kind = VALUE_OPTIONS[short];
          let value = token.slice(j + 1);
          if (value.length === 0) {
            i += 1;
            value = tokens[i] ?? '';
            consumedNext = true;
          }
          applyValueOption(kind, value);
          break;
        }
        if (short === '-G') getMode = true;
        else if (short === '-I') headMode = true;
        else if (short === '-L') addNote('redirects-default', short);
        else if (short === '-k') addNote('insecure', short);
        else if (short === '-s' || short === '-v') addNote('verbose-ignored', short);
        else addNote('unknown-option', short);
        j += 1;
      }
      if (consumedNext) {
        // i already advanced to the value token; fall through to i += 1 below.
      }
      i += 1;
      continue;
    }
    if (parsed.url === '') parsed.url = token;
    i += 1;
  }

  if (parsed.formFields.length > 0) {
    parsed.bodyKind = 'form';
    for (const field of parsed.formFields) {
      if (field.isFile) addNote('file-upload-formdata', field.name);
    }
  } else if (dataParts.length > 0) {
    const joined = dataParts.join('&');
    parsed.body = joined;
    if (jsonMode) {
      parsed.bodyKind = 'json';
      if (headerValue(parsed.headers, 'Content-Type') === null) {
        setHeader(parsed.headers, 'Content-Type', 'application/json');
      }
    } else if (urlencodedMode) {
      parsed.bodyKind = 'urlencoded';
      if (headerValue(parsed.headers, 'Content-Type') === null) {
        setHeader(parsed.headers, 'Content-Type', 'application/x-www-form-urlencoded');
      }
    } else {
      const trimmed = joined.trim();
      if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
          JSON.parse(trimmed);
          parsed.bodyKind = 'json';
        } catch {
          parsed.bodyKind = 'text';
        }
      } else {
        parsed.bodyKind = 'text';
      }
    }
  }

  if (getMode && parsed.body !== null) {
    const sep = parsed.url.includes('?') ? '&' : '?';
    parsed.url = `${parsed.url}${sep}${parsed.body}`;
    parsed.body = null;
    parsed.bodyKind = null;
  }

  parsed.method = explicitMethod ?? (headMode ? 'HEAD' : uploadMode ? 'PUT' : parsed.body !== null || parsed.bodyKind === 'form' ? 'POST' : 'GET');
  return parsed;
}

function jsString(value: string): string {
  return JSON.stringify(value);
}

function indentBlock(text: string, spaces: number): string {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line.length > 0 ? pad + line : line))
    .join('\n');
}

export interface CurlToFetchOptions {
  prettyJson?: boolean;
  style?: 'async' | 'then';
}

export interface CurlToFetchResult {
  code: string;
  notes: CurlNote[];
  url: string;
  method: string;
}

/**
 * Convert a curl command to fetch code. Returns null when the command is
 * not a curl command or has no URL.
 */
export function curlToFetch(command: string, options: CurlToFetchOptions = {}): CurlToFetchResult | null {
  const parsed = parseCurl(command);
  if (!parsed || parsed.url === '') return null;
  const prettyJson = options.prettyJson ?? true;
  const style = options.style ?? 'async';

  const lines: string[] = [];
  if (parsed.bodyKind === 'form') {
    lines.push('const formData = new FormData();');
    for (const field of parsed.formFields) {
      if (field.isFile) {
        lines.push(`// TODO: attach the file for "${field.name}" — e.g. from an <input type="file">`);
        lines.push(`formData.append(${jsString(field.name)}, /* file: ${field.value} */);`);
      } else {
        lines.push(`formData.append(${jsString(field.name)}, ${jsString(field.value)});`);
      }
    }
    lines.push('');
  }

  const optionLines: string[] = [];
  if (parsed.method !== 'GET' || parsed.headers.length > 0 || parsed.body !== null || parsed.bodyKind === 'form') {
    optionLines.push(`method: ${jsString(parsed.method)},`);
  }
  if (parsed.headers.length > 0) {
    const headerLines = parsed.headers.map((h) => `${jsString(h.name)}: ${jsString(h.value)},`);
    optionLines.push('headers: {');
    optionLines.push(indentBlock(headerLines.join('\n'), 2));
    optionLines.push('},');
  }
  if (parsed.bodyKind === 'form') {
    optionLines.push('body: formData,');
  } else if (parsed.body !== null) {
    if (parsed.bodyKind === 'json') {
      try {
        const obj = JSON.parse(parsed.body.trim());
        const pretty = prettyJson ? JSON.stringify(obj, null, 2) : JSON.stringify(obj);
        optionLines.push(`body: JSON.stringify(${indentBlock(pretty, 2).trimStart()}),`);
      } catch {
        optionLines.push(`body: ${jsString(parsed.body)},`);
      }
    } else if (parsed.bodyKind === 'urlencoded' && /^[^=&]+=[^&]*(&[^=&]+=[^&]*)*$/.test(parsed.body)) {
      const pairs = parsed.body.split('&').map((pair) => {
        const eq = pair.indexOf('=');
        return [pair.slice(0, eq), pair.slice(eq + 1)];
      });
      const entries = pairs.map(([k, v]) => {
        let key = k;
        let val = v;
        try {
          key = decodeURIComponent(k.replace(/\+/g, ' '));
          val = decodeURIComponent(v.replace(/\+/g, ' '));
        } catch {
          // keep raw on bad encoding
        }
        return `${jsString(key)}: ${jsString(val)},`;
      });
      optionLines.push('body: new URLSearchParams({');
      optionLines.push(indentBlock(entries.join('\n'), 2));
      optionLines.push('}).toString(),');
    } else {
      optionLines.push(`body: ${jsString(parsed.body)},`);
    }
  }

  const fetchCall =
    optionLines.length > 0
      ? `fetch(${jsString(parsed.url)}, {\n${indentBlock(optionLines.join('\n'), 2)}\n})`
      : `fetch(${jsString(parsed.url)})`;

  if (style === 'then') {
    lines.push(`${fetchCall}`);
    lines.push('  .then((response) => response.json())');
    lines.push('  .then((data) => console.log(data));');
  } else {
    lines.push(`const response = await ${fetchCall};`);
    lines.push('const data = await response.json();');
  }

  if (parsed.notes.length > 0) {
    lines.push('');
    const noteText: Record<CurlNoteCode, string> = {
      insecure: '--insecure has no fetch equivalent; the browser always checks certificates.',
      'cookie-browser': 'The Cookie header cannot be set from a web page; the browser sends its own cookies.',
      'user-agent-browser': 'The User-Agent header cannot be set from a web page; it works as-is in Node.js.',
      'redirects-default': 'fetch follows redirects by default.',
      'timeout-abort': 'No fetch timeout option; use an AbortController with setTimeout.',
      'compressed-auto': 'fetch handles compression automatically.',
      'file-upload-formdata': 'A file field needs a real File object; attach it from a file input.',
      'upload-file': '--upload-file needs a request body built from the file; read it and pass it as body.',
      'data-file': 'curl reads this @file from disk; fetch cannot, so replace the body with the file contents.',
      'unknown-option': 'This curl option has no fetch equivalent.',
      'output-ignored': 'Output goes to the response value instead of a file.',
      'verbose-ignored': 'Silent/verbose only affect curl’s own output.',
      'http-version-ignored': 'fetch does not let you pick the HTTP version.',
      'fail-ignored': '--fail only changes curl’s exit code.',
    };
    for (const note of parsed.notes) {
      lines.push(`// Note: ${noteText[note.code]}${note.option ? ` (${note.option})` : ''}`);
    }
  }

  return { code: lines.join('\n'), notes: parsed.notes, url: parsed.url, method: parsed.method };
}
