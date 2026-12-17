/**
 * JSON Formatter — pure logic. Parses with JSON.parse and re-prints;
 * invalid JSON returns a readable error instead of throwing into the UI.
 *
 * Depth upgrade 17 Dec 2026 (slice B): error line/column derived
 * from the parser position, structure statistics (keys, depth,
 * value-type counts, byte size), and duplicate-key detection —
 * JSON.parse silently keeps only the last value of a repeated key,
 * so the checker scans the source text itself.
 */
export interface JsonCheck {
  valid: boolean;
  error?: string;
  /** 1-based line of the parse error, when the parser reports a position. */
  line?: number;
  /** 1-based column of the parse error, when known. */
  column?: number;
}

const stripBom = (text: string): string => text.replace(/^\uFEFF/, '');

function lineColumnAt(text: string, position: number): { line: number; column: number } {
  const upto = text.slice(0, Math.max(0, Math.min(position, text.length)));
  const lines = upto.split('\n');
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

/**
 * Index of the first JSON syntax error, or null if none is found.
 * Modern V8 messages often carry no position at all ("Unexpected
 * token '}' ... is not valid JSON"), so this small recursive-descent
 * scanner locates the error itself. It only runs after JSON.parse
 * has already rejected the text, to point at the offending spot.
 */
export function findJsonErrorPosition(text: string): number | null {
  const body = stripBom(text);
  let i = 0;
  const fail = (at: number): never => { throw at; };
  const skipWs = (): void => { while (i < body.length && /[ \t\n\r]/.test(body[i])) i++; };
  const parseString = (): void => {
    i++; // opening quote
    while (i < body.length) {
      const ch = body[i];
      if (ch === '"') { i++; return; }
      if (ch === '\\') {
        const esc = body[i + 1];
        if (esc === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(body.slice(i + 2, i + 6))) fail(i);
          i += 6;
        } else if ('"\\/bfnrt'.includes(esc ?? '')) {
          i += 2;
        } else {
          fail(i);
        }
      } else if (ch < ' ') {
        fail(i); // raw control character in a string
      } else {
        i++;
      }
    }
    fail(body.length); // unterminated string
  };
  const parseNumber = (): void => {
    const match = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(body.slice(i));
    if (!match) fail(i);
    i += (match as RegExpExecArray)[0].length;
  };
  const parseValue = (depth: number): void => {
    if (depth > 500) fail(i);
    skipWs();
    const ch = body[i];
    if (ch === undefined) fail(i);
    if (ch === '{') {
      i++;
      skipWs();
      if (body[i] === '}') { i++; return; }
      for (;;) {
        skipWs();
        if (body[i] !== '"') fail(i);
        parseString();
        skipWs();
        if (body[i] !== ':') fail(i);
        i++;
        parseValue(depth + 1);
        skipWs();
        if (body[i] === ',') { i++; continue; }
        if (body[i] === '}') { i++; return; }
        fail(i);
      }
    }
    if (ch === '[') {
      i++;
      skipWs();
      if (body[i] === ']') { i++; return; }
      for (;;) {
        parseValue(depth + 1);
        skipWs();
        if (body[i] === ',') { i++; continue; }
        if (body[i] === ']') { i++; return; }
        fail(i);
      }
    }
    if (ch === '"') { parseString(); return; }
    if (ch === '-' || (ch >= '0' && ch <= '9')) { parseNumber(); return; }
    for (const literal of ['true', 'false', 'null']) {
      if (body.startsWith(literal, i)) { i += literal.length; return; }
    }
    fail(i);
  };
  try {
    parseValue(0);
    skipWs();
    return i < body.length ? i : null; // trailing content
  } catch (at) {
    return typeof at === 'number' ? at : null;
  }
}

export function validateJson(text: string): JsonCheck {
  if (text.trim() === '') return { valid: false, error: 'Empty input — paste some JSON first.' };
  const body = stripBom(text);
  try {
    JSON.parse(body);
    return { valid: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON.';
    // V8: "... at position 42 (line 3 column 5)" or older "... at position 42".
    const lineCol = /line (\d+) column (\d+)/.exec(message);
    if (lineCol) {
      return { valid: false, error: message, line: Number(lineCol[1]), column: Number(lineCol[2]) };
    }
    const pos = /at position (\d+)/.exec(message);
    if (pos) {
      const { line, column } = lineColumnAt(body, Number(pos[1]));
      return { valid: false, error: message, line, column };
    }
    const scanned = findJsonErrorPosition(body);
    if (scanned !== null) {
      const { line, column } = lineColumnAt(body, scanned);
      return { valid: false, error: message, line, column };
    }
    return { valid: false, error: message };
  }
}

export function formatJson(text: string, indent: number | string = 2): string {
  const parsed: unknown = JSON.parse(stripBom(text));
  return JSON.stringify(parsed, null, indent);
}

export function minifyJson(text: string): string {
  return JSON.stringify(JSON.parse(stripBom(text)));
}

export function sortJsonKeys(text: string, indent: number | string = 2): string {
  const parsed: unknown = JSON.parse(stripBom(text));
  const sortDeep = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortDeep);
    if (value !== null && typeof value === 'object') {
      // Null-prototype object so a "__proto__" key is kept as data
      // instead of silently setting the prototype and vanishing.
      const out: Record<string, unknown> = Object.create(null);
      for (const key of Object.keys(value as Record<string, unknown>).sort()) {
        out[key] = sortDeep((value as Record<string, unknown>)[key]);
      }
      return out;
    }
    return value;
  };
  return JSON.stringify(sortDeep(parsed), null, indent);
}

