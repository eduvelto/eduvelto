/**
 * Code Minifier & Beautifier — BASIC regex/indent formatter, not a full
 * parser. It strips comments and collapses whitespace for minify, and
 * re-indents by brace/tag depth for beautify.
 *
 * String literals (and CSS url(...)) are lifted out before any
 * whitespace/punctuation rewriting and restored afterwards, so
 * `"a : b"`, template literals and `content: "x ; y"` survive intact.
 * Block comments become a single space when minifying — deleting them
 * outright would join tokens (`let` + comment + `x` -> `letx`).
 * Regex literals are NOT understood: a regex containing comment-like
 * text or quotes can still be affected — the UI says so plainly.
 * Pure functions, no DOM.
 */
export type CodeLanguage = 'html' | 'css' | 'javascript';

interface Protected {
  text: string;
  restore: (out: string) => string;
}

/** Pick a sentinel character that does not occur in the source. */
function sentinelFor(code: string): string {
  for (const ch of ['\uE000', '\uE001', '\uE002', '\uF8FF', '\u0000']) {
    if (!code.includes(ch)) return ch;
  }
  return '\uE000';
}

function makeProtector(code: string): { placeholder: (v: string) => string; restore: (s: string) => string; sentinel: string } {
  const sentinel = sentinelFor(code);
  const saved: string[] = [];
  const pattern = new RegExp(`${sentinel}(\\d+)${sentinel}`, 'g');
  return {
    sentinel,
    placeholder: (value: string) => {
      saved.push(value);
      return `${sentinel}${saved.length - 1}${sentinel}`;
    },
    restore: (result: string) => result.replace(pattern, (_, n: string) => saved[Number(n)] ?? ''),
  };
}

/**
 * One-pass scanner for JS/CSS: lifts string literals (and, for
 * beautify, comments; for CSS, url(...) values) into placeholders.
 * In minify mode comments are dropped here (block -> one space,
 * line -> nothing, keeping the newline for ASI handling).
 */
function protectJsCss(code: string, lang: 'css' | 'javascript', mode: 'minify' | 'beautify'): Protected {
  const { placeholder, restore } = makeProtector(code);
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1] ?? '';
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? code.length : end + 2;
      out += mode === 'minify' ? ' ' : placeholder(code.slice(i, stop));
      i = stop;
      continue;
    }
    // JS line comment (only at line start or after whitespace, so a
    // division chain `a / b / c` is never mistaken for a comment).
    if (lang === 'javascript' && ch === '/' && next === '/' && (i === 0 || /\s/.test(code[i - 1]))) {
      const nl = code.indexOf('\n', i);
      const stop = nl === -1 ? code.length : nl;
      if (mode === 'beautify') out += placeholder(code.slice(i, stop));
      i = stop;
      continue;
    }
    // CSS url(...) — data URIs contain ';' and ',' that must not split.
    if (lang === 'css' && (ch === 'u' || ch === 'U') && /^url\s*\(/i.test(code.slice(i, i + 8))) {
      let j = code.indexOf('(', i) + 1;
      let depth = 1;
      while (j < code.length && depth > 0) {
        const c = code[j];
        if (c === '"' || c === "'") {
          j += 1;
          while (j < code.length && code[j] !== c) {
            if (code[j] === '\\') j += 1;
            j += 1;
          }
        } else if (c === '(') depth += 1;
        else if (c === ')') depth -= 1;
        j += 1;
      }
      out += placeholder(code.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j += 1;
          break;
        }
        if (ch !== '`' && code[j] === '\n') break;
        j += 1;
      }
      out += placeholder(code.slice(i, j));
      i = j;
      continue;
    }
    out += ch;
    i += 1;
  }
  return { text: out, restore };
}

/**
 * HTML protection: <pre>/<textarea>/<script>/<style> blocks and quoted
 * attribute values are lifted out so their whitespace and punctuation
 * are never rewritten.
 */
function protectHtml(code: string): Protected {
  const { placeholder, restore } = makeProtector(code);
  let text = code.replace(
    /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
    (m) => placeholder(m),
  );
  text = text.replace(/"[^"]*"|'[^']*'/g, (m) => placeholder(m));
  return { text, restore };
}

