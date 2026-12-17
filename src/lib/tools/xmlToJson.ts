// Eduvelto — XML to JSON logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic with a hand-written XML parser (no
// DOMParser, so it stays unit-testable in Node): attributes go under
// "@attr", element text under "#text", repeated elements become
// arrays. Badly formed XML is rejected with a message instead of
// being guessed at. Values stay strings — XML text has no types, so
// codes and leading zeros stay intact. Comments and processing
// instructions are dropped; CDATA is read as normal text.

export class XmlParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'XmlParseError';
  }
}

interface XmlNode {
  name: string;
  attrs: Record<string, string>;
  children: XmlNode[];
  text: string;
}

function decodeEntities(text: string, line: number): string {
  // A bare & (or an unknown entity) is not well-formed XML — check the
  // raw text first, since a decoded &amp; legitimately becomes &.
  const withoutValid = text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, '');
  const bare = /&[a-zA-Z][a-zA-Z0-9]*;|&/.exec(withoutValid);
  if (bare) {
    throw new XmlParseError(
      bare[0].length > 1
        ? `Unknown entity ${bare[0]} (line ${line}).`
        : `Bare & must be written as &amp; (line ${line}).`,
    );
  }
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_match, body: string) => {
    if (body === 'amp') return '&';
    if (body === 'lt') return '<';
    if (body === 'gt') return '>';
    if (body === 'quot') return '"';
    if (body === 'apos') return "'";
    const code = body.startsWith('#x')
      ? Number.parseInt(body.slice(2), 16)
      : Number.parseInt(body.slice(1), 10);
    // XML 1.0 character range: no NUL/controls (tab, LF, CR aside),
    // no lone surrogates, nothing past U+10FFFF.
    const valid =
      Number.isInteger(code) &&
      (code === 0x9 || code === 0xa || code === 0xd ||
        (code >= 0x20 && code <= 0xd7ff) ||
        (code >= 0xe000 && code <= 0xfffd) ||
        (code >= 0x10000 && code <= 0x10ffff));
    if (!valid) throw new XmlParseError(`Invalid character reference &${body}; (line ${line}).`);
    return String.fromCodePoint(code);
  });
}

// XML names may use most Unicode letters (e.g. Bangla element names).
const NAME_RE = /^[\p{L}_][\p{L}\p{M}\p{N}_.:-]*$/u;

