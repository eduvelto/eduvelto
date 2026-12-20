// at landing review — the draft keeps it here so the tests run in one file).
// Pure string functions only: no DOM, no network, no storage.

/* ------------------------------------------------------------------ CSV */

// RFC 4180-ish CSV parser: quoted fields (embedded commas/newlines, "" escapes),
// CRLF + LF, UTF-8 BOM stripped. Bangla text passes through untouched (UTF-8).
export function parseCsv(text: string, delimiter = ','): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const pushField = () => {
    row.push(field);
    field = '';
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };
  while (i < src.length) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
    } else if (ch === '"') {
      // A quote at the start of a field opens quoting; elsewhere it is literal.
      if (field === '') {
        inQuotes = true;
        i += 1;
      } else {
        field += ch;
        i += 1;
      }
    } else if (ch === delimiter) {
      pushField();
      i += 1;
    } else if (ch === '\r') {
      if (src[i + 1] === '\n') i += 1;
      pushRow();
      i += 1;
    } else if (ch === '\n') {
      pushRow();
      i += 1;
    } else {
      field += ch;
      i += 1;
    }
  }
  if (inQuotes) {
    throw new Error('A quoted CSV field was never closed — check the double quotes');
  }
  pushRow();
  // Drop the single trailing empty row produced by a final newline.
  if (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') {
    rows.pop();
  }
  return rows;
}

export function detectDelimiter(text: string): ',' | ';' | '\t' {
  const firstLine = text.replace(/^\uFEFF/, '').split(/\r?\n/)[0] ?? '';
  // Count only outside quoted fields, so "a;b",c still reads as comma CSV.
  const counts = { ',': 0, ';': 0, '\t': 0 };
  let inQuotes = false;
  for (let i = 0; i < firstLine.length; i += 1) {
    const ch = firstLine[i];
    if (ch === '"') {
      if (inQuotes && firstLine[i + 1] === '"') i += 1;
      else inQuotes = !inQuotes;
    } else if (!inQuotes && (ch === ',' || ch === ';' || ch === '\t')) {
      counts[ch] += 1;
    }
  }
  if (counts[';'] > counts[','] && counts[';'] >= counts['\t']) return ';';
  if (counts['\t'] > counts[',']) return '\t';
  return ',';
}

function csvEscape(field: string, delimiter: string): string {
  // Same spreadsheet formula-injection guard as csvData.serializeCsv.
  const guarded =
    /^[=+\-@]/.test(field) && !/^-\d+(\.\d+)?$/.test(field) ? `'${field}` : field;
  if (guarded.includes('"') || guarded.includes(delimiter) || guarded.includes('\n') || guarded.includes('\r')) {
    return `"${guarded.split('"').join('""')}"`;
  }
  return guarded;
}

export function toCsv(rows: readonly (readonly string[])[], delimiter = ','): string {
  return rows.map((row) => row.map((f) => csvEscape(f, delimiter)).join(delimiter)).join('\r\n');
}

/* ------------------------------------------------------------- JSON <-> CSV */

export function jsonToCsv(jsonText: string): { csv: string; columns: string[]; rowCount: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText.replace(/^\uFEFF/, ''));
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'invalid JSON';
    // V8 reports a character position; turn it into line/column so the
    // reader can find the spot (the guide promises the line).
    const pos = /position (\d+)/i.exec(msg);
    let where = '';
    if (pos) {
      const upto = jsonText.slice(0, Number(pos[1]));
      const line = upto.split('\n').length;
      const col = Number(pos[1]) - upto.lastIndexOf('\n');
      where = ` (line ${line}, column ${col})`;
    }
    throw new Error(`Could not parse the JSON: ${msg}${where}`);
  }
  let arr: unknown[] = [];
  if (Array.isArray(parsed)) arr = parsed;
  else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).data)) {
    arr = (parsed as Record<string, unknown>).data as unknown[];
  } else if (parsed && typeof parsed === 'object') arr = [parsed];
  else throw new Error('JSON to CSV needs an array of objects (or one object, or {"data": [...]})');
  if (arr.length === 0) throw new Error('The JSON array is empty — there are no rows to convert');
  const columns: string[] = [];
  for (const item of arr) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Every row must be an object — found a row that is not one');
    }
    for (const key of Object.keys(item as Record<string, unknown>)) {
      if (!columns.includes(key)) columns.push(key);
    }
  }
  if (columns.length === 0) {
    throw new Error('The JSON objects have no keys — there are no columns to convert');
  }
  const rows: string[][] = [columns];
  for (const item of arr) {
    const obj = item as Record<string, unknown>;
    rows.push(
      columns.map((col) => {
        // Own-property only: a "__proto__" column must not read the
        // prototype of rows that do not have the key.
        const v = Object.prototype.hasOwnProperty.call(obj, col) ? obj[col] : undefined;
        if (v === undefined || v === null) return '';
        if (typeof v === 'object') return JSON.stringify(v);
        return String(v);
      }),
    );
  }
  return { csv: toCsv(rows), columns, rowCount: arr.length };
}

