/**
 * Regex Tester — native JS RegExp with try/catch. NEVER evals user code.
 * Pure functions, no DOM.
 */
export interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
  namedGroups: Record<string, string>;
}

export interface RegexTestResult {
  valid: boolean;
  error?: string;
  matches: RegexMatch[];
  /** True total, even when more matches exist than are stored. */
  total: number;
  /** True when matches were capped (total > matches.length). */
  truncated: boolean;
}

const VALID_FLAGS = new Set(['g', 'i', 'm', 's', 'u', 'y', 'd', 'v']);
export const REGEX_MATCH_CAP = 500;

function cleanFlags(flags: string): { flags: string } | { error: string } {
  const seen = new Set<string>();
  for (const flag of flags) {
    if (!VALID_FLAGS.has(flag)) {
      return { error: `Invalid flag "${flag}". Allowed flags: g i m s u y d v.` };
    }
    // Typing a flag twice ("gg") is a slip, not an error — RegExp
    // itself would throw "Duplicate flag", so dedupe first.
    seen.add(flag);
  }
  return { flags: [...seen].join('') };
}

function buildRegExp(pattern: string, flags: string, forceGlobal: boolean): RegExp {
  // \p{...} needs the u (or v) flag; without it the pattern would
  // silently match literal "p" text instead of Unicode classes.
  const needsUnicode = pattern.includes('\\p{') && !flags.includes('u') && !flags.includes('v');
  let effective = needsUnicode ? `${flags}u` : flags;
  if (forceGlobal && !effective.includes('g')) effective = `${effective}g`;
  return new RegExp(pattern, effective);
}

export function testRegex(pattern: string, flags: string, text: string): RegexTestResult {
  const cleaned = cleanFlags(flags);
  if ('error' in cleaned) {
    return { valid: false, error: cleaned.error, matches: [], total: 0, truncated: false };
  }
  let re: RegExp;
  try {
    re = buildRegExp(pattern, cleaned.flags, true);
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid regular expression.', matches: [], total: 0, truncated: false };
  }
  const matches: RegexMatch[] = [];
  let total = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    total += 1;
    if (matches.length < REGEX_MATCH_CAP) {
      const namedGroups: Record<string, string> = {};
      if (m.groups) {
        for (const [name, value] of Object.entries(m.groups)) namedGroups[name] = value ?? '';
      }
      matches.push({ match: m[0], index: m.index, groups: m.slice(1).map((g) => g ?? ''), namedGroups });
    }
    if (m[0] === '') re.lastIndex += 1;
  }
  return { valid: true, matches, total, truncated: total > matches.length };
}

export function replaceWithRegex(pattern: string, flags: string, text: string, replacement: string): { result: string; error?: string } {
  const cleaned = cleanFlags(flags);
  if ('error' in cleaned) {
    return { result: text, error: cleaned.error };
  }
  try {
    const re = buildRegExp(pattern, cleaned.flags, false);
    return { result: text.replace(re, replacement) };
  } catch (err) {
    return { result: text, error: err instanceof Error ? err.message : 'Invalid regular expression.' };
  }
}
