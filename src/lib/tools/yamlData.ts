// Eduvelto — shared YAML engine (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic, no browser APIs and no new dependency:
// a JSON->YAML emitter with the source page's cautious quoting rules,
// and a YAML->JSON parser for the common subset (maps, lists, nesting,
// comments, quoted strings, block scalars, flow collections) following
// YAML 1.2 core scalar rules. Anchors, aliases, merge keys, tags and
// multi-document files are rejected with a line number, as the source
// page promises.

export class YamlParseError extends Error {
  readonly line: number;
  constructor(message: string, line: number) {
    super(line > 0 ? `Line ${line}: ${message}` : message);
    this.name = 'YamlParseError';
    this.line = line;
  }
}

// ---------------------------------------------------------------- emitter

const BOOL_LIKE = new Set([
  'y', 'n', 'yes', 'no', 'on', 'off', 'true', 'false',
  'Y', 'N', 'Yes', 'No', 'On', 'Off', 'True', 'False',
  'YES', 'NO', 'ON', 'OFF', 'TRUE', 'FALSE',
]);

function needsQuotes(value: string): boolean {
  if (value === '') return true;
  if (value !== value.trim()) return true;
  if (BOOL_LIKE.has(value)) return true;
  if (value === 'null' || value === 'Null' || value === 'NULL' || value === '~') return true;
  if (/^-?(0|[1-9][0-9]*)$/.test(value)) return true;
  if (/^0[0-9]+$/.test(value)) return true; // e.g. "012" must stay a string
  if (/^-?\d+\.\d+$/.test(value)) return true; // e.g. "1.0" / "1.10" stay strings
  // Anything else the parser resolves as a number must stay a string:
  // exponents, hex/octal, leading +, .5, 5., digit groups, .inf/.nan.
  if (/^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$/.test(value) && /[.eE]/.test(value)) return true;
  if (/^[-+]?[0-9][0-9_]*$/.test(value)) return true;
  if (/^0x[0-9a-fA-F_]+$/.test(value) || /^0o[0-7_]+$/.test(value)) return true;
  if (/^[-+]?\.(inf|Inf|INF)$/.test(value) || /^\.(nan|NaN|NAN)$/.test(value)) return true;
  if (value === '---' || value === '...') return true; // document markers
  if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(value)) return true;
  if (/[:#]/.test(value) && /[:#]\s/.test(value)) return true;
  if (value.includes(': ') || value.endsWith(':')) return true;
  if (/\s#/.test(value)) return true; // "a #b" would read back as "a" + comment
  if (/[\x00-\x08\x0b\x0c\x0d\x0e-\x1f\x7f\t]/.test(value)) return true;
  return false;
}

function yamlScalar(value: string): string {
  // Multiline values normally take the block path in emitYaml; a key
  // (or an unsafe block, below) reaches here and must be quoted, or
  // the raw newline would break the document structure.
  if (value.includes('\n')) return JSON.stringify(value);
  return needsQuotes(value) ? JSON.stringify(value) : value;
}

/**
 * A literal block (|) only round-trips when no line is blank, has
 * trailing spaces, or looks like a comment, and the first line is not
 * indented — the parser drops blank/comment lines before block
 * scalars are read. Anything else is written double-quoted instead.
 */
function blockSafe(value: string): boolean {
  const lines = value.replace(/\n$/, '').split('\n');
  if (lines[0].startsWith(' ')) return false;
  return lines.every(
    (line) => line !== '' && line === line.trimEnd() && !/^\s*#/.test(line) && !/\s#/.test(line),
  );
}

function emitYaml(value: unknown, indent: number, out: string[]): void {
  const pad = ' '.repeat(indent);
  if (value === null || value === undefined) {
    out.push(`${pad}null`);
    return;
  }
  if (typeof value === 'boolean' || typeof value === 'number') {
    out.push(`${pad}${String(value)}`);
    return;
  }
  if (typeof value === 'string') {
    if (value.includes('\n') && !blockSafe(value)) {
      out.push(`${pad}${JSON.stringify(value)}`);
      return;
    }
    if (value.includes('\n')) {
      const chomp = value.endsWith('\n') ? '' : '-';
      out.push(`${pad}|${chomp}`);
      for (const line of value.replace(/\n$/, '').split('\n')) out.push(`${pad}  ${line}`);
      return;
    }
    out.push(`${pad}${yamlScalar(value)}`);
    return;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      out.push(`${pad}[]`);
      return;
    }
    for (const item of value) {
      if (item !== null && typeof item === 'object') {
        const sub: string[] = [];
        emitYaml(item, indent + 2, sub);
        if (sub.length > 0) {
          out.push(`${pad}- ${sub[0].trimStart()}`);
          for (const line of sub.slice(1)) out.push(line);
        } else {
          out.push(`${pad}-`);
        }
      } else if (typeof item === 'string' && item.includes('\n') && blockSafe(item)) {
        const chomp = item.endsWith('\n') ? '' : '-';
        out.push(`${pad}- |${chomp}`);
        for (const line of item.replace(/\n$/, '').split('\n')) out.push(`${pad}  ${line}`);
      } else {
        out.push(`${pad}- ${scalarInline(item)}`);
      }
    }
    return;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) {
    out.push(`${pad}{}`);
    return;
  }
  for (const [key, val] of entries) {
    const keyText = yamlScalar(key);
    if (val !== null && typeof val === 'object') {
      if (Array.isArray(val) && val.length === 0) {
        out.push(`${pad}${keyText}: []`);
      } else if (!Array.isArray(val) && Object.keys(val).length === 0) {
        out.push(`${pad}${keyText}: {}`);
      } else {
        out.push(`${pad}${keyText}:`);
        emitYaml(val, indent + 2, out);
      }
    } else if (typeof val === 'string' && val.includes('\n') && blockSafe(val)) {
      const chomp = val.endsWith('\n') ? '' : '-';
      out.push(`${pad}${keyText}: |${chomp}`);
      for (const line of val.replace(/\n$/, '').split('\n')) out.push(`${pad}  ${line}`);
    } else {
      out.push(`${pad}${keyText}: ${scalarInline(val)}`);
    }
  }
}

function scalarInline(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  return yamlScalar(String(value));
}

/** Convert a JSON value to clean, readable YAML (source quoting rules). */
export function jsonToYaml(value: unknown): string {
  const out: string[] = [];
  emitYaml(value, 0, out);
  return `${out.join('\n')}\n`;
}

// ---------------------------------------------------------------- parser

interface YamlLine {
  indent: number;
  content: string;
  lineNo: number;
  /** Raw block-scalar content: blank/comment lines are data, not syntax. */
  literal?: boolean;
}

function stripComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inSingle) {
      if (ch === "'") inSingle = false;
    } else if (inDouble) {
      if (ch === '\\') i += 1;
      else if (ch === '"') inDouble = false;
    } else if (ch === "'") {
      inSingle = true;
    } else if (ch === '"') {
      inDouble = true;
    } else if (ch === '#' && (i === 0 || line[i - 1] === ' ' || line[i - 1] === '\t')) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line.trimEnd();
}