export function csvToJson(csvText: string, delimiter?: string): { json: string; rowCount: number } {
  const delim = delimiter ?? detectDelimiter(csvText);
  const allRows = parseCsv(csvText, delim);
  // Blank lines are not data rows (a lone empty field); a row of empty
  // fields (,,) is data and stays.
  const rows = allRows.filter((row) => !(row.length === 1 && row[0].trim() === ''));
  if (rows.length === 0) throw new Error('The CSV is empty');
  const header = rows[0].map((h) => h.trim());
  if (header.some((h) => h === '')) {
    throw new Error('The first row must be a header row with a name in every column');
  }
  if (new Set(header).size !== header.length) {
    throw new Error('The header row has a repeated column name — rename one so no data is lost');
  }
  if (rows.length === 1) {
    throw new Error('Only a header row was found — add at least one data row');
  }
  const out = rows.slice(1).map((row, rowIndex) => {
    if (row.length !== header.length) {
      throw new Error(
        `Row ${rowIndex + 2} has ${row.length} fields but the header has ${header.length} — check for an unquoted comma`,
      );
    }
    const obj: Record<string, string> = Object.create(null);
    header.forEach((h, i) => {
      obj[h] = row[i] ?? '';
    });
    return obj;
  });
  return { json: JSON.stringify(out, null, 2), rowCount: out.length };
}

/* ------------------------------------------------------------------ XML */