export function minifyCode(code: string, lang: CodeLanguage): string {
  if (lang === 'html') {
    const { text, restore } = protectHtml(code);
    const out = text
      .replace(/<!--[\s\S]*?-->/g, '')
      // Collapse whitespace runs to one space. A single space is kept
      // between tags: removing it would join inline elements
      // (`<b>a</b> <b>b</b>` renders differently without the space),
      // and text punctuation is never touched.
      .replace(/\s+/g, ' ')
      .replace(/\s*=\s*/g, '=')
      .replace(/\s+>/g, '>')
      .trim();
    return restore(out);
  }
  const { text, restore } = protectJsCss(code, lang, 'minify');
  let out = text;
  if (lang === 'javascript') {
    // Preserve automatic-semicolon-insertion meaning: a newline
    // after return/break/continue ends the statement, and a line
    // starting ++/-- is a new statement, not a postfix operator.
    out = out.replace(/\b(return|break|continue)[ \t]*\r?\n/g, '$1;\n');
    out = out.replace(/\r?\n[ \t]*(\+\+|--)/g, ';\n$1');
  }
  out = out.replace(/\s+/g, ' ');
  if (lang === 'css') {
    // Keep the space before ':' (a :hover is a descendant selector,
    // a:hover is not) and before '(' after media-query keywords
    // ("and (" is required; "and(" is invalid).
    const sentinel = sentinelFor(out);
    out = out
      .replace(/\b(and|or|not|only) \(/g, `$1${sentinel}(`)
      .replace(/\s*([{}();,<>])\s*/g, '$1')
      .replace(/:\s+/g, ':')
      .replace(/\s+([{}();,<>])/g, '$1')
      .split(sentinel)
      .join(' ');
  } else {
    out = out.replace(/\s*([{}();,:<>])\s*/g, '$1');
  }
  return restore(out.replace(/;\}/g, '}').trim());
}

const VOID_ELEMENTS = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i;

export function beautifyCode(code: string, lang: CodeLanguage): string {
  const indent = '  ';
  if (lang === 'html') {
    const { text, restore } = protectHtml(code);
    const tokens = text
      .replace(/>\s+</g, '><')
      .split(/(?=<)|(?<=>)/g)
      .map((t) => t.trim())
      .filter(Boolean);
    const lines: string[] = [];
    let depth = 0;
    let lastWasOpenTag = false;
    let lastWasText = false;
    for (const token of tokens) {
      if (token.startsWith('</')) {
        depth = Math.max(0, depth - 1);
        // Keep `<p>hi</p>` on one line: append a closing tag to a text line.
        if (lastWasText && lines.length > 0) {
          lines[lines.length - 1] += token;
        } else {
          lines.push(indent.repeat(depth) + token);
        }
        lastWasOpenTag = false;
        lastWasText = false;
      } else if (token.startsWith('<')) {
        const name = /^<([a-zA-Z][\w-]*)/.exec(token)?.[1] ?? '';
        // Doctype, comments and processing instructions open nothing.
        const isVoid =
          token.endsWith('/>') ||
          token.startsWith('<!') ||
          token.startsWith('<?') ||
          VOID_ELEMENTS.test(name);
        lines.push(indent.repeat(depth) + token);
        if (!isVoid) depth += 1;
        lastWasOpenTag = !isVoid;
        lastWasText = false;
      } else {
        // Text: append to its opening tag's line when possible.
        if (lastWasOpenTag && lines.length > 0) {
          lines[lines.length - 1] += token;
        } else {
          lines.push(indent.repeat(depth) + token);
        }
        lastWasOpenTag = false;
        lastWasText = true;
      }
    }
    return restore(lines.join('\n'));
  }
  // CSS / JavaScript: indent by brace depth, one statement per line.
  // Comments and strings are protected — beautifying must not delete
  // the user's notes or split a string at its ';'/'{' characters.
  const { text, restore } = protectJsCss(code, lang, 'beautify');
  const spaced = text
    .replace(/\s*([{};])\s*/g, (_, p: string) => (p === '}' ? '\n}\n' : `${p}\n`))
    .replace(/\n\s*\n/g, '\n');
  const lines: string[] = [];
  let depth = 0;
  for (const raw of spaced.split('\n')) {
    const line = raw.trim();
    if (line === '') continue;
    // A lone ';' (from `};`) belongs to the previous line.
    if (line === ';' && lines.length > 0) {
      lines[lines.length - 1] += ';';
      continue;
    }
    // A leading '}' closes one level for this line's indent; do not
    // subtract it again in the depth update below, or every line
    // after a nested block loses one indent level (Batch 57).
    const leadingClose = line.startsWith('}') ? 1 : 0;
    if (leadingClose) depth = Math.max(0, depth - 1);
    lines.push(indent.repeat(depth) + line);
    depth += (line.match(/\{/g) ?? []).length
      - ((line.match(/\}/g) ?? []).length - leadingClose);
    if (depth < 0) depth = 0;
  }
  return restore(lines.join('\n'));
}
