// Eduvelto — strict JSON parser shared by the data tools (depth-9,
// 17 Dec 2026). JSON.parse silently keeps the last duplicate key and
// rounds integers past 2^53 (a long ID comes back changed), and a
// number like 1e999 becomes Infinity. Those are data loss, so this
// parser rejects them with a line/column instead. Grammar is plain
// RFC 8259; objects are null-prototype so "__proto__" stays a key.

export class JsonStrictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JsonStrictError';
  }
}

export function parseJsonStrict(rawText: string): unknown {
  const text = rawText.replace(/^\uFEFF/, '');
  let pos = 0;
  const len = text.length;

  const fail = (message: string, at = pos): never => {
    const before = text.slice(0, at);
    const line = before.split('\n').length;
    const column = at - before.lastIndexOf('\n');
    throw new JsonStrictError(`${message} (line ${line}, column ${column}).`);
  };
  const skipWs = (): void => {
    while (pos < len && (text[pos] === ' ' || text[pos] === '\t' || text[pos] === '\n' || text[pos] === '\r')) pos += 1;
  };

  const parseString = (): string => {
    // text[pos] === '"'
    pos += 1;
    let out = '';
    while (pos < len) {
      const ch = text[pos];
      if (ch === '"') {
        pos += 1;
        return out;
      }
      if (ch === '\\') {
        const esc = text[pos + 1];
        const simple: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
        if (esc === 'u') {
          const hex = text.slice(pos + 2, pos + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail('Invalid \\u escape in string', pos);
          out += String.fromCharCode(Number.parseInt(hex, 16));
          pos += 6;
        } else if (esc !== undefined && esc in simple) {
          out += simple[esc];
          pos += 2;
        } else {
          fail('Invalid escape in string', pos);
        }
        continue;
      }
      if (ch < ' ') fail('Unescaped control character in string', pos);
      out += ch;
      pos += 1;
    }
    return fail('Unclosed string');
  };

  const parseNumber = (): number => {
    const start = pos;
    const match = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(pos));
    if (!match) return fail('Invalid number', start);
    const token = match[0];
    pos += token.length;
    const value = Number(token);
    if (!Number.isFinite(value)) {
      fail(`Number ${token} is too large and would become Infinity — write it as a quoted string`, start);
    }
    // A plain integer literal past the safe range would be rounded.
    if (!/[.eE]/.test(token) && !Number.isSafeInteger(value)) {
      fail(`Integer ${token} is too large to keep exactly — write it as a quoted string`, start);
    }
    return value;
  };

  const parseValue = (depth: number): unknown => {
    if (depth > 500) fail('JSON is nested too deeply');
    skipWs();
    if (pos >= len) fail('Unexpected end of JSON');
    const ch = text[pos];
    if (ch === '{') {
      pos += 1;
      const obj: Record<string, unknown> = Object.create(null);
      skipWs();
      if (text[pos] === '}') {
        pos += 1;
        return obj;
      }
      for (;;) {
        skipWs();
        if (text[pos] !== '"') fail('Expected a quoted key in object');
        const keyAt = pos;
        const key = parseString();
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          fail(`Duplicate key "${key}" — one of the values would be lost`, keyAt);
        }
        skipWs();
        if (text[pos] !== ':') fail(`Expected : after key "${key}"`);
        pos += 1;
        obj[key] = parseValue(depth + 1);
        skipWs();
        if (text[pos] === ',') {
          pos += 1;
          continue;
        }
        if (text[pos] === '}') {
          pos += 1;
          return obj;
        }
        fail('Expected , or } in object');
      }
    }
    if (ch === '[') {
      pos += 1;
      const arr: unknown[] = [];
      skipWs();
      if (text[pos] === ']') {
        pos += 1;
        return arr;
      }
      for (;;) {
        arr.push(parseValue(depth + 1));
        skipWs();
        if (text[pos] === ',') {
          pos += 1;
          continue;
        }
        if (text[pos] === ']') {
          pos += 1;
          return arr;
        }
        fail('Expected , or ] in array');
      }
    }
    if (ch === '"') return parseString();
    if (ch === '-' || (ch >= '0' && ch <= '9')) return parseNumber();
    if (text.startsWith('true', pos)) { pos += 4; return true; }
    if (text.startsWith('false', pos)) { pos += 5; return false; }
    if (text.startsWith('null', pos)) { pos += 4; return null; }
    return fail(`Unexpected character "${ch}"`);
  };

  const value = parseValue(0);
  skipWs();
  if (pos < len) fail('Unexpected content after the JSON value');
  return value;
}
