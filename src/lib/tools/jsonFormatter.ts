/**
 * JSON Formatter — pure logic. Parses with JSON.parse and re-prints;
 * invalid JSON returns a readable error instead of throwing into the UI.
 */
export interface JsonCheck { valid: boolean; error?: string; }

const stripBom = (text: string): string => text.replace(/^\uFEFF/, '');

export function validateJson(text: string): JsonCheck {
  if (text.trim() === '') return { valid: false, error: 'Empty input — paste some JSON first.' };
  try {
    JSON.parse(stripBom(text));
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid JSON.' };
  }
}

export function formatJson(text: string, indent = 2): string {
  const parsed: unknown = JSON.parse(stripBom(text));
  return JSON.stringify(parsed, null, indent);
}

export function minifyJson(text: string): string {
  return JSON.stringify(JSON.parse(stripBom(text)));
}

export function sortJsonKeys(text: string): string {
  const parsed: unknown = JSON.parse(stripBom(text));
  const sortDeep = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortDeep);
    if (value !== null && typeof value === 'object') {
      // Null-prototype object so a "__proto__" key is kept as data
      // instead of silently setting the prototype and vanishing.
      const out: Record<string, unknown> = Object.create(null);
      for (const key of Object.keys(value as Record<string, unknown>).sort()) {
        out[key] = sortDeep((value as Record<string, unknown>)[key]);
      }
      return out;
    }
    return value;
  };
  return JSON.stringify(sortDeep(parsed), null, 2);
}
