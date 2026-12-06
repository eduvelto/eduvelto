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
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (match, body: string) => {
    if (body === 'amp') return '&';
    if (body === 'lt') return '<';
    if (body === 'gt') return '>';
    if (body === 'quot') return '"';
    if (body === 'apos') return "'";
    if (body.startsWith('#x')) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    if (body.startsWith('#')) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return match;
  }).replace(/&[a-zA-Z]+;/g, (match) => {
    throw new XmlParseError(`Unknown entity ${match} (line ${line}).`);
  });
}

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;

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
        const end = text.indexOf('>', pos);
        if (end < 0) throw new XmlParseError(`Unclosed DOCTYPE (line ${lineOf(pos)}).`);
        pos = end + 1;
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
      attrs[attrName] = decodeEntities(text.slice(valueStart, valueEnd), lineOf(valueStart));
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
  const out: Record<string, unknown> = {};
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