function parseXmlDocument(text: string): XmlNode {
  const trimmed = text.trim();
  if (trimmed === '') throw new XmlParseError('Empty input — paste some XML first.');
  let pos = 0;
  const len = text.length;
  const lineOf = (p: number): number => text.slice(0, p).split('\n').length;

  const skipMisc = (): void => {
    for (;;) {
      while (pos < len && /\s/.test(text[pos])) pos += 1;
      if (text.startsWith('<!--', pos)) {
        const end = text.indexOf('-->', pos + 4);
        if (end < 0) throw new XmlParseError(`Unclosed comment (line ${lineOf(pos)}).`);
        pos = end + 3;
        continue;
      }
      if (text.startsWith('<?', pos)) {
        const end = text.indexOf('?>', pos + 2);
        if (end < 0) throw new XmlParseError(`Unclosed processing instruction (line ${lineOf(pos)}).`);
        pos = end + 2;
        continue;
      }
      if (text.startsWith('<!DOCTYPE', pos) || text.startsWith('<!doctype', pos)) {
        // Scan to the closing >, respecting an internal subset [ ... ]
        // and quoted strings inside it.
        let i = pos;
        let subsetDepth = 0;
        let quote = '';
        for (; i < len; i += 1) {
          const c = text[i];
          if (quote !== '') {
            if (c === quote) quote = '';
          } else if (c === '"' || c === "'") quote = c;
          else if (c === '[') subsetDepth += 1;
          else if (c === ']') subsetDepth -= 1;
          else if (c === '>' && subsetDepth === 0) break;
        }
        if (i >= len) throw new XmlParseError(`Unclosed DOCTYPE (line ${lineOf(pos)}).`);
        const decl = text.slice(pos, i + 1);
        // Custom entities are never expanded (entity-expansion attacks
        // start there) — say so instead of failing later as "unknown".
        if (/<!ENTITY/i.test(decl)) {
          throw new XmlParseError(
            `DOCTYPE entity declarations are not supported (line ${lineOf(pos)}). Replace each custom entity with its text first.`,
          );
        }
        pos = i + 1;
        continue;
      }
      break;
    }
  };

  const parseElement = (): XmlNode => {
    if (text[pos] !== '<') throw new XmlParseError(`Expected < at line ${lineOf(pos)}.`);
    pos += 1;
    const nameStart = pos;
    while (pos < len && !/[\s/>]/.test(text[pos])) pos += 1;
    const name = text.slice(nameStart, pos);
    if (!NAME_RE.test(name)) throw new XmlParseError(`Invalid element name "${name}" (line ${lineOf(nameStart)}).`);
    const attrs: Record<string, string> = {};
    for (;;) {
      while (pos < len && /\s/.test(text[pos])) pos += 1;
      if (pos >= len) throw new XmlParseError(`Unclosed tag <${name}> (line ${lineOf(nameStart)}).`);
      if (text.startsWith('/>', pos)) {
        pos += 2;
        return { name, attrs, children: [], text: '' };
      }
      if (text[pos] === '>') {
        pos += 1;
        break;
      }
      const attrStart = pos;
      while (pos < len && !/[\s=/>]/.test(text[pos])) pos += 1;
      const attrName = text.slice(attrStart, pos);
      if (!NAME_RE.test(attrName)) throw new XmlParseError(`Invalid attribute name "${attrName}" (line ${lineOf(attrStart)}).`);
      while (pos < len && /\s/.test(text[pos])) pos += 1;
      if (text[pos] !== '=') throw new XmlParseError(`Expected = after attribute "${attrName}" (line ${lineOf(attrStart)}).`);
      pos += 1;
      while (pos < len && /\s/.test(text[pos])) pos += 1;
      const quote = text[pos];
      if (quote !== '"' && quote !== "'") throw new XmlParseError(`Attribute "${attrName}" needs quotes (line ${lineOf(attrStart)}).`);
      pos += 1;
      const valueStart = pos;
      const valueEnd = text.indexOf(quote, pos);
      if (valueEnd < 0) throw new XmlParseError(`Unclosed attribute "${attrName}" (line ${lineOf(attrStart)}).`);
      const rawValue = text.slice(valueStart, valueEnd);
      if (rawValue.includes('<')) {
        throw new XmlParseError(`Attribute "${attrName}" cannot contain < (line ${lineOf(attrStart)}).`);
      }
      if (Object.prototype.hasOwnProperty.call(attrs, attrName)) {
        throw new XmlParseError(`Duplicate attribute "${attrName}" (line ${lineOf(attrStart)}).`);
      }
      attrs[attrName] = decodeEntities(rawValue, lineOf(valueStart));
      pos = valueEnd + 1;
    }
    const children: XmlNode[] = [];
    let textContent = '';
    for (;;) {
      if (pos >= len) throw new XmlParseError(`Unclosed element <${name}> (line ${lineOf(nameStart)}).`);
      if (text.startsWith(`</`, pos)) {
        const closeStart = pos + 2;
        let closeEnd = closeStart;
        while (closeEnd < len && !/[\s>]/.test(text[closeEnd])) closeEnd += 1;
        const closeName = text.slice(closeStart, closeEnd);
        if (closeName !== name) {
          throw new XmlParseError(`Mismatched tag: <${name}> closed by </${closeName}> (line ${lineOf(pos)}).`);
        }
        const gt = text.indexOf('>', closeEnd);
        if (gt < 0) throw new XmlParseError(`Unclosed closing tag </${name}> (line ${lineOf(pos)}).`);
        pos = gt + 1;
        return { name, attrs, children, text: textContent };
      }
      if (text.startsWith('<!--', pos)) {
        const end = text.indexOf('-->', pos + 4);
        if (end < 0) throw new XmlParseError(`Unclosed comment (line ${lineOf(pos)}).`);
        pos = end + 3;
        continue;
      }
      if (text.startsWith('<![CDATA[', pos)) {
        const end = text.indexOf(']]>', pos + 9);
        if (end < 0) throw new XmlParseError(`Unclosed CDATA section (line ${lineOf(pos)}).`);
        textContent += text.slice(pos + 9, end);
        pos = end + 3;
        continue;
      }
      if (text.startsWith('<?', pos)) {
        const end = text.indexOf('?>', pos + 2);
        if (end < 0) throw new XmlParseError(`Unclosed processing instruction (line ${lineOf(pos)}).`);
        pos = end + 2;
        continue;
      }
      if (text[pos] === '<') {
        children.push(parseElement());
        continue;
      }
      const nextTag = text.indexOf('<', pos);
      const chunk = nextTag < 0 ? text.slice(pos) : text.slice(pos, nextTag);
      if (chunk.includes(']]>')) {
        throw new XmlParseError(`The sequence ]]> cannot appear in element text (line ${lineOf(pos)}).`);
      }
      if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/.test(chunk)) {
        throw new XmlParseError(`Control characters are not allowed in XML text (line ${lineOf(pos)}).`);
      }
      textContent += decodeEntities(chunk, lineOf(pos));
      pos = nextTag < 0 ? len : nextTag;
    }
  };

  skipMisc();
  const root = parseElement();
  skipMisc();
  if (pos < len) throw new XmlParseError(`Unexpected content after the root element (line ${lineOf(pos)}).`);
  return root;
}

function nodeToJson(node: XmlNode, collapseWhitespace: boolean): unknown {
  const text = collapseWhitespace ? node.text.replace(/\s+/g, ' ').trim() : node.text;
  const hasAttrs = Object.keys(node.attrs).length > 0;
  const hasChildren = node.children.length > 0;
  if (!hasAttrs && !hasChildren) return text;
  const out: Record<string, unknown> = Object.create(null);
  if (hasAttrs) out['@attr'] = { ...node.attrs };
  const grouped = new Map<string, unknown[]>();
  for (const child of node.children) {
    const value = nodeToJson(child, collapseWhitespace);
    const list = grouped.get(child.name) ?? [];
    list.push(value);
    grouped.set(child.name, list);
  }
  for (const [key, list] of grouped) out[key] = list.length === 1 ? list[0] : list;
  if (text !== '') out['#text'] = text;
  return out;
}

/** Convert XML text to JSON. The root element's name becomes the top key. */
export function convertXmlToJson(text: string, opts: { indent?: number; collapseWhitespace?: boolean } = {}): string {
  const root = parseXmlDocument(text);
  const value = nodeToJson(root, opts.collapseWhitespace ?? true);
  const out: Record<string, unknown> = { [root.name]: value };
  const indent = opts.indent ?? 2;
  return `${JSON.stringify(out, null, indent)}\n`;
}
