// Eduvelto — YAML to JSON logic (Data batch, 6 Dec 2026, PrintxPDF
// replication). Thin wrapper over the shared yamlData parser: YAML
// maps, lists, nesting, comments, quoted strings, block text and
// inline [lists] and {maps} become JSON. Problems are reported with
// their line number; yes/no stay strings under YAML 1.2 core rules.

import { parseYaml, YamlParseError } from './yamlData';

export type YamlToJsonIndent = 2 | 4 | 0;

export function convertYamlToJson(text: string, indent: YamlToJsonIndent = 2): string {
  if (text.trim() === '') throw new Error('Empty input — paste some YAML first.');
  let parsed: unknown;
  try {
    parsed = parseYaml(text);
  } catch (err) {
    if (err instanceof YamlParseError) throw err;
    throw new Error(err instanceof Error ? err.message : 'Invalid YAML.');
  }
  // JSON has no Infinity/NaN — stringify would silently write null.
  const checkFinite = (value: unknown): void => {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error('YAML .inf / .nan values have no JSON equivalent — replace them with a number or a quoted string.');
    }
    if (Array.isArray(value)) value.forEach(checkFinite);
    else if (value !== null && typeof value === 'object') Object.values(value).forEach(checkFinite);
  };
  checkFinite(parsed);
  return indent === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
}
