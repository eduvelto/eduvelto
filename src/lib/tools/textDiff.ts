/**
 * Text Diff Checker — line diff via longest-common-subsequence,
 * with word-level highlighting inside changed line pairs.
 * Pure functions, no DOM. Output is a list of ops the UI renders
 * green (added), red (removed) and plain (unchanged).
 *
 * Depth upgrade 17 Dec 2026 (slice B): ignore-case / ignore-whitespace
 * comparison options, similarity percentage, word-level ops for
 * paired changed lines, plain-text export, and common prefix/suffix
 * trimming so large mostly-identical texts do not build a huge
 * LCS table.
 */
export type DiffOpType = 'same' | 'add' | 'remove';
export interface DiffOp { type: DiffOpType; text: string; }
export interface DiffResult {
  ops: DiffOp[];
  added: number;
  removed: number;
  unchanged: number;
  /** 0–100, one decimal. Both texts empty counts as 100. */
  similarity: number;
}
export interface DiffOptions {
  ignoreCase?: boolean;
  ignoreWhitespace?: boolean;
}

function splitLines(text: string): string[] {
  // CRLF / CR / LF all end a line, so the same text saved with
  // different line endings diffs as unchanged.
  return text === '' ? [] : text.split(/\r\n|\r|\n/);
}

function normalize(line: string, opts: DiffOptions): string {
  let out = line;
  if (opts.ignoreWhitespace) out = out.trim().replace(/\s+/g, ' ');
  if (opts.ignoreCase) out = out.toLowerCase();
  return out;
}

/** Generic LCS diff over two token lists compared by key. */
function lcsOps<T>(a: T[], b: T[], key: (item: T) => string, text: (item: T) => string): DiffOp[] {
  const aKeys = a.map(key);
  const bKeys = b.map(key);
  // Trim the common prefix/suffix first: for mostly-identical long
  // texts this keeps the DP table tiny instead of m×n.
  let start = 0;
  while (start < a.length && start < b.length && aKeys[start] === bKeys[start]) start++;
  let aEnd = a.length;
  let bEnd = b.length;
  while (aEnd > start && bEnd > start && aKeys[aEnd - 1] === bKeys[bEnd - 1]) { aEnd--; bEnd--; }

  const ops: DiffOp[] = [];
  for (let i = 0; i < start; i++) ops.push({ type: 'same', text: text(a[i]) });

  const m = aEnd - start;
  const n = bEnd - start;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = aKeys[start + i] === bKeys[start + j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (aKeys[start + i] === bKeys[start + j]) { ops.push({ type: 'same', text: text(a[start + i]) }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ type: 'remove', text: text(a[start + i]) }); i++; }
    else { ops.push({ type: 'add', text: text(b[start + j]) }); j++; }
  }
  while (i < m) { ops.push({ type: 'remove', text: text(a[start + i]) }); i++; }
  while (j < n) { ops.push({ type: 'add', text: text(b[start + j]) }); j++; }

  for (let k = aEnd; k < a.length; k++) ops.push({ type: 'same', text: text(a[k]) });
  return ops;
}

export function lineDiff(a: string, b: string, opts: DiffOptions = {}): DiffResult {
  const aLines = splitLines(a);
  const bLines = splitLines(b);
  const ops = lcsOps(aLines, bLines, (line) => normalize(line, opts), (line) => line);
  const added = ops.filter((o) => o.type === 'add').length;
  const removed = ops.filter((o) => o.type === 'remove').length;
  const unchanged = ops.filter((o) => o.type === 'same').length;
  const total = aLines.length + bLines.length;
  const similarity = total === 0 ? 100 : Math.round((unchanged * 2 * 1000) / total) / 10;
  return { ops, added, removed, unchanged, similarity };
}

/**
 * Word-level diff of one changed line pair. Tokens keep their
 * whitespace so the UI can re-join them exactly; Bangla words stay
 * whole because splitting is on whitespace only.
 */
export function wordDiff(aLine: string, bLine: string, opts: DiffOptions = {}): { aOps: DiffOp[]; bOps: DiffOp[] } {
  const tokenize = (line: string): string[] => line.split(/(\s+)/).filter((t) => t !== '');
  const ops = lcsOps(tokenize(aLine), tokenize(bLine), (t) => normalize(t, opts), (t) => t);
  return {
    aOps: ops.filter((o) => o.type !== 'add'),
    bOps: ops.filter((o) => o.type !== 'remove'),
  };
}

export interface DiffRow {
  kind: 'same' | 'add' | 'remove' | 'change';
  /** Present for same/remove/change rows. */
  aText?: string;
  /** Present for add/change rows. */
  bText?: string;
  /** Word ops for change rows (highlight the differing words). */
  aWords?: DiffOp[];
  bWords?: DiffOp[];
}

/**
 * Pair each run of removed lines with the following run of added
 * lines, index by index, so a one-word edit renders as one changed
 * row with the changed words highlighted instead of two plain rows.
 */
export function diffRows(result: DiffResult, opts: DiffOptions = {}): DiffRow[] {
  const rows: DiffRow[] = [];
  const ops = result.ops;
  let i = 0;
  while (i < ops.length) {
    if (ops[i].type === 'same') {
      rows.push({ kind: 'same', aText: ops[i].text });
      i++;
      continue;
    }
    const removed: string[] = [];
    const added: string[] = [];
    while (i < ops.length && ops[i].type === 'remove') { removed.push(ops[i].text); i++; }
    while (i < ops.length && ops[i].type === 'add') { added.push(ops[i].text); i++; }
    const pairs = Math.min(removed.length, added.length);
    for (let k = 0; k < pairs; k++) {
      const { aOps, bOps } = wordDiff(removed[k], added[k], opts);
      rows.push({ kind: 'change', aText: removed[k], bText: added[k], aWords: aOps, bWords: bOps });
    }
    for (let k = pairs; k < removed.length; k++) rows.push({ kind: 'remove', aText: removed[k] });
    for (let k = pairs; k < added.length; k++) rows.push({ kind: 'add', bText: added[k] });
  }
  return rows;
}

/** Unified-style plain text for copy / .txt download. */
export function diffToText(result: DiffResult): string {
  return result.ops
    .map((op) => `${op.type === 'add' ? '+' : op.type === 'remove' ? '-' : ' '} ${op.text}`)
    .join('\n');
}