function splitLines(text: string): YamlLine[] {
  const raw = text.split(/\r\n|\n|\r/);
  const out: YamlLine[] = [];
  // Inside a block scalar (| or >), blank lines and #-lines are content.
  // Track the header's indent; deeper (or blank) lines stay raw.
  let blockParentIndent = -1;
  for (let i = 0; i < raw.length; i += 1) {
    const lineNo = i + 1;
    const rawLine = raw[i];
    const rawIndent = rawLine.length - rawLine.trimStart().length;
    if (blockParentIndent >= 0 && (rawLine.trim() === '' || rawIndent > blockParentIndent)) {
      out.push({
        indent: rawLine.trim() === '' ? blockParentIndent + 1 : rawIndent,
        content: rawLine.trim() === '' ? '' : rawLine.slice(rawIndent),
        lineNo,
        literal: true,
      });
      continue;
    }
    blockParentIndent = -1;
    if (rawLine.includes('\t')) {
      const before = rawLine.slice(0, rawLine.indexOf('\t'));
      if (before.trim() === '') {
        throw new YamlParseError('Tabs are not allowed for indentation — use spaces.', lineNo);
      }
    }
    const stripped = stripComment(rawLine);
    if (stripped.trim() === '') continue;
    const indent = stripped.length - stripped.trimStart().length;
    if (stripped.includes('\t') && stripped.slice(0, indent).includes('\t')) {
      throw new YamlParseError('Tabs are not allowed for indentation — use spaces.', lineNo);
    }
    const content = stripped.trimStart();
    out.push({ indent, content, lineNo });
    if (/(^|[:\-]\s)[|>][+-]?$/.test(content)) blockParentIndent = indent;
  }
  return out;
}

