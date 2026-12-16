/**
 * Code Minifier & Beautifier — BASIC regex/indent formatter, not a full
 * parser. It strips comments and collapses whitespace for minify, and
 * re-indents by brace/tag depth for beautify. Strings that contain
 * comment-like text can be affected — the UI says so plainly.
 * Pure functions, no DOM.
 */
export type CodeLanguage = 'html' | 'css' | 'javascript';

export function minifyCode(code: string, lang: CodeLanguage): string {
  let out = code;
  if (lang === 'javascript' || lang === 'css') {
    out = out.replace(/\/\*[\s\S]*?\*\//g, '');
    if (lang === 'javascript') {
      out = out.replace(/(^|\s)\/\/[^\n]*/g, '$1');
      // Preserve automatic-semicolon-insertion meaning: a newline
      // after return/break/continue ends the statement, and a line
      // starting ++/-- is a new statement, not a postfix operator.
      out = out.replace(/\b(return|break|continue)[ \t]*\r?\n/g, '$1;\n');
      out = out.replace(/\r?\n[ \t]*(\+\+|--)/g, ';\n$1');
    }
  }
  if (lang === 'html') out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/\s+/g, ' ');
  if (lang === 'css') {
    // Keep the space before ':' (a :hover is a descendant selector,
    // a:hover is not) and before '(' after media-query keywords
    // ("and (" is required; "and(" is invalid).
    out = out
      .replace(/\b(and|or|not|only) \(/g, '$1\u0000(')
      .replace(/\s*([{}();,<>])\s*/g, '$1')
      .replace(/:\s+/g, ':')
      .replace(/\s+([{}();,<>])/g, '$1')
      .replace(/\u0000/g, ' ');
  } else {
    out = out.replace(/\s*([{}();,:<>])\s*/g, '$1');
  }
  return out.replace(/;\}/g, '}').trim();
}

export function beautifyCode(code: string, lang: CodeLanguage): string {
  const indent = '  ';
  if (lang === 'html') {
    const tokens = code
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
        const isVoid = token.endsWith('/>') || /^<(meta|link|br|hr|img|input|source)\b/.test(token);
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
    return lines.join('\n');
  }
  // CSS / JavaScript: indent by brace depth, one statement per line.
  // Comments are kept — beautifying must not delete the user's notes.
  const spaced = code
    .replace(/\s*([{};])\s*/g, '$1\n')
    .replace(/\n\s*\n/g, '\n');
  const lines: string[] = [];
  let depth = 0;
  for (const raw of spaced.split('\n')) {
    const line = raw.trim();
    if (line === '') continue;
    if (line.startsWith('}')) depth = Math.max(0, depth - 1);
    lines.push(indent.repeat(depth) + line);
    depth += (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;
    if (depth < 0) depth = 0;
  }
  return lines.join('\n');
}