export function formatXml(xmlText: string, indentSpaces = 2): { formatted: string } {
  const lead = xmlText.length - xmlText.trimStart().length;
  const src = xmlText.trim();
  if (src === '') throw new Error('Paste some XML first');
  if (!src.startsWith('<')) throw new Error('This does not look like XML — it should start with "<"');
  const lineAt = (index: number): number =>
    xmlText.slice(0, lead + index).split('\n').length;
  const indent = ' '.repeat(indentSpaces);
  // Tokenize: comments, CDATA, processing instructions, doctype (with an
  // optional internal subset [...] holding ENTITY declarations), tags, text.
  const tokenRe = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE(?:[^>\[]|\[[\s\S]*?\])*>|<\/?[^\s\/>]+(?:\s+(?:[^<>"']|"[^"]*"|'[^']*')*?)?\/?>|[^<>]+/g;
  const tokens = [...src.matchAll(tokenRe)].map((m) => ({ text: m[0], index: m.index ?? 0 }));
  if (tokens.map((t) => t.text).join('') !== src) {
    const covered = tokens.reduce((n, t) => n + t.text.length, 0);
    throw new Error(
      `This XML has a stray "<" or ">" that is not part of a tag — check the markup (line ${lineAt(covered)})`,
    );
  }
  // Entities declared in a DOCTYPE internal subset are legal references.
  const declared = new Set<string>();
  for (const t of tokens) {
    if (/^<!DOCTYPE/i.test(t.text)) {
      for (const m of t.text.matchAll(/<!ENTITY\s+([^\s]+)\s/g)) declared.add(m[1]);
    }
  }
  const checkEntities = (text: string, index: number): void => {
    for (const m of text.matchAll(/&(#\d+|#x[0-9a-fA-F]+|[A-Za-z][\w.-]*);|&/g)) {
      const body = m[1];
      if (body === undefined) {
        throw new Error(`Bare "&" is not valid XML — write it as &amp; (line ${lineAt(index + (m.index ?? 0))})`);
      }
      if (!body.startsWith('#') && !['amp', 'lt', 'gt', 'quot', 'apos'].includes(body) && !declared.has(body)) {
        throw new Error(`Unknown entity "&${body};" — XML only defines amp, lt, gt, quot and apos (line ${lineAt(index + (m.index ?? 0))})`);
      }
    }
  };
  let depth = 0;
  const lines: string[] = [];
  const openStack: { name: string; line: number }[] = [];
  // XML allows exactly one root element; text/CDATA outside it is invalid.
  let rootSeen = false;
  // Inline text: <leaf>1</leaf> stays on one line (standard pretty-printer
  // behaviour). Set when a text token is appended to an open-tag line; the
  // following close tag then appends to the same line.
  let inlineOpen = false;
  const tagName = (tok: string): string | null => {
    const m = tok.match(/^<\/?([^\s\/>]+)/);
    return m ? m[1] : null;
  };
  const isOpenTagLine = (line: string): boolean =>
    /^<[^/!?][^>]*[^/]>$/.test(line.trim()) && !line.trim().endsWith('/>');
  for (const { text: raw, index } of tokens) {
    const tok = raw.trim();
    if (tok === '') continue;
    const tokIndex = index + (raw.length - raw.trimStart().length);
    if (tok.startsWith('</')) {
      const name = tagName(tok);
      const top = openStack[openStack.length - 1];
      if (!top || top.name !== name) {
        const expected = top ? top.name : '(nothing open)';
        throw new Error(`Mismatched tag: expected "</${expected}>" but found "${tok}" (line ${lineAt(tokIndex)})`);
      }
      openStack.pop();
      depth = Math.max(0, depth - 1);
      if (inlineOpen) {
        lines[lines.length - 1] += tok;
        inlineOpen = false;
      } else {
        lines.push(indent.repeat(depth) + tok);
      }
    } else if (tok.startsWith('<') && !tok.startsWith('<!--') && !tok.startsWith('<![CDATA[') && !tok.startsWith('<?') && !/^<!DOCTYPE/i.test(tok)) {
      checkEntities(tok, tokIndex);
      // Duplicate attributes are invalid XML; names sit outside quotes.
      const attrText = tok.replace(/"[^"]*"|'[^']*'/g, '""');
      const attrNames = [...attrText.matchAll(/\s([^\s=\/>]+)\s*=/g)].map((m) => m[1]);
      const dupe = attrNames.find((n, i) => attrNames.indexOf(n) !== i);
      if (dupe) {
        throw new Error(`Duplicate attribute "${dupe}" on the same tag (line ${lineAt(tokIndex)})`);
      }
      const selfClosing = tok.endsWith('/>');
      const name = tagName(tok);
      if (depth === 0) {
        if (rootSeen) throw new Error(`XML must have exactly one root element (line ${lineAt(tokIndex)})`);
        rootSeen = true;
      }
      lines.push(indent.repeat(depth) + tok);
      inlineOpen = false;
      if (!selfClosing && name) {
        openStack.push({ name, line: lineAt(tokIndex) });
        depth += 1;
      }
    } else {
      if (depth === 0 && !tok.startsWith('<!--') && !tok.startsWith('<?') && !/^<!DOCTYPE/i.test(tok)) {
        throw new Error(`Text outside the root element is not valid XML (line ${lineAt(tokIndex)})`);
      }
      // Text / comment / CDATA / PI / doctype. CDATA and comments may
      // hold a bare & legally; text may not.
      if (!tok.startsWith('<')) checkEntities(tok, tokIndex);
      if (lines.length > 0 && isOpenTagLine(lines[lines.length - 1]) && !tok.startsWith('<!--')) {
        lines[lines.length - 1] += tok;
        inlineOpen = true;
      } else {
        lines.push(indent.repeat(depth) + tok);
        inlineOpen = false;
      }
    }
  }
  if (!rootSeen) throw new Error('This XML has no root element');
  if (openStack.length > 0) {
    const top = openStack[openStack.length - 1];
    throw new Error(`Unclosed tag: "<${top.name}>" was opened but never closed (opened on line ${top.line})`);
  }
  return { formatted: lines.join('\n') };
}

export function minifyXml(xmlText: string): { minified: string } {
  const { formatted } = formatXml(xmlText, 0);
  // Remove the formatter's line breaks and tighten spacing inside tags,
  // but never inside CDATA, comments or quoted attribute values — those
  // spaces are the data itself.
  const minified = formatted
    .split(/(<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->)/g)
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part
        .replace(/\n/g, '')
        .replace(/<\/?[^\s\/>]+(?:\s+(?:[^<>"']|"[^"]*"|'[^']*')*?)?\/?>/g, (tag) =>
          tag
            .split(/("[^"]*"|'[^']*')/g)
            .map((seg, j) =>
              j % 2 === 1 ? seg : seg.replace(/\s+/g, ' ').replace(/\s*=\s*/g, '=').replace(/\s+(\/?>)$/, '$1'),
            )
            .join(''),
        );
    })
    .join('');
  return { minified };
}

/* ------------------------------------------------------- Markdown <-> HTML */

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function safeUrl(url: string): boolean {
  if (/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\/|\.\.\/)/i.test(url)) return true;
  // Plain relative path (page.html) yes; any other scheme (javascript:) no.
  return !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('//');
}

function inlineMarkdown(s: string): string {
  // Order matters: code, escapes and links/images are protected first
  // (their contents must not be re-read as emphasis), then the rest is
  // escaped and emphasis applied.
  const held: string[] = [];
  const hold = (html: string): string => {
    held.push(html);
    return `\u0000${held.length - 1}\u0000`;
  };
  let out = s.replace(/`([^`]+)`/g, (_, c: string) => hold(`<code>${escapeHtml(c)}</code>`));
  out = out.replace(/\\([\\`*_{}[\]()#+\-.!|~>])/g, (_, c: string) => hold(escapeHtml(c)));
  const urlPart = String.raw`((?:[^()\s]|\([^()]*\))+)(?:\s+"([^"]*)")?`;
  out = out.replace(new RegExp(String.raw`!\[([^\]]*)\]\(${urlPart}\)`, 'g'), (whole, alt: string, url: string, title?: string) => {
    if (!safeUrl(url)) return whole;
    const t = title ? ` title="${escapeHtml(title)}"` : '';
    return hold(`<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}"${t}>`);
  });
  out = out.replace(new RegExp(String.raw`\[([^\]]+)\]\(${urlPart}\)`, 'g'), (whole, text: string, url: string, title?: string) => {
    if (!safeUrl(url)) return whole;
    const t = title ? ` title="${escapeHtml(title)}"` : '';
    const external = /^https?:\/\//i.test(url) ? ' rel="noopener" target="_blank"' : '';
    return hold(`<a href="${escapeHtml(url)}"${external}${t}>${inlineMarkdown(text)}</a>`);
  });
  out = escapeHtml(out);
  const emphasis = (x: string): string =>
    x
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Underscore emphasis does not apply inside a word (snake_case_name).
      .replace(/(?<![\p{L}\p{N}_])_([^_]+)_(?![\p{L}\p{N}_])/gu, '<em>$1</em>')
      .replace(/~~([^~]+)~~/g, '<del>$1</del>');
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, (_, c: string) => `<strong><em>${emphasis(c)}</em></strong>`);
  out = out.replace(/\*\*(.+?)\*\*/g, (_, c: string) => `<strong>${emphasis(c)}</strong>`);
  out = out.replace(/__(.+?)__/g, (_, c: string) => `<strong>${emphasis(c)}</strong>`);
  out = emphasis(out);
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i: string) => held[Number(i)]);
  return out;
}

/** Split a GFM table row on unescaped pipes outside inline code. */
function splitTableRow(line: string): string[] {
  let src = line.trim();
  if (src.startsWith('|')) src = src.slice(1);
  if (src.endsWith('|') && !src.endsWith('\\|')) src = src.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '`') inCode = !inCode;
    if (ch === '|' && !inCode && src[i - 1] !== '\\') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

type TableAlign = 'left' | 'right' | 'center' | null;

/** Alignments when `line` is a GFM separator row, else null. */
function tableSeparator(line: string): TableAlign[] | null {
  if (!line.includes('-')) return null;
  const cells = splitTableRow(line);
  if (cells.length === 0 || cells.some((c) => !/^:?-+:?$/.test(c))) return null;
  return cells.map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : null));
}

/**
 * Safe-subset Markdown -> HTML. Raw HTML in the input is ESCAPED, never
 * rendered (XSS rule). Supports headings, bold/italic/strikethrough, links,
 * images, lists, code blocks, blockquotes, hr, GFM tables, paragraphs.
 */
export function markdownToHtml(md: string): { html: string } {
  if (md.trim() === '') throw new Error('Type or paste some Markdown first');
  const lines = md.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      i += 1;
      continue;
    }
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      out.push(`<pre><code>${escapeHtml(buf.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
    if (heading) {
      out.push(`<h${heading[1].length}>${inlineMarkdown(heading[2])}</h${heading[1].length}>`);
      i += 1;
      continue;
    }
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim()) || /^___+$/.test(line.trim())) {
      out.push('<hr>');
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${buf.map(inlineMarkdown).join('<br>')}</blockquote>`);
      continue;
    }
    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      interface Item { level: number; ordered: boolean; text: string; children: Item[] }
      const roots: Item[] = [];
      const stack: Item[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
        if (!m) break;
        const item: Item = {
          level: Math.min(Math.floor(m[1].replace(/\t/g, '  ').length / 2), stack.length),
          ordered: /\d/.test(m[2]),
          text: m[3],
          children: [],
        };
        while (stack.length > item.level) stack.pop();
        if (stack.length === 0) roots.push(item);
        else stack[stack.length - 1].children.push(item);
        stack.push(item);
        i += 1;
      }
      const render = (items: Item[]): string => {
        const tag = items[0].ordered ? 'ol' : 'ul';
        const lis = items.map((it) => `<li>${inlineMarkdown(it.text)}${it.children.length ? render(it.children) : ''}</li>`);
        return `<${tag}>${lis.join('')}</${tag}>`;
      };
      out.push(render(roots));
      continue;
    }
    // GFM table: header row, separator row (same column count), body rows.
    const aligns = i + 1 < lines.length && line.includes('|') ? tableSeparator(lines[i + 1]) : null;
    if (aligns) {
      const header = splitTableRow(line);
      if (header.length === aligns.length) {
        const cell = (tag: 'th' | 'td', text: string, align: TableAlign): string =>
          `<${tag}${align ? ` style="text-align:${align}"` : ''}>${inlineMarkdown(text)}</${tag}>`;
        const head = header.map((h, c) => cell('th', h, aligns[c])).join('');
        i += 2;
        const body: string[] = [];
        while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
          const row = splitTableRow(lines[i]);
          const cells = aligns.map((align, c) => cell('td', row[c] ?? '', align)).join('');
          body.push(`<tr>${cells}</tr>`);
          i += 1;
        }
        out.push(`<table><thead><tr>${head}</tr></thead>${body.length ? `<tbody>${body.join('')}</tbody>` : ''}</table>`);
        continue;
      }
    }
    // Paragraph: gather consecutive plain lines.
    const buf: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].match(/^(#{1,6}\s|```|\s*[-*+]\s|\s*\d+\.\s|>\s?)/) &&
      !(lines[i].includes('|') && i + 1 < lines.length && tableSeparator(lines[i + 1]) !== null)
    ) {
      buf.push(lines[i]);
      i += 1;
    }
    out.push(`<p>${buf.map(inlineMarkdown).join('<br>')}</p>`);
  }
  return { html: out.join('\n') };
}