function resolveScalar(text: string, lineNo: number): unknown {
  const t = text.trim();
  if (t === '' ) return null;
  if (t.startsWith("'") && t.endsWith("'") && t.length >= 2) {
    return t.slice(1, -1).replace(/''/g, "'");
  }
  if (t.startsWith('"') && t.endsWith('"') && t.length >= 2) {
    try {
      return JSON.parse(t);
    } catch {
      throw new YamlParseError('Unclosed or invalid double-quoted string.', lineNo);
    }
  }
  if (t === '~' || t === 'null' || t === 'Null' || t === 'NULL') return null;
  if (t === 'true' || t === 'True' || t === 'TRUE') return true;
  if (t === 'false' || t === 'False' || t === 'FALSE') return false;
  // yes/no/on/off stay strings under YAML 1.2 core rules (source rule).
  if (/^[-+]?(0|[1-9][0-9_]*)$/.test(t)) {
    const n = Number(t.replace(/_/g, ''));
    if (Number.isSafeInteger(n)) return n;
    return t;
  }
  if (/^0x[0-9a-fA-F_]+$/.test(t)) {
    const n = Number.parseInt(t.replace(/_/g, ''), 16);
    return Number.isSafeInteger(n) ? n : t;
  }
  if (/^0o[0-7_]+$/.test(t)) {
    const n = Number.parseInt(t.replace(/_/g, '').slice(2), 8);
    return Number.isSafeInteger(n) ? n : t;
  }
  if (/^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$/.test(t) && /[.eE]/.test(t)) {
    const n = Number(t);
    if (!Number.isNaN(n)) return n;
  }
  if (t === '.inf' || t === '+.inf') return Infinity;
  if (t === '-.inf') return -Infinity;
  if (t === '.nan') return NaN;
  if (t.startsWith('&') || t.startsWith('*') || t.startsWith('!') || t.startsWith('<<')) {
    throw new YamlParseError('Anchors, aliases, merge keys and tags are not supported.', lineNo);
  }
  return t;
}

function splitFlow(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let cur = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inSingle) {
      cur += ch;
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      cur += ch;
      if (ch === '\\') {
        cur += text[i + 1] ?? '';
        i += 1;
      } else if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === "'") { inSingle = true; cur += ch; continue; }
    if (ch === '"') { inDouble = true; cur += ch; continue; }
    if (ch === '[' || ch === '{') depth += 1;
    if (ch === ']' || ch === '}') depth -= 1;
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  parts.push(cur.trim());
  return parts;
}

function parseFlow(text: string, lineNo: number): unknown {
  const t = text.trim();
  if (t.startsWith('[') && t.endsWith(']')) {
    const inner = t.slice(1, -1).trim();
    if (inner === '') return [];
    const parts = splitFlow(inner);
    if (parts[parts.length - 1] === '') parts.pop(); // one trailing comma is fine
    if (parts.some((p) => p === '')) {
      throw new YamlParseError('Empty item inside [ ] — check for a double comma.', lineNo);
    }
    return parts.map((p) => parseFlow(p, lineNo));
  }
  if (t.startsWith('{') && t.endsWith('}')) {
    const inner = t.slice(1, -1).trim();
    if (inner === '') return {};
    const obj: Record<string, unknown> = Object.create(null);
    const flowParts = splitFlow(inner);
    if (flowParts[flowParts.length - 1] === '') flowParts.pop();
    for (const part of flowParts) {
      const colon = findKeyColon(part);
      if (colon < 0) throw new YamlParseError(`Expected "key: value" inside { }.`, lineNo);
      const key = String(resolveScalar(part.slice(0, colon).trim(), lineNo));
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        throw new YamlParseError(`Duplicate key "${key}".`, lineNo);
      }
      obj[key] = parseFlow(part.slice(colon + 1).trim(), lineNo);
    }
    return obj;
  }
  return resolveScalar(t, lineNo);
}

