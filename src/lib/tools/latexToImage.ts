// Eduvelto — LaTeX to Image pure logic (pi7 image-tools build, 5 Dec 2026).
//
// Validates LaTeX input (non-empty, balanced braces/brackets/parens) before
// the component renders it with KaTeX + html2canvas (both dynamic imports).
// Rendering itself needs a browser; this module stays pure and testable.

export interface LatexValidation {
  valid: boolean;
  error?: string;
}

/** Example formulas shown as clickable chips in the UI. */
export const LATEX_EXAMPLES: { latex: string; label: string }[] = [
  { latex: '\\frac{a}{b}', label: '\\frac{a}{b}' },
  { latex: 'x^2 + y^2 = r^2', label: 'x² + y² = r²' },
  { latex: '\\sqrt{a^2 + b^2}', label: '√(a² + b²)' },
  { latex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}', label: 'Σ i = n(n+1)/2' },
];

const PAIRS: Record<string, string> = { '{': '}', '[': ']', '(': ')' };
const CLOSERS = new Set(['}', ']', ')']);

/** Validate LaTeX: non-empty, balanced braces/brackets/parens. Pure. */
export function validateLatex(latex: string): LatexValidation {
  const input = String(latex ?? '').trim();
  if (!input) return { valid: false, error: 'empty' };
  const stack: string[] = [];
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    // Skip escaped braces, e.g. \{ \}
    if (ch === '\\' && i + 1 < input.length && (input[i + 1] === '{' || input[i + 1] === '}')) {
      i += 1;
      continue;
    }
    if (PAIRS[ch]) {
      stack.push(PAIRS[ch]);
    } else if (CLOSERS.has(ch)) {
      if (stack.length === 0 || stack.pop() !== ch) {
        return { valid: false, error: 'unbalanced' };
      }
    }
  }
  if (stack.length > 0) return { valid: false, error: 'unbalanced' };
  return { valid: true };
}