export interface JsonStats {
  /** UTF-8 byte size of the input text. */
  bytes: number;
  lines: number;
  /** Total object keys at every level. */
  keys: number;
  /** Deepest nesting level; a bare value is depth 1. */
  maxDepth: number;
  rootType: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  objects: number;
  arrays: number;
  strings: number;
  numbers: number;
  booleans: number;
  nulls: number;
}

function typeOf(value: unknown): JsonStats['rootType'] {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value as JsonStats['rootType'];
}

/** Structure statistics, or null when the text is not valid JSON. */
export function jsonStats(text: string): JsonStats | null {
  if (text.trim() === '') return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripBom(text));
  } catch {
    return null;
  }
  const stats: JsonStats = {
    bytes: new TextEncoder().encode(text).length,
    lines: text.split('\n').length,
    keys: 0,
    maxDepth: 0,
    rootType: typeOf(parsed),
    objects: 0,
    arrays: 0,
    strings: 0,
    numbers: 0,
    booleans: 0,
    nulls: 0,
  };
  // Iterative walk so deeply nested JSON cannot overflow the stack.
  const stack: Array<{ value: unknown; depth: number }> = [{ value: parsed, depth: 1 }];
  while (stack.length > 0) {
    const { value, depth } = stack.pop() as { value: unknown; depth: number };
    if (depth > stats.maxDepth) stats.maxDepth = depth;
    const kind = typeOf(value);
    if (kind === 'object') {
      stats.objects++;
      const entries = Object.entries(value as Record<string, unknown>);
      stats.keys += entries.length;
      for (const [, v] of entries) stack.push({ value: v, depth: depth + 1 });
    } else if (kind === 'array') {
      stats.arrays++;
      for (const v of value as unknown[]) stack.push({ value: v, depth: depth + 1 });
    } else if (kind === 'string') stats.strings++;
    else if (kind === 'number') stats.numbers++;
    else if (kind === 'boolean') stats.booleans++;
    else stats.nulls++;
  }
  return stats;
}

/**
 * Keys repeated inside the same object, as dotted paths (e.g.
 * "user.name"). JSON.parse keeps only the last value, so a repeated
 * key silently loses data — this scan of the source text finds them.
 * Returns [] for invalid JSON (validateJson reports that separately).
 */
export function findDuplicateKeys(text: string): string[] {
  const body = stripBom(text);
  try {
    JSON.parse(body);
  } catch {
    return [];
  }
  const duplicates: string[] = [];
  interface Frame {
    kind: 'object' | 'array';
    keys: Set<string>;
    /** Path segment from the parent (key name or [index]). */
    segment: string;
    index: number;
    /** In an object: the key whose value is being read, if any. */
    pendingKey: string | null;
    expectingKey: boolean;
  }
  const stack: Frame[] = [];
  const pathOf = (extra?: string): string => {
    const parts = stack.map((f) => f.segment).filter((s) => s !== '');
    if (extra) parts.push(extra);
    return parts.join('.').replace(/\.\[/g, '[');
  };
  let i = 0;
  const readString = (): string => {
    // body[i] is the opening quote; JSON.parse already validated the
    // text, so the closing quote and escapes are well-formed.
    let j = i + 1;
    while (body[j] !== '"') {
      if (body[j] === '\\') j++;
      j++;
    }
    const raw = body.slice(i, j + 1);
    i = j + 1;
    try {
      return JSON.parse(raw) as string;
    } catch {
      return raw.slice(1, -1);
    }
  };
  const valueDone = (): void => {
    const top = stack[stack.length - 1];
    if (!top) return;
    if (top.kind === 'array') top.index++;
    else { top.pendingKey = null; top.expectingKey = true; }
  };
  while (i < body.length) {
    const ch = body[i];
    if (ch === '"') {
      const top = stack[stack.length - 1];
      const str = readString();
      if (top && top.kind === 'object' && top.expectingKey) {
        if (top.keys.has(str)) duplicates.push(pathOf(str));
        top.keys.add(str);
        top.pendingKey = str;
        top.expectingKey = false;
      } else {
        valueDone();
      }
    } else if (ch === '{' || ch === '[') {
      const parent = stack[stack.length - 1];
      const segment = !parent
        ? ''
        : parent.kind === 'array'
          ? `[${parent.index}]`
          : (parent.pendingKey ?? '');
      stack.push({
        kind: ch === '{' ? 'object' : 'array',
        keys: new Set(),
        segment,
        index: 0,
        pendingKey: null,
        expectingKey: ch === '{',
      });
      i++;
    } else if (ch === '}' || ch === ']') {
      stack.pop();
      i++;
      valueDone();
    } else if (ch === ':' || ch === ',' || /\s/.test(ch)) {
      i++;
    } else {
      // number / true / false / null literal
      while (i < body.length && !/[\s,\]}]/.test(body[i])) i++;
      valueDone();
    }
  }
  return duplicates;
}
