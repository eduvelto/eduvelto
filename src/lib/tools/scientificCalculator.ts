/**
 * Scientific Calculator — safe expression parser (tokenizer +
 * recursive-descent). NEVER eval() / new Function(). Supports
 * + - * / ^ % ( ) and sin cos tan asin acos atan log ln sqrt abs,
 * constants pi and e. Trig uses degrees by default (radians optional).
 * Implicit multiplication (2pi, 2(3+4), 2sin(30)), scientific
 * notation (1.5e-3) and Bangla digits (২+৩) are accepted.
 * Pure functions only: no network, no storage, no DOM.
 */
import { normalizeBanglaDigits } from './banglaDigits';

export type AngleMode = 'deg' | 'rad';

type Token =
  | { kind: 'num'; value: number }
  | { kind: 'op'; value: string }
  | { kind: 'fn'; value: string }
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'deg' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) { num += expr[i]; i += 1; }
      // Scientific notation: 1e3, 1.5e-3 (only when digits follow the e,
      // so "2e" still means 2 x e by implicit multiplication).
      if ((expr[i] === 'e' || expr[i] === 'E') && /[0-9]/.test(expr[i + 1] ?? '') ||
          (expr[i] === 'e' || expr[i] === 'E') && (expr[i + 1] === '+' || expr[i + 1] === '-') && /[0-9]/.test(expr[i + 2] ?? '')) {
        num += expr[i]; i += 1;
        if (expr[i] === '+' || expr[i] === '-') { num += expr[i]; i += 1; }
        while (i < expr.length && /[0-9]/.test(expr[i])) { num += expr[i]; i += 1; }
      }
      const value = Number(num);
      if (!Number.isFinite(value) || num.split('.').length > 2) throw new Error(`Invalid number: ${num}`);
      tokens.push({ kind: 'num', value });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let word = '';
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) { word += expr[i]; i += 1; }
      const lower = word.toLowerCase();
      if (lower === 'pi') { tokens.push({ kind: 'num', value: Math.PI }); continue; }
      if (lower === 'e') { tokens.push({ kind: 'num', value: Math.E }); continue; }
      if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt', 'abs'].includes(lower)) {
        tokens.push({ kind: 'fn', value: lower });
        continue;
      }
      throw new Error(`Unknown name: ${word}`);
    }
    if ('+-*/^%'.includes(ch)) { tokens.push({ kind: 'op', value: ch }); i += 1; continue; }
    // Symbols the guide itself prints: × ÷ − π √ and the degree sign.
    if (ch === '×' || ch === '·') { tokens.push({ kind: 'op', value: '*' }); i += 1; continue; }
    if (ch === '÷') { tokens.push({ kind: 'op', value: '/' }); i += 1; continue; }
    if (ch === '−' || ch === '–') { tokens.push({ kind: 'op', value: '-' }); i += 1; continue; }
    if (ch === 'π') { tokens.push({ kind: 'num', value: Math.PI }); i += 1; continue; }
    if (ch === '√') { tokens.push({ kind: 'fn', value: 'sqrt' }); i += 1; continue; }
    if (ch === '°') { tokens.push({ kind: 'deg' }); i += 1; continue; }
    if (ch === '(') { tokens.push({ kind: 'lparen' }); i += 1; continue; }
    if (ch === ')') { tokens.push({ kind: 'rparen' }); i += 1; continue; }
    throw new Error(`Unexpected character: ${ch}`);
  }
  return tokens;
}