/** Index of the ": " (or trailing ":") that separates a mapping key, or -1. */
function findKeyColon(text: string): number {
  let inSingle = false;
  let inDouble = false;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') i += 1;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '[' || ch === '{') depth += 1;
    if (ch === ']' || ch === '}') depth -= 1;
    if (ch === ':' && depth === 0) {
      if (i === text.length - 1) return i;
      if (text[i + 1] === ' ') return i;
    }
  }
  return -1;
}

function parseBlock(lines: YamlLine[], start: number, indent: number): { value: unknown; next: number } {
  const first = lines[start];
  if (!first) return { value: null, next: start };
  if (first.content === '-' || first.content.startsWith('- ')) {
    const arr: unknown[] = [];
    let i = start;
    while (i < lines.length && lines[i].indent === indent && (lines[i].content === '-' || lines[i].content.startsWith('- '))) {
      const line = lines[i];
      const rest = line.content === '-' ? '' : line.content.slice(2);
      if (rest === '') {
        const nested = parseBlock(lines, i + 1, indent + 2);
        arr.push(nested.value);
        i = nested.next;
      } else if (rest === '|' || rest === '|-' || rest === '|+' || rest === '>' || rest === '>-' || rest === '>+') {
        const parsed = parseBlockScalar(lines, i + 1, indent, rest, line.lineNo);
        arr.push(parsed.value);
        i = parsed.next;
      } else if (findKeyColon(rest) >= 0 && !rest.startsWith('[') && !rest.startsWith('{')) {
        // Inline mapping start: "- key: value" — re-parse as a mapping
        // whose first line is the rest, at a virtual deeper indent.
        const sub: YamlLine[] = [{ indent: indent + 2, content: rest, lineNo: line.lineNo }];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > indent) {
          sub.push(lines[j]);
          j += 1;
        }
        const parsed = parseBlock(sub, 0, indent + 2);
        arr.push(parsed.value);
        i = j;
      } else {
        const parsed = parseValueText(rest, lines, i);
        arr.push(parsed.value);
        i = parsed.next;
      }
    }
    return { value: arr, next: i };
  }
  if (findKeyColon(first.content) >= 0) {
    const obj: Record<string, unknown> = Object.create(null);
    let i = start;
    while (i < lines.length && lines[i].indent === indent) {
      const line = lines[i];
      if (line.content === '-' || line.content.startsWith('- ')) break;
      const colon = findKeyColon(line.content);
      if (colon < 0) break;
      const key = String(resolveScalar(line.content.slice(0, colon).trim(), line.lineNo));
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        throw new YamlParseError(`Duplicate key "${key}".`, line.lineNo);
      }
      const rest = line.content.slice(colon + 1).trim();
      if (rest === '') {
        const nextLine = lines[i + 1];
        if (
          nextLine &&
          nextLine.indent === indent &&
          (nextLine.content === '-' || nextLine.content.startsWith('- '))
        ) {
          // Indentless sequence: "key:" then "- item" at the same indent
          // is valid, common YAML.
          const parsed = parseBlock(lines, i + 1, indent);
          obj[key] = parsed.value;
          i = parsed.next;
        } else if (nextLine && nextLine.indent > indent) {
          const parsed = parseBlock(lines, i + 1, nextLine.indent);
          obj[key] = parsed.value;
          i = parsed.next;
        } else {
          obj[key] = null;
          i += 1;
        }
      } else if (rest === '|' || rest === '|-' || rest === '|+' || rest === '>' || rest === '>-' || rest === '>+') {
        const parsed = parseBlockScalar(lines, i + 1, indent, rest, line.lineNo);
        obj[key] = parsed.value;
        i = parsed.next;
      } else {
        const parsed = parseValueText(rest, lines, i);
        obj[key] = parsed.value;
        i = parsed.next;
      }
    }
    return { value: obj, next: i };
  }
  // Plain scalar document.
  const parsed = parseValueText(first.content, lines, start);
  return { value: parsed.value, next: parsed.next };
}

