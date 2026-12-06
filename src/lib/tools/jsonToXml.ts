// Eduvelto — JSON to XML logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Pure logic: object keys become elements, arrays
// become repeated elements, keys under "@attr" become attributes and
// "#text" becomes the element text — the same convention as
// XML to JSON, so data round-trips. Special characters are escaped
// and invalid names are made safe, so the output is always
// well-formed.

export interface JsonToXmlOptions {
  rootName?: string;
  indent?: number;
}

function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlAttr(value: string): string {
  return escapeXmlText(value).replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const NAME_START = /[A-Za-z_:\u00C0-\uFFFF]/;
const NAME_CHAR = /[A-Za-z0-9_.:\-\u00C0-\uFFFF]/;

/** Characters XML does not allow become underscores; a leading digit gets one in front. */
export function sanitizeXmlName(name: string): string {
  if (name === '') return '_';
  let out = '';
  for (let i = 0; i < name.length; i += 1) {
    const ch = name[i];
    if (i === 0) {
      if (NAME_START.test(ch)) out += ch;
      else if (/[0-9]/.test(ch)) out += `_${ch}`;
      else out += '_';
    } else {
      out += NAME_CHAR.test(ch) ? ch : '_';
    }
  }
  return out;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function writeValue(name: string, value: unknown, depth: number, indent: number, lines: string[]): void {
  const pad = ' '.repeat(depth * indent);
  const safeName = sanitizeXmlName(name);
  if (value === null || value === undefined) {
    lines.push(`${pad}<${safeName}/>`);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) writeValue(name, item, depth, indent, lines);
    return;
  }
  if (!isPlainObject(value)) {
    lines.push(`${pad}<${safeName}>${escapeXmlText(String(value))}</${safeName}>`);
    return;
  }
  const attrs = isPlainObject(value['@attr']) ? (value['@attr'] as Record<string, unknown>) : {};
  const attrText = Object.entries(attrs)
    .map(([k, v]) => ` ${sanitizeXmlName(k)}="${escapeXmlAttr(v === null || v === undefined ? '' : String(v))}"`)
    .join('');
  const text = value['#text'];
  const children = Object.entries(value).filter(([k]) => k !== '@attr' && k !== '#text');
  if (children.length === 0) {
    if (text === undefined || text === null || text === '') {
      lines.push(`${pad}<${safeName}${attrText}/>`);
    } else {
      lines.push(`${pad}<${safeName}${attrText}>${escapeXmlText(String(text))}</${safeName}>`);
    }
    return;
  }
  lines.push(`${pad}<${safeName}${attrText}>`);
  if (text !== undefined && text !== null && text !== '') {
    lines.push(`${' '.repeat((depth + 1) * indent)}${escapeXmlText(String(text))}`);
  }
  for (const [key, val] of children) writeValue(key, val, depth + 1, indent, lines);
  lines.push(`${pad}</${safeName}>`);
}

/** Convert a JSON value to indented, well-formed XML. */
export function convertJsonToXml(text: string, opts: JsonToXmlOptions = {}): string {
  if (text.trim() === '') throw new Error('Empty input — paste some JSON first.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Invalid JSON.');
  }
  const indent = opts.indent ?? 2;
  const rootName = opts.rootName ?? 'root';
  const lines: string[] = [];
  if (isPlainObject(parsed) && Object.keys(parsed).length === 1) {
    const [key, val] = Object.entries(parsed)[0];
    writeValue(key, val, 0, indent, lines);
  } else if (Array.isArray(parsed)) {
    for (const item of parsed) writeValue('item', item, 1, indent, lines);
    lines.unshift(`<${sanitizeXmlName(rootName)}>`);
    lines.push(`</${sanitizeXmlName(rootName)}>`);
  } else if (isPlainObject(parsed)) {
    for (const [key, val] of Object.entries(parsed)) writeValue(key, val, 1, indent, lines);
    lines.unshift(`<${sanitizeXmlName(rootName)}>`);
    lines.push(`</${sanitizeXmlName(rootName)}>`);
  } else {
    writeValue(rootName, parsed, 0, indent, lines);
  }
  return `${lines.join('\n')}\n`;
}
