// Eduvelto — JSON to TypeScript logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic: generate TypeScript
// interfaces from a JSON example. Nested objects get their own named
// interfaces, items in arrays are merged into one shape, and a field
// missing from some items is marked optional. Date strings stay
// string — JSON has no date type.

export interface JsonToTypescriptOptions {
  rootName?: string;
  addExport?: boolean;
}

interface FieldInfo {
  types: Set<string>;
  present: number;
  total: number;
}

function toPascalCase(name: string): string {
  const words = name.replace(/[^A-Za-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'Value';
  const joined = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  // An interface name cannot start with a digit ("123abc" is invalid TS).
  return /^[0-9]/.test(joined) ? `N${joined}` : joined;
}

function singular(name: string): string {
  if (/ies$/i.test(name) && name.length > 3) return name.slice(0, -3) + 'y';
  if (/ses$/i.test(name) || /xes$/i.test(name) || /zes$/i.test(name) || /ches$/i.test(name) || /shes$/i.test(name)) {
    return name.slice(0, -2);
  }
  if (/s$/i.test(name) && name.length > 1) return name.slice(0, -1);
  return name;
}

export function convertJsonToTypescript(text: string, opts: JsonToTypescriptOptions = {}): string {
  if (text.trim() === '') throw new Error('Empty input — paste some JSON first.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Invalid JSON.');
  }
  const rootName = toPascalCase(opts.rootName ?? 'Root');
  const addExport = opts.addExport ?? true;
  const interfaces: Array<{ name: string; fields: Map<string, FieldInfo> }> = [];
  const usedNames = new Set<string>();

  const uniqueName = (base: string): string => {
    let name = base;
    let n = 2;
    while (usedNames.has(name)) {
      name = `${base}${n}`;
      n += 1;
    }
    usedNames.add(name);
    return name;
  };

  const infer = (value: unknown, suggestedName: string): string => {
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      if (value.length === 0) return 'unknown[]';
      // Every object in the array is looked at, not just the first, so
      // fields missing from some items become optional.
      const objects = value.filter((item) => item !== null && typeof item === 'object' && !Array.isArray(item));
      if (objects.length > 0 && objects.length === value.length) {
        const name = uniqueName(toPascalCase(singular(suggestedName)));
        const fields = new Map<string, FieldInfo>();
        interfaces.push({ name, fields });
        for (const obj of objects) mergeInto(fields, obj as Record<string, unknown>, value.length);
        return `${name}[]`;
      }
      const itemTypes = new Set(value.map((item) => infer(item, singular(suggestedName))));
      if (itemTypes.size === 1) {
        const only = [...itemTypes][0];
        return only.includes(' | ') ? `(${only})[]` : `${only}[]`;
      }
      return `(${[...itemTypes].sort().join(' | ')})[]`;
    }
    if (typeof value === 'object') {
      const name = uniqueName(toPascalCase(suggestedName));
      const fields = new Map<string, FieldInfo>();
      interfaces.push({ name, fields });
      const entries = Object.entries(value as Record<string, unknown>);
      for (const [key, val] of entries) {
        const info = fields.get(key) ?? { types: new Set<string>(), present: 0, total: 0 };
        info.types.add(infer(val, key));
        info.present += 1;
        info.total += 1;
        fields.set(key, info);
      }
      return name;
    }
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    return 'unknown';
  };

  // Merge array items: every object in an array is looked at, not just
  // the first, so fields missing from some items become optional.
  const mergeInto = (fields: Map<string, FieldInfo>, value: Record<string, unknown>, total: number): void => {
    for (const [key, val] of Object.entries(value)) {
      const info = fields.get(key) ?? { types: new Set<string>(), present: 0, total };
      info.types.add(infer(val, key));
      info.present += 1;
      info.total = total;
      fields.set(key, info);
    }
  };

  const rootType = (() => {
    if (Array.isArray(parsed)) {
      return infer(parsed, rootName);
    }
    if (parsed !== null && typeof parsed === 'object') {
      const name = uniqueName(rootName);
      const fields = new Map<string, FieldInfo>();
      interfaces.push({ name, fields });
      mergeInto(fields, parsed as Record<string, unknown>, 1);
      return name;
    }
    return infer(parsed, rootName);
  })();

  const lines: string[] = [];
  for (const iface of interfaces) {
    lines.push(`${addExport ? 'export ' : ''}interface ${iface.name} {`);
    for (const [key, info] of iface.fields) {
      const optional = info.present < info.total ? '?' : '';
      const types = [...info.types].sort();
      const typeText = types.length === 1 ? types[0] : types.join(' | ');
      const safeKey = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
      lines.push(`  ${safeKey}${optional}: ${typeText};`);
    }
    lines.push('}');
    lines.push('');
  }
  if (interfaces.length === 0 || !interfaces.some((i) => i.name === rootType.replace(/\[\]$/, ''))) {
    lines.push(`${addExport ? 'export ' : ''}type ${rootName} = ${rootType};`);
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}
