// Eduvelto — JSON to TypeScript logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic: generate TypeScript
// interfaces from a JSON example. Nested objects get their own named
// interfaces, items in arrays are merged into one shape, and a field
// missing from some items is marked optional. Date strings stay
// string — JSON has no date type.

import { parseJsonStrict } from './jsonStrict';

export interface JsonToTypescriptOptions {
  rootName?: string;
  addExport?: boolean;
}

interface FieldInfo {
  types: Set<string>;
  present: number;
  /** Interface merged across occurrences of this field, if object-typed. */
  objectName?: string;
  /** Interface merged across occurrences when the field is an object array. */
  arrayObjectName?: string;
}

interface InterfaceInfo {
  name: string;
  fields: Map<string, FieldInfo>;
  /** How many object occurrences were merged into this interface. */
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
  const parsed = parseJsonStrict(text);
  const rootName = toPascalCase(opts.rootName ?? 'Root');
  const addExport = opts.addExport ?? true;
  const interfaces: InterfaceInfo[] = [];
  const byName = new Map<string, InterfaceInfo>();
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

  const newInterface = (suggestedName: string): InterfaceInfo => {
    const iface: InterfaceInfo = { name: uniqueName(toPascalCase(suggestedName)), fields: new Map(), total: 0 };
    interfaces.push(iface);
    byName.set(iface.name, iface);
    return iface;
  };

  interface Inferred {
    type: string;
    objectName?: string;
    arrayObjectName?: string;
  }

  // Merge one object occurrence into an interface. A nested object (or
  // object array) under the same field merges into the SAME interface
  // across array items, so addr:{city} + addr:{zip} becomes one Addr
  // with both fields optional — not Addr | Addr2.
  const mergeInto = (iface: InterfaceInfo, value: Record<string, unknown>): void => {
    iface.total += 1;
    for (const [key, val] of Object.entries(value)) {
      const info = iface.fields.get(key) ?? { types: new Set<string>(), present: 0 };
      const inferred = infer(val, key, info.objectName, info.arrayObjectName);
      info.types.add(inferred.type);
      if (inferred.objectName) info.objectName = inferred.objectName;
      if (inferred.arrayObjectName) info.arrayObjectName = inferred.arrayObjectName;
      info.present += 1;
      iface.fields.set(key, info);
    }
  };

  const infer = (
    value: unknown,
    suggestedName: string,
    existingObjectName?: string,
    existingArrayObjectName?: string,
  ): Inferred => {
    if (value === null) return { type: 'null' };
    if (Array.isArray(value)) {
      if (value.length === 0) return { type: 'unknown[]' };
      const objects = value.filter((item) => item !== null && typeof item === 'object' && !Array.isArray(item));
      if (objects.length > 0 && objects.length === value.length) {
        const iface = existingArrayObjectName
          ? (byName.get(existingArrayObjectName) as InterfaceInfo)
          : newInterface(singular(suggestedName));
        for (const obj of objects) mergeInto(iface, obj as Record<string, unknown>);
        return { type: `${iface.name}[]`, arrayObjectName: iface.name };
      }
      const itemTypes = new Set<string>();
      let mixedObjectName = existingArrayObjectName;
      for (const item of value) {
        const inferred = infer(item, singular(suggestedName), mixedObjectName);
        itemTypes.add(inferred.type);
        if (inferred.objectName) mixedObjectName = inferred.objectName;
      }
      if (itemTypes.size === 1) {
        const only = [...itemTypes][0];
        return { type: only.includes(' | ') ? `(${only})[]` : `${only}[]`, arrayObjectName: mixedObjectName };
      }
      return { type: `(${[...itemTypes].sort().join(' | ')})[]`, arrayObjectName: mixedObjectName };
    }
    if (typeof value === 'object') {
      const iface = existingObjectName
        ? (byName.get(existingObjectName) as InterfaceInfo)
        : newInterface(suggestedName);
      mergeInto(iface, value as Record<string, unknown>);
      return { type: iface.name, objectName: iface.name };
    }
    if (typeof value === 'string') return { type: 'string' };
    if (typeof value === 'number') return { type: 'number' };
    if (typeof value === 'boolean') return { type: 'boolean' };
    return { type: 'unknown' };
  };

  const rootIsArray = Array.isArray(parsed);
  const rootType = (() => {
    if (Array.isArray(parsed)) {
      // The root type must say "array": name the item shape
      // RootItem and alias Root = RootItem[] below. Naming the
      // item interface Root (and emitting no alias) made a root
      // array look like a plain object type. Reserve rootName so
      // a nested "root" field cannot claim it and clash with the
      // alias.
      usedNames.add(rootName);
      return infer(parsed, `${rootName}Item`).type;
    }
    if (parsed !== null && typeof parsed === 'object') {
      const iface = newInterface(rootName);
      mergeInto(iface, parsed as Record<string, unknown>);
      return iface.name;
    }
    return infer(parsed, rootName).type;
  })();

  const lines: string[] = [];
  for (const iface of interfaces) {
    lines.push(`${addExport ? 'export ' : ''}interface ${iface.name} {`);
    for (const [key, info] of iface.fields) {
      const optional = info.present < iface.total ? '?' : '';
      const types = [...info.types].sort();
      const typeText = types.length === 1 ? types[0] : types.join(' | ');
      const safeKey = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
      lines.push(`  ${safeKey}${optional}: ${typeText};`);
    }
    lines.push('}');
    lines.push('');
  }
  if (rootIsArray || interfaces.length === 0 || !interfaces.some((i) => i.name === rootType.replace(/\[\]$/, ''))) {
    lines.push(`${addExport ? 'export ' : ''}type ${rootName} = ${rootType};`);
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}