function parseValueText(
  text: string,
  lines: YamlLine[],
  i: number,
): { value: unknown; next: number } {
  if (text.startsWith('&') || text.startsWith('*') || text.startsWith('!')) {
    throw new YamlParseError('Anchors, aliases and tags are not supported.', lines[i].lineNo);
  }
  if ((text.startsWith('[') && text.endsWith(']')) || (text.startsWith('{') && text.endsWith('}'))) {
    return { value: parseFlow(text, lines[i].lineNo), next: i + 1 };
  }
  if (text.startsWith('[') || text.startsWith('{')) {
    throw new YamlParseError('Unclosed [ or { collection.', lines[i].lineNo);
  }
  return { value: resolveScalar(text, lines[i].lineNo), next: i + 1 };
}

function parseBlockScalar(
  lines: YamlLine[],
  start: number,
  parentIndent: number,
  header: string,
  headerLineNo: number,
): { value: string; next: number } {
  const literal = header.startsWith('|');
  const chomp = header.endsWith('-') ? 'strip' : header.endsWith('+') ? 'keep' : 'clip';
  const collected: string[] = [];
  let i = start;
  let blockIndent = -1;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.literal && line.indent <= parentIndent) break;
    if (line.content === '') {
      // Blank line inside the block: content, kept for chomping below.
      collected.push('');
      i += 1;
      continue;
    }
    if (blockIndent < 0) blockIndent = line.indent;
    if (line.indent < blockIndent) break;
    collected.push(' '.repeat(line.indent - blockIndent) + line.content);
    i += 1;
  }
  void headerLineNo;
  if (collected.length === 0) return { value: '', next: i };
  // Trailing blank lines belong to chomping, not the text itself.
  let trailingBlanks = 0;
  while (collected.length > 0 && collected[collected.length - 1] === '') {
    collected.pop();
    trailingBlanks += 1;
  }
  let text: string;
  if (literal) {
    text = collected.join('\n');
  } else {
    // Folded: single line breaks become spaces, blank lines stay breaks.
    text = '';
    for (let k = 0; k < collected.length; k += 1) {
      if (collected[k] === '') {
        text += '\n';
      } else {
        if (k > 0 && collected[k - 1] !== '') text += ' ';
        text += collected[k];
      }
    }
  }
  if (collected.length > 0) {
    if (chomp === 'clip') text += '\n';
    else if (chomp === 'keep') text += `\n${'\n'.repeat(trailingBlanks)}`;
  }
  return { value: text, next: i };
}

/**
 * Parse YAML text (common subset) to a JSON value. Throws YamlParseError
 * with a line number for tabs, duplicate keys, anchors/aliases/tags,
 * unclosed quotes/collections and extra documents.
 */
export function parseYaml(text: string): unknown {
  if (text.trim() === '') throw new YamlParseError('Empty input — paste some YAML first.', 0);
  const lines = splitLines(text);
  if (lines.length === 0) throw new YamlParseError('Empty input — paste some YAML first.', 0);
  let start = 0;
  if (lines[0].content === '---') start = 1;
  // A trailing "..." is the valid end marker of this one document.
  let end = lines.length;
  if (end > start && lines[end - 1].content === '...' && !lines[end - 1].literal) end -= 1;
  for (let i = start; i < end; i += 1) {
    if (!lines[i].literal && (lines[i].content === '---' || lines[i].content === '...')) {
      throw new YamlParseError('Only one document per conversion — convert each part separately.', lines[i].lineNo);
    }
  }
  const docLines = lines.slice(0, end);
  if (start >= docLines.length) throw new YamlParseError('Empty input — paste some YAML first.', 0);
  const parsed = parseBlock(docLines, start, docLines[start].indent);
  if (parsed.next < docLines.length) {
    throw new YamlParseError('Unexpected content — check the indentation.', docLines[parsed.next].lineNo);
  }
  return parsed.value;
}