/** Evaluate an expression string. Hand-check: "2+3*4"=14, "sin(30)"=0.5 (deg), "2^3"=8. */
export function evaluateExpression(input: string, angleMode: AngleMode = 'deg'): number {
  if (typeof input !== 'string') throw new Error('Enter an expression');
  if (angleMode !== 'deg' && angleMode !== 'rad') {
    throw new Error('Angle mode must be deg or rad / মোড ডিগ্রি বা রেডিয়ান হতে হবে');
  }
  if (input.length > 1000) throw new Error('Expression is too long / হিসাবটি খুব লম্বা');
  const tokens = tokenize(normalizeBanglaDigits(input));
  if (tokens.length === 0) throw new Error('Enter an expression');
  let pos = 0;
  let depth = 0;
  const peek = (): Token | undefined => tokens[pos];
  const toRad = (x: number): number => (angleMode === 'deg' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number): number => (angleMode === 'deg' ? (x * 180) / Math.PI : x);

  function applyFn(name: string, x: number): number {
    switch (name) {
      case 'sin': return Math.sin(toRad(x));
      case 'cos': return Math.cos(toRad(x));
      case 'tan': {
        // tan is undefined at odd multiples of 90 degrees — a plain
        // Math.tan returns a huge finite number there, which must
        // never be presented as the answer.
        if (angleMode === 'deg') {
          const m = ((x % 180) + 180) % 180;
          if (Math.abs(m - 90) < 1e-10) {
            throw new Error('tan is undefined at 90° (and odd multiples of 90°) / tan ৯০°-তে অসংজ্ঞায়িত');
          }
        } else {
          const m = ((x % Math.PI) + Math.PI) % Math.PI;
          if (Math.abs(m - Math.PI / 2) < 1e-12) {
            throw new Error('tan is undefined at π/2 (and odd multiples) / tan π/2-তে অসংজ্ঞায়িত');
          }
        }
        return Math.tan(toRad(x));
      }
      case 'asin':
        if (x < -1 || x > 1) throw new Error('asin is undefined outside -1 to 1 / asin শুধু −১ থেকে ১-এর মধ্যে');
        return fromRad(Math.asin(x));
      case 'acos':
        if (x < -1 || x > 1) throw new Error('acos is undefined outside -1 to 1 / acos শুধু −১ থেকে ১-এর মধ্যে');
        return fromRad(Math.acos(x));
      case 'atan': return fromRad(Math.atan(x));
      case 'log':
        if (x <= 0) throw new Error('log is undefined for 0 or negative numbers / log ০ বা ঋণাত্মক সংখ্যার জন্য অসংজ্ঞায়িত');
        return Math.log10(x);
      case 'ln':
        if (x <= 0) throw new Error('ln is undefined for 0 or negative numbers / ln ০ বা ঋণাত্মক সংখ্যার জন্য অসংজ্ঞায়িত');
        return Math.log(x);
      case 'sqrt':
        if (x < 0) throw new Error('sqrt is undefined for negative numbers / ঋণাত্মক সংখ্যার বর্গমূল অসংজ্ঞায়িত');
        return Math.sqrt(x);
      case 'abs': return Math.abs(x);
      default: throw new Error(`Unknown function: ${name}`);
    }
  }

  function parseExpr(): number {
    let value = parseTerm();
    for (;;) {
      const t = peek();
      if (t && t.kind === 'op' && (t.value === '+' || t.value === '-')) {
        pos += 1;
        const rhs = parseTerm();
        value = t.value === '+' ? value + rhs : value - rhs;
      } else break;
    }
    return value;
  }

  function parseTerm(): number {
    let value = parseFactor();
    for (;;) {
      const t = peek();
      // Postfix percent (the guide's 50% = 0.5): a % with no operand
      // after it divides by 100. A % followed by a value stays the
      // remainder operator (10%3 = 1).
      if (t && t.kind === 'op' && t.value === '%') {
        const after = tokens[pos + 1];
        if (!after || after.kind === 'rparen' || after.kind === 'op' || after.kind === 'deg') {
          pos += 1;
          value /= 100;
          continue;
        }
      }
      if (t && t.kind === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) {
        pos += 1;
        const rhs = parseFactor();
        if (t.value === '*') value *= rhs;
        else if (t.value === '/') {
          if (rhs === 0) throw new Error('Cannot divide by zero / ০ দিয়ে ভাগ করা যায় না');
          value /= rhs;
        } else {
          if (rhs === 0) throw new Error('Cannot take remainder by zero / ০ দিয়ে ভাগশেষ হয় না');
          value %= rhs;
        }
      } else if (t && (t.kind === 'lparen' || t.kind === 'fn' || t.kind === 'num')) {
        // Implicit multiplication: 2(3+4), (2)(3), 2pi, 2sin(30).
        value *= parseFactor();
      } else break;
    }
    return value;
  }

  function parseFactor(): number {
    const t = peek();
    if (t && t.kind === 'op' && (t.value === '+' || t.value === '-')) {
      pos += 1;
      const v = parseFactor();
      return t.value === '-' ? -v : v;
    }
    let base = parsePrimary();
    // Degree sign: 30° means 30 degrees (converted to radians), in
    // either angle mode — so sin(30°) works as the guide prints it.
    if (peek()?.kind === 'deg') {
      pos += 1;
      // In degree mode the value already reads as degrees (sin()
      // converts); in radian mode convert degrees to radians.
      if (angleMode === 'rad') base = (base * Math.PI) / 180;
    }
    const next = peek();
    if (next && next.kind === 'op' && next.value === '^') {
      pos += 1;
      const exp = parseFactor();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Unexpected end of expression');
    if (t.kind === 'num') { pos += 1; return t.value; }
    if (t.kind === 'fn') {
      depth += 1;
      if (depth > 100) throw new Error('Expression is nested too deeply / হিসাবটি খুব গভীরভাবে সাজানো');
      pos += 1;
      const open = peek();
      if (!open || open.kind !== 'lparen') {
        // √16 without brackets, as printed in the guide.
        if (t.value === 'sqrt') {
          const arg = parsePrimary();
          depth -= 1;
          return applyFn('sqrt', arg);
        }
        throw new Error(`Expected ( after ${t.value}`);
      }
      pos += 1;
      const arg = parseExpr();
      const close = peek();
      if (!close || close.kind !== 'rparen') throw new Error(`Missing ) after ${t.value}(`);
      pos += 1;
      depth -= 1;
      return applyFn(t.value, arg);
    }
    if (t.kind === 'lparen') {
      depth += 1;
      if (depth > 100) throw new Error('Expression is nested too deeply / হিসাবটি খুব গভীরভাবে সাজানো');
      pos += 1;
      const v = parseExpr();
      const close = peek();
      if (!close || close.kind !== 'rparen') throw new Error('Missing closing )');
      pos += 1;
      depth -= 1;
      return v;
    }
    throw new Error(`Unexpected token: ${t.kind === 'op' ? t.value : t.kind}`);
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error('Unexpected extra input after the expression');
  if (!Number.isFinite(result)) throw new Error('Result is not a finite number');
  return result;
}

/** Round for display (12 significant digits, trims float noise). */
export function formatCalcResult(value: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error('Result is not a finite number');
  }
  if (Object.is(value, -0)) return '0';
  if (Number.isInteger(value) && Math.abs(value) < 1e15) return String(value);
  // 12 significant digits (not 12 decimal places, which zeroed 1e-13).
  return String(Number(value.toPrecision(12)));
}
