// Eduvelto — Strip HTML Tags logic (Text batch, 6 Dec 2026, PrintxPDF replication).
//
// Pure functions, no DOM. Removes every HTML tag and keeps only the
// readable text, with paragraphs kept as line breaks and entities
// such as &amp; decoded. Scripts, styles and the page head are
// removed entirely along with their contents — the HTML is treated
// as text, so scripts in it are removed, never executed. Link text
// is kept and the address is dropped. A less-than sign in normal
// text is kept: only something shaped like a tag — a < followed by
// a letter, a slash or a "!" — is removed, so "3 < 4" stays as it is.
//
// WHY A PURE PARSER, NOT DOMParser: the PrintxPDF page promises
// paragraphs become line breaks, which DOMParser's textContent alone
// does NOT give ("<p>a</p><p>b</p>" reads as "ab") — block breaks
// need a walk either way. A pure parser gives the same observable
// result in the browser and in the Node test run (which has no
// DOMParser), so one code path is tested and shipped. It is NOT
// Markdown output: html-to-markdown is a different tool.

export interface StripHtmlOptions {
  /** Keep block elements as line breaks. Default true; off joins everything with spaces. */
  keepLineBreaks?: boolean;
  /** Decode entities such as &amp; back into characters. Default true. */
  decodeEntities?: boolean;
}

const BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'blockquote', 'br', 'dd', 'details', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'header', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'tbody', 'td',
  'tfoot', 'th', 'thead', 'tr', 'ul',
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»',
  times: '×', divide: '÷', plusmn: '±', deg: '°', micro: 'µ', para: '¶',
  sect: '§', bull: '•', middot: '·', euro: '€', pound: '£', yen: '¥',
  cent: '¢', curren: '¤', brvbar: '¦', uml: '¨', ordf: 'ª', ordm: 'º',
  iexcl: '¡', iquest: '¿', szlig: 'ß', agrave: 'à', aacute: 'á', acirc: 'â',
  atilde: 'ã', auml: 'ä', aring: 'å', aelig: 'æ', ccedil: 'ç', egrave: 'è',
  eacute: 'é', ecirc: 'ê', euml: 'ë', igrave: 'ì', iacute: 'í', icirc: 'î',
  iuml: 'ï', ntilde: 'ñ', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ',
  ouml: 'ö', oslash: 'ø', ugrave: 'ù', uacute: 'ú', ucirc: 'û', uuml: 'ü',
  yacute: 'ý', yuml: 'ÿ', ensp: ' ', emsp: ' ', Tab: '\t', NewLine: '\n', thinsp: ' ',
  zwnj: '‌', zwj: '‍', lrm: '‎', rlm: '‏', sbquo: '‚', bdquo: '„',
  dagger: '†', Dagger: '‡', permil: '‰', lsaquo: '‹', rsaquo: '›',
  oline: '‾', frasl: '⁄', Alpha: 'Α', Beta: 'Β', Gamma: 'Γ', Delta: 'Δ',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', pi: 'π', sigma: 'σ',
  omega: 'ω', infin: '∞', ne: '≠', le: '≤', ge: '≥', sim: '∼',
};

/** Decode one entity body (without & and ;). Unknown names are left as-is. */
export function decodeHtmlEntity(body: string): string {
  if (body.startsWith('#')) {
    const hex = body[1] === 'x' || body[1] === 'X';
    const digits = hex ? body.slice(2) : body.slice(1);
    if (/^[0-9a-fA-F]+$/.test(digits) && digits.length > 0) {
      const code = parseInt(digits, hex ? 16 : 10);
      // NUL / lone surrogates become the replacement character, as in
      // a browser — never raw bytes that break copying the result.
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)) {
        return String.fromCodePoint(code);
      }
      return '\uFFFD';
    }
    return `&${body};`;
  }
  return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body) ? NAMED_ENTITIES[body] : `&${body};`;
}

export function stripHtmlTags(html: string, options?: StripHtmlOptions): string {
  const keepLineBreaks = options?.keepLineBreaks ?? true;
  const decodeEntities = options?.decodeEntities ?? true;
  let out = html;

  // CDATA content is readable text — protect it from the tag stripper
  // (it may contain "<world>") and restore it at the end.
  const cdataParts: string[] = [];
  // Pick a sentinel that does not occur in the input, so literal
  // NUL-digit-NUL text in the page is never mistaken for a placeholder.
  let sentinel = '\u0000';
  while (out.includes(sentinel)) sentinel += '\u0000';
  out = out.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_m, content: string) => {
    cdataParts.push(content);
    return `${sentinel}${cdataParts.length - 1}${sentinel}`;
  });
  // Comments and <!...> declarations (doctype) carry no readable text.
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/<![^>]*>/g, '');
  // Scripts, styles and the whole head go with their contents — even
  // when the closing tag is missing (contents run to the end).
  // Attribute values may contain ">", so quoted parts are matched whole.
  const ATTRS = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*`;
  out = out.replace(new RegExp(`<script\\b${ATTRS}>[\\s\\S]*?(?:<\\/script\\s*>|$)`, 'gi'), '');
  out = out.replace(new RegExp(`<style\\b${ATTRS}>[\\s\\S]*?(?:<\\/style\\s*>|$)`, 'gi'), '');
  out = out.replace(new RegExp(`<head\\b${ATTRS}>[\\s\\S]*?(?:<\\/head\\s*>|$)`, 'gi'), '');
  // Block elements become line breaks so paragraphs and lists do not run together.
  out = out.replace(
    new RegExp(`<\\/?([A-Za-z][A-Za-z0-9]*)\\b${ATTRS}>`, 'g'),
    (_tag, name: string) => {
      const tag = name.toLowerCase();
      // Table cells sit side by side: a tab between cells, a line
      // break per row, instead of a blank line per cell.
      if (tag === 'td' || tag === 'th') return '\t';
      if (tag === 'tr') return _tag.startsWith('</') ? '\n' : '';
      return BLOCK_TAGS.has(tag) ? '\n' : '';
    },
  );
  // Whatever tag-shaped text is left (e.g. an unclosed <span) is dropped;
  // a "<" followed by a space or digit is ordinary text and survives.
  out = out.replace(new RegExp(`<\\/?[A-Za-z]${ATTRS}>`, 'g'), '');
  if (decodeEntities) {
    out = out.replace(/&(#(?:[xX][0-9a-fA-F]+|\d+)|[A-Za-z][A-Za-z0-9]+);/g, (_m, body: string) =>
      decodeHtmlEntity(body),
    );
  }
  if (keepLineBreaks) {
    out = out
      .split('\n')
      .map((line) => line.replace(/[  ]+/g, ' ').replace(/ ?\t ?/g, '\t').replace(/\t{2,}/g, '\t').replace(/^[ \t]+|[ \t]+$/gu, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } else {
    out = out.replace(/\s+/g, ' ').trim();
  }
  out = out.replace(new RegExp(`${sentinel}(\\d+)${sentinel}`, 'g'), (_m, i: string) => cdataParts[Number(i)] ?? '');
  return out;
}
