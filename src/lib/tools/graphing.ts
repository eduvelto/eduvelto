// Eduvelto — graphing calculator parser/evaluator (3 Dec 2026,
// missing world-top tools batch 1).
//
// A SMALL SAFE PARSER for f(x): tokeniser + recursive descent.
// NEVER eval() / Function() on user input — the input can only ever
// become numbers and Math.* calls through this grammar.
//
// Grammar:
//   expr  := term (('+' | '-') term)*
//   term  := factor (('*' | '/') factor)*
//   factor:= ('-' | '+') factor | power
//   power := primary ('^' factor)?            (right-associative)
//   primary := number | x | e | pi | func '(' expr ')' | '(' expr ')'
//
// Functions: sin cos tan sqrt log (base 10) ln abs. Implicit
// multiplication is supported: 2x, 2(x+1), (x+1)(x-1), 2sin(x).
// Anything outside the grammar throws an Error with a plain message.

import { normalizeBanglaDigits } from './banglaDigits';

export type FnOfX = (x: number) => number;

type Token =
  | { kind: 'num'; value: number }
  | { kind: 'ident'; name: string }
  | { kind: 'op'; op: '+' | '-' | '*' | '/' | '^' }
  | { kind: 'lparen' }
  | { kind: 'rparen' };

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  log: Math.log10,
  ln: Math.log,
  abs: Math.abs,
};

const CONSTANTS: Record<string, number> = {
  e: Math.E,
  pi: Math.PI,
};

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i += 1;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let j = i;
      let dots = 0;
      while (j < src.length && ((src[j] >= '0' && src[j] <= '9') || src[j] === '.')) {
        if (src[j] === '.') dots += 1;
        j += 1;
      }
      const raw = src.slice(i, j);
      const value = Number(raw);
      if (dots > 1 || raw === '.' || !Number.isFinite(value)) {
        throw new Error(`"${raw}" is not a valid number.`);
      }
      tokens.push({ kind: 'num', value });
      i = j;
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let j = i;
      while (j < src.length && ((src[j] >= 'a' && src[j] <= 'z') || (src[j] >= 'A' && src[j] <= 'Z'))) {
        j += 1;
      }
      tokens.push({ kind: 'ident', name: src.slice(i, j).toLowerCase() });
      i = j;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ kind: 'op', op: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character "${ch}".`);
  }
  return tokens;
}

// Insert '*' where multiplication is implied: a value-ending token
// (number, x/e/pi, ')') followed by a value-starting token (number,
// identifier, '('). A function name directly before '(' is a call,
// not multiplication, so it never gets a '*' inserted after it.
function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const prev = tokens[i - 1];
    const cur = tokens[i];
    if (prev && i > 0) {
      const prevEndsValue =
        prev.kind === 'num' ||
        prev.kind === 'rparen' ||
        (prev.kind === 'ident' && !(prev.name in FUNCTIONS));
      const curStartsValue =
        cur.kind === 'num' || cur.kind === 'lparen' || cur.kind === 'ident';
      if (prevEndsValue && curStartsValue) {
        out.push({ kind: 'op', op: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

class Parser {
  private pos = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): FnOfX {
    if (this.tokens.length === 0) {
      throw new Error('Enter a function, for example x^2.');
    }
    const fn = this.parseExpr();
    if (this.pos < this.tokens.length) {
      throw new Error('Unexpected extra input after the function.');
    }
    return fn;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private parseExpr(): FnOfX {
    let left = this.parseTerm();
    for (;;) {
      const tok = this.peek();
      if (tok?.kind === 'op' && (tok.op === '+' || tok.op === '-')) {
        this.pos += 1;
        const right = this.parseTerm();
        const prev = left;
        left = tok.op === '+'
          ? (x: number) => prev(x) + right(x)
          : (x: number) => prev(x) - right(x);
      } else {
        return left;
      }
    }
  }

  private parseTerm(): FnOfX {
    let left = this.parseFactor();
    for (;;) {
      const tok = this.peek();
      if (tok?.kind === 'op' && (tok.op === '*' || tok.op === '/')) {
        this.pos += 1;
        const right = this.parseFactor();
        const prev = left;
        left = tok.op === '*'
          ? (x: number) => prev(x) * right(x)
          : (x: number) => prev(x) / right(x);
      } else {
        return left;
      }
    }
  }

  private parseFactor(): FnOfX {
    const tok = this.peek();
    if (tok?.kind === 'op' && tok.op === '-') {
      this.pos += 1;
      const inner = this.parseFactor();
      return (x: number) => -inner(x);
    }
    if (tok?.kind === 'op' && tok.op === '+') {
      this.pos += 1;
      return this.parseFactor();
    }
    return this.parsePower();
  }

  private parsePower(): FnOfX {
    const base = this.parsePrimary();
    const tok = this.peek();
    if (tok?.kind === 'op' && tok.op === '^') {
      this.pos += 1;
      const exponent = this.parseFactor();
      return (x: number) => Math.pow(base(x), exponent(x));
    }
    return base;
  }

  private parsePrimary(): FnOfX {
    const tok = this.peek();
    if (!tok) {
      throw new Error('The function ends unexpectedly.');
    }
    if (tok.kind === 'num') {
      this.pos += 1;
      return () => tok.value;
    }
    if (tok.kind === 'lparen') {
      this.pos += 1;
      const inner = this.parseExpr();
      const close = this.peek();
      if (!close || close.kind !== 'rparen') {
        throw new Error('A closing bracket ")" is missing.');
      }
      this.pos += 1;
      return inner;
    }
    if (tok.kind === 'ident') {
      if (tok.name === 'x') {
        this.pos += 1;
        return (x: number) => x;
      }
      if (tok.name in CONSTANTS) {
        this.pos += 1;
        const value = CONSTANTS[tok.name];
        return () => value;
      }
      if (tok.name in FUNCTIONS) {
        this.pos += 1;
        const open = this.peek();
        if (!open || open.kind !== 'lparen') {
          throw new Error(`"${tok.name}" needs brackets, for example ${tok.name}(x).`);
        }
        this.pos += 1;
        const arg = this.parseExpr();
        const close = this.peek();
        if (!close || close.kind !== 'rparen') {
          throw new Error(`A closing bracket ")" is missing after ${tok.name}(...).`);
        }
        this.pos += 1;
        const fn = FUNCTIONS[tok.name];
        return (x: number) => fn(arg(x));
      }
      throw new Error(`Unknown name "${tok.name}". Use x, e, pi, sin, cos, tan, sqrt, log, ln or abs.`);
    }
    throw new Error('Unexpected input here — check the operators and brackets.');
  }
}

/** Parse f(x) source into a function. Throws an Error on bad input. */
export function parseFunction(src: string): FnOfX {
  return new Parser(insertImplicitMultiplication(tokenize(normalizeBanglaDigits(src)))).parse();
}

/** Table of values for a parsed function: x from `from` to `to` in `step`s. */
export function tableValues(
  fn: FnOfX,
  from = -5,
  to = 5,
  step = 1,
): { x: number; y: number }[] {
  const rows: { x: number; y: number }[] = [];
  for (let x = from; x <= to + 1e-9; x += step) {
    const xr = Math.round(x * 1e9) / 1e9;
    rows.push({ x: xr, y: fn(xr) });
  }
  return rows;
}

/** Format a table value: finite numbers to 3 decimals (trimmed), anything else a dash. */
export function formatTableValue(y: number): string {
  if (!Number.isFinite(y)) return '—';
  const rounded = Math.round(y * 1000) / 1000;
  return String(rounded);
}