/**
 * Safe-subset HTML -> Markdown. Parses with DOMParser into a detached document
 * (never inserted, never innerHTML on user content in the live page).
 * Strips script/style/event attributes.
 */
export function htmlToMarkdown(html: string): { markdown: string } {
  if (html.trim() === '') throw new Error('Paste some HTML first');
  if (typeof DOMParser === 'undefined') throw new Error('HTML to Markdown needs a browser');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, iframe, object, embed, form, button, input, select, textarea, svg').forEach((el) => el.remove());
  const inline = (el: Element): string => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'br') return '  \n';
    if (tag === 'img') {
      const src = el.getAttribute('src') ?? '';
      return safeUrl(src) ? `![${el.getAttribute('alt') ?? ''}](${src})` : (el.getAttribute('alt') ?? '');
    }
    let s = '';
    el.childNodes.forEach((node) => {
      if (node.nodeType === 3) s += (node.textContent ?? '').replace(/\s+/g, ' ');
      else if (node.nodeType === 1) {
        const child = node as Element;
        // Nested lists are rendered by the list walker, not inline.
        if (child.tagName.toLowerCase() === 'ul' || child.tagName.toLowerCase() === 'ol') return;
        s += inline(child);
      }
    });
    if (tag === 'strong' || tag === 'b') return s.trim() ? `**${s.trim()}**` : s;
    if (tag === 'em' || tag === 'i') return s.trim() ? `*${s.trim()}*` : s;
    if (tag === 'del' || tag === 's') return s.trim() ? `~~${s.trim()}~~` : s;
    if (tag === 'code') return `\`${s.trim()}\``;
    if (tag === 'a') {
      // getAttribute keeps the author's relative link; .href would
      // resolve it against the page. Unsafe schemes become plain text.
      const href = el.getAttribute('href') ?? '';
      return href && safeUrl(href) ? `[${s.trim()}](${href})` : s;
    }
    return s;
  };
  const listLines = (el: Element, depth: number): string[] => {
    const ordered = el.tagName.toLowerCase() === 'ol';
    const out: string[] = [];
    let idx = 0;
    el.childNodes.forEach((node) => {
      if (node.nodeType !== 1 || (node as Element).tagName.toLowerCase() !== 'li') return;
      const li = node as Element;
      idx += 1;
      out.push(`${'  '.repeat(depth)}${ordered ? `${idx}.` : '-'} ${inline(li).trim()}`);
      li.childNodes.forEach((child) => {
        if (child.nodeType === 1 && ['ul', 'ol'].includes((child as Element).tagName.toLowerCase())) {
          out.push(...listLines(child as Element, depth + 1));
        }
      });
    });
    return out;
  };
  const tableMd = (el: Element): string => {
    const rows: string[][] = [];
    el.querySelectorAll('tr').forEach((tr) => {
      const cells: string[] = [];
      tr.querySelectorAll('th, td').forEach((cell) => cells.push(inline(cell).trim().replace(/\|/g, '\\|')));
      if (cells.length) rows.push(cells);
    });
    if (rows.length === 0) return '';
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => [...r, ...Array(width - r.length).fill('')];
    const [head, ...body] = rows;
    return [
      `| ${pad(head).join(' | ')} |`,
      `| ${Array(width).fill('---').join(' | ')} |`,
      ...body.map((r) => `| ${pad(r).join(' | ')} |`),
    ].join('\n');
  };
  const blocks: string[] = [];
  const walk = (parent: Element): void => {
    parent.childNodes.forEach((node) => {
      if (node.nodeType === 3) {
        const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (t) blocks.push(t);
        return;
      }
      if (node.nodeType !== 1) return;
      const el = node as Element;
      const tag = el.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag)) blocks.push(`${'#'.repeat(Number(tag[1]))} ${inline(el).trim()}`);
      else if (tag === 'p') { const t = inline(el).trim(); if (t) blocks.push(t); }
      else if (tag === 'ul' || tag === 'ol') blocks.push(listLines(el, 0).join('\n'));
      else if (tag === 'blockquote') {
        const inner: string[] = [];
        const saved = blocks.length;
        walk(el);
        inner.push(...blocks.splice(saved));
        const text = inner.length ? inner.join('\n\n') : inline(el).trim();
        if (text) blocks.push(text.split('\n').map((l) => `> ${l}`).join('\n'));
      } else if (tag === 'pre') blocks.push('```\n' + (el.textContent ?? '').replace(/\n$/, '') + '\n```');
      else if (tag === 'hr') blocks.push('---');
      else if (tag === 'table') { const t = tableMd(el); if (t) blocks.push(t); }
      else if (tag === 'img') { const t = inline(el).trim(); if (t) blocks.push(t); }
      else walk(el); // div/section/article/main/li and other containers
    });
  };
  walk(doc.body);
  return { markdown: blocks.filter((b) => b.trim() !== '').join('\n\n') };
}

/* Text sorting lives in textUtils.ts (shared with Duplicate Line Remover); re-exported here. */
export { sortTextLines } from './textUtils';
export type { SortLinesOptions, SortMode, SortedLines } from './textUtils';
